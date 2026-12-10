"""Independent public map data and country feeds; preserve last success on failure."""
import concurrent.futures as cf
import datetime as dt
import json
import math
import time
from event_parsers import eonet,gdacs,firms
import pathlib
import subprocess
import sys
import urllib.request
from collect import collect, utc_now, ROOT, UTC

CATALOG=json.loads((ROOT/"country-sources.json").read_text())
REGISTRY=json.loads((ROOT/"layer-registry.json").read_text())
QUAKE="https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson"
FIRE="https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&days=30"
OUT=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else ROOT
PARENT=sys.argv[2] if len(sys.argv)>2 else ""

def old(name):
    if not PARENT:
        return {}
    r=subprocess.run(["git","show",PARENT+":"+name],capture_output=True)
    try:
        return json.loads(r.stdout) if r.returncode==0 else {}
    except ValueError:
        return {}

def write(name,obj):
    (OUT/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(",",":"),allow_nan=False),encoding="utf-8")

def fetch(url):
    req=urllib.request.Request(url,headers={"User-Agent":"NewsStation/1.1 (personal dashboard)","Accept":"application/json"})
    with urllib.request.urlopen(req,timeout=25) as r:
        raw=r.read(12_000_001)
    if len(raw)>12_000_000: raise ValueError("Dataset too large")
    return json.loads(raw)

def valid_point(lon,lat):
    return isinstance(lon,(int,float)) and isinstance(lat,(int,float)) and math.isfinite(lon) and math.isfinite(lat) and -180<=lon<=180 and -90<=lat<=90

def quakes(raw):
    if not isinstance(raw.get("features"),list): raise ValueError("Missing USGS features")
    result=[]
    for feat in raw["features"]:
        p=feat.get("properties") or {}; g=feat.get("geometry") or {}; coords=g.get("coordinates") or []
        if g.get("type")!="Point" or len(coords)<3 or not valid_point(*coords[:2]) or p.get("type")!="earthquake": continue
        m=p.get("mag"); t=p.get("time")
        if not isinstance(m,(int,float)) or not math.isfinite(m) or m<2.5 or not isinstance(t,(int,float)): continue
        result.append(dict(id=str(feat.get("id")),title=p.get("place") or p.get("title") or "Earthquake",lon=coords[0],lat=coords[1],depth=coords[2],magnitude=m,magType=p.get("magType"),time=dt.datetime.fromtimestamp(t/1000,UTC).isoformat(),url=p.get("url"),source="USGS"))
    return result

def fires(raw):
    if not isinstance(raw.get("events"),list): raise ValueError("Missing EONET events")
    result=[]
    for e in raw["events"]:
        if e.get("closed"): continue
        geoms=sorted(e.get("geometry") or [],key=lambda g:g.get("date") or "",reverse=True)
        for g in geoms:
            coords=g.get("coordinates") or []; approx=g.get("type")!="Point"
            if approx: continue # Never invent a point for a polygon.
            if len(coords)<2 or not valid_point(*coords[:2]) or not g.get("date"): continue
            result.append(dict(id=str(e.get("id")),title=e.get("title") or "Wildfire",lon=coords[0],lat=coords[1],time=g["date"],url="https://eonet.gsfc.nasa.gov/api/v3/events/"+str(e.get("id")),links=[s for s in e.get("sources",[]) if s.get("url")],source="NASA EONET",magnitude=g.get("magnitudeValue"),unit=g.get("magnitudeUnit")))
            break
    return result

def layer_config(cfg):
    name=cfg["id"]+".json";previous=old(name)
    last=previous.get("generatedAt")
    if last and previous.get("ok"):
        try:
            age=(dt.datetime.now(UTC)-dt.datetime.fromisoformat(last)).total_seconds()
            if age<cfg["minutes"]*60-120:
                write(name,previous);return
        except (TypeError,ValueError):pass
    start=time.monotonic()
    try:
        if cfg["parser"]=="firms":
            req=urllib.request.Request(cfg["url"],headers={"User-Agent":"NewsStation/1.2"})
            with urllib.request.urlopen(req,timeout=35) as response:raw=response.read(30_000_001)
            if len(raw)>30_000_000:raise ValueError("FIRMS data too large")
            events=firms(raw)
        else:
            parser={"quakes":quakes,"eonet":eonet,"gdacs":gdacs}[cfg["parser"]]
            events=parser(fetch(cfg["url"]))
        obj=dict(ok=True,generatedAt=utc_now(),lastSuccess=utc_now(),events=events)
    except Exception as e:
        obj=dict(ok=False,generatedAt=utc_now(),lastSuccess=previous.get("lastSuccess"),events=previous.get("events",[]),error=str(e)[:180])
    obj.update(provider=cfg["provider"],intervalMinutes=cfg["minutes"],durationMs=round((time.monotonic()-start)*1000))
    write(name,obj)
    print(cfg["id"],len(obj["events"]),"online" if obj["ok"] else obj.get("error"))

def national_feeds():
    jobs=[(country,s) for country,feeds in CATALOG.items() for s in feeds]
    buckets={country:[] for country in CATALOG}
    with cf.ThreadPoolExecutor(max_workers=12) as pool:
        for (country,s),(status,articles) in zip(jobs,pool.map(collect,[s for _,s in jobs])):
            status.update(name=s["name"],website=s["website"],language=s["language"])
            buckets[country].append((status,articles,s))
    summary={}
    for country,results in buckets.items():
        filename="country-"+country+".json";previous=old(filename); entries={}; statuses=[]
        for status,articles,s in results:
            if not status["ok"]:
                articles=[a for a in previous.get("articles",[]) if s["id"] in a.get("feedIds",[])]
                status["lastSuccess"]=next((x.get("lastSuccess") for x in previous.get("feeds",[]) if x["id"]==s["id"]),None)
            statuses.append(status)
            for a in articles:
                a["language"]=s["language"]; entries.setdefault(a["url"],a)
        articles=sorted(entries.values(),key=lambda a:a.get("publishedAt") or "",reverse=True)[:100]
        write(filename,dict(country=country,generatedAt=utc_now(),feeds=statuses,articles=articles))
        summary[country]=dict(count=len(articles),online=sum(s["ok"] for s in statuses),total=len(statuses))
    write("country-index.json",dict(generatedAt=utc_now(),countries=summary))
    print("Country feeds:",json.dumps(summary,separators=(",",":")))

if __name__=="__main__":
    OUT.mkdir(parents=True,exist_ok=True)
    with cf.ThreadPoolExecutor(max_workers=8) as pool:
        tasks=[pool.submit(layer_config,cfg) for cfg in REGISTRY]+[pool.submit(national_feeds)]
        for task in tasks: task.result()
    health={}
    for cfg in REGISTRY:
        name=cfg["id"]+".json"
        try:
            value=json.loads((OUT/name).read_text())
            health[cfg["id"]]={k:value.get(k) for k in ("ok","generatedAt","lastSuccess","error","durationMs")}
            health[cfg["id"]]["count"]=len(value.get("events",[]))
        except (OSError,ValueError):
            health[cfg["id"]]=dict(ok=False,error="Snapshot unavailable")
    write("layer-health.json",dict(generatedAt=utc_now(),layers=health))

