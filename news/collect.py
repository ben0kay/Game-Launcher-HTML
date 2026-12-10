"""Collect configured public RSS headlines; publisher-provided image URLs only; no full article text."""
import concurrent.futures
import datetime as dt
import email.utils
import json
import pathlib
import re
import sys
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent
CONFIG = json.loads((ROOT / "sources.json").read_text())
UTC = dt.timezone.utc

def utc_now():
    return dt.datetime.now(UTC).isoformat()

def timestamp(s):
    if not s:
        return None
    try:
        d = email.utils.parsedate_to_datetime(s)
    except (TypeError, ValueError, OverflowError):
        try:
            d = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
        except (TypeError, ValueError, OverflowError):
            return None
    return (d if d.tzinfo else d.replace(tzinfo=UTC)).astimezone(UTC).isoformat()

def field(e, *names):
    for child in e:
        if child.tag.rsplit("}", 1)[-1] in names and child.text:
            return child.text.strip()
    return ""

def canonical(url):
    try:
        p = urllib.parse.urlsplit(url)
        if p.scheme not in ("https", "http") or not p.netloc:
            return None
        query = urllib.parse.urlencode([(k,v) for k,v in urllib.parse.parse_qsl(p.query,keep_blank_values=True) if not k.lower().startswith("utm_") and k.lower() not in ("fbclid","gclid")])
        return urllib.parse.urlunsplit((p.scheme,p.netloc,p.path,query,""))
    except ValueError:
        return None

MEDIA = "{http://search.yahoo.com/mrss/}"
def image_url(e):
    candidates = []
    for c in e.iter():
        tag = c.tag
        mime = c.get("type", "").lower()
        if tag == MEDIA + "thumbnail":
            priority = 2
        elif tag == MEDIA + "content" and (c.get("medium") == "image" or mime.startswith("image/")):
            priority = 3
        elif tag.rsplit("}", 1)[-1] in ("enclosure", "link") and mime.startswith("image/") and (tag.rsplit("}", 1)[-1] == "enclosure" or c.get("rel") == "enclosure"):
            priority = 1
        else:
            continue
        url = c.get("url") or c.get("href") or ""
        try:
            p = urllib.parse.urlsplit(url)
            width = int(c.get("width") or "0")
        except (ValueError, TypeError):
            continue
        if p.scheme == "https" and p.netloc and not p.username and not p.password:
            candidates.append((priority, min(width, 1600), url))
    return max(candidates)[2] if candidates else None

def parse(raw, source):
    if re.search(br"<!DOCTYPE|<!ENTITY", raw, re.I):
        raise ValueError("Unsafe XML declaration")
    root = ET.fromstring(raw)
    items = [e for e in root.iter() if e.tag.rsplit("}",1)[-1] in ("item","entry")]
    result = []
    for e in items[:60]:
        title = field(e,"title")
        url = field(e,"link")
        if not url:
            url = next((c.get("href","") for c in e if c.tag.rsplit("}",1)[-1]=="link" and c.get("rel","alternate")=="alternate"),"")
        url = canonical(url)
        if not title or not url:
            continue
        result.append(dict(title=title,url=url,source=source["name"],sourceUrl=source["website"],categories=[source["category"]],publishedAt=timestamp(field(e,"pubDate","published","updated","date")),feedIds=[source["id"]],imageUrl=image_url(e)))
    if not result:
        raise ValueError("No usable RSS entries")
    return result

def collect(source):
    try:
        req = urllib.request.Request(source["url"],headers={"User-Agent":"NewsStation/1.0 (personal RSS reader)","Accept":"application/rss+xml, application/atom+xml, application/xml, text/xml, */*"})
        with urllib.request.urlopen(req, timeout=18) as response:
            raw = response.read(4_000_001)
        if len(raw)>4_000_000:
            raise ValueError("Feed too large")
        items = parse(raw,source)
        return dict(id=source["id"],ok=True,count=len(items),lastSuccess=utc_now()), items
    except Exception as e:
        return dict(id=source["id"],ok=False,count=0,error=str(e)[:160]), []

def main(previous_path,output_path):
    try:
        previous = json.loads(pathlib.Path(previous_path).read_text())
    except (OSError,ValueError):
        previous = {}
    old = previous.get("articles",[])
    old_status = {f["id"]:f for f in previous.get("feeds",[])}
    entries, statuses = {}, []
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        for status, items in pool.map(collect,CONFIG["sources"]):
            if not status["ok"]:
                status["lastSuccess"] = old_status.get(status["id"],{}).get("lastSuccess")
                source = next(s for s in CONFIG["sources"] if s["id"]==status["id"])
                items = [dict(a,feedIds=[status["id"]],categories=[source["category"]]) for a in old if status["id"] in a.get("feedIds",[])]
                status["count"] = len(items)
            statuses.append(status)
            for a in items:
                key = a["url"]
                if key in entries:
                    b=entries[key]
                    b["categories"]=sorted(set(b["categories"]+a["categories"]))
                    b["feedIds"]=sorted(set(b["feedIds"]+a["feedIds"]))
                    if not b.get("imageUrl"):
                        b["imageUrl"]=a.get("imageUrl")
                else:
                    entries[key]=a
    # Retain recent older reports for timelines, only for still-configured feeds.
    cutoff=(dt.datetime.now(UTC)-dt.timedelta(days=7)).isoformat()
    configured={s["id"]:s for s in CONFIG["sources"]}
    for a in old:
        ids=[i for i in a.get("feedIds",[]) if i in configured]
        if not ids or not a.get("publishedAt") or a["publishedAt"]<cutoff:
            continue
        if a["url"] in entries:
            b=entries[a["url"]]
            if not b.get("imageUrl"):
                b["imageUrl"]=a.get("imageUrl")
            continue
        entries[a["url"]]=dict(a,feedIds=ids,categories=sorted({configured[i]["category"] for i in ids}))
    articles=sorted(entries.values(),key=lambda a:a.get("publishedAt") or "",reverse=True)[:1800]
    pathlib.Path(output_path).write_text(json.dumps(dict(generatedAt=utc_now(),feeds=statuses,articles=articles),ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    print(f"{len(articles)} headlines, {sum(f['ok'] for f in statuses)}/{len(statuses)} feeds online")
if __name__=="__main__":
    main(sys.argv[1],sys.argv[2])
