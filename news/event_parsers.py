"""Normalize public event data without inventing locations."""
import datetime as dt
import csv
import io
import math
import html
from collections import defaultdict
UTC=dt.timezone.utc

def point(p):
    return isinstance(p,(list,tuple)) and len(p)>=2 and all(isinstance(x,(int,float)) and math.isfinite(x) for x in p[:2]) and -180<=p[0]<=180 and -90<=p[1]<=90

def geom(g):
    k=g.get("type"); c=g.get("coordinates") or []
    if k=="Point" and point(c):return {"type":"Point","coordinates":c[:2]},c[:2]
    if k not in ("Polygon","MultiPolygon"):return None,None
    polys=[c] if k=="Polygon" else c
    clean=[]
    for poly in polys:
        rings=[]
        for ring in poly:
            pts=[p[:2] for p in ring if point(p)]
            if len(pts)>=4:rings.append(pts)
        if rings:clean.append(rings)
    if not clean:return None,None
    return {"type":"MultiPolygon","coordinates":clean},clean[0][0][0]

def eonet(raw):
    if not isinstance(raw.get("events"),list):raise ValueError("Missing EONET events")
    result=[]
    for e in raw["events"]:
        geoms=sorted(e.get("geometry") or [],key=lambda g:g.get("date") or "",reverse=True)
        for g in geoms:
            shape,p=geom(g)
            if not shape or not g.get("date"):continue
            track=[x["coordinates"][:2] for x in reversed(geoms) if x.get("type")=="Point" and point(x.get("coordinates"))]
            title=html.unescape(e.get("title") or "Natural event")
            result.append(dict(id=str(e.get("id")),title=title,lon=p[0],lat=p[1],geometry=shape,track=track[-120:],time=g["date"],closed=e.get("closed"),url="https://eonet.gsfc.nasa.gov/api/v3/events/"+str(e.get("id")),links=[s for s in e.get("sources",[]) if s.get("url")],source="NASA EONET",magnitude=g.get("magnitudeValue"),unit=g.get("magnitudeUnit"),kind="Prescribed burn" if "prescribed" in title.lower() else "Reported event"))
            break
    return result

def gdacs(raw):
    if not isinstance(raw.get("features"),list):raise ValueError("Missing GDACS features")
    out=[];seen=set()
    for f in raw["features"]:
        p=f.get("properties") or {};g,c=geom(f.get("geometry") or {})
        if not g:continue
        if str(p.get("iscurrent","true")).lower()=="false":continue
        key=str(p.get("eventtype",""))+"-"+str(p.get("eventid") or f.get("id"))
        if key in seen:continue
        t=p.get("todate") or p.get("datemodified") or p.get("fromdate")
        if not t:continue
        try:
            t=dt.datetime.fromisoformat(str(t).replace("Z","+00:00"))
            t=(t if t.tzinfo else t.replace(tzinfo=UTC)).astimezone(UTC).isoformat()
        except ValueError:continue
        u=p.get("url");u=u.get("report") if isinstance(u,dict) else u
        if not isinstance(u,str) or not u.startswith("https://"):u="https://www.gdacs.org/"
        level=str(p.get("alertlevel") or "").lower()
        out.append(dict(id=key,title=p.get("name") or p.get("eventname") or p.get("description") or "Disaster alert",lon=c[0],lat=c[1],geometry=g,time=t,source="GDACS",severity=level if level in ("green","orange","red") else "unknown",country=p.get("country"),kind=p.get("eventtype"),url=u))
        seen.add(key)
    return out

def firms(raw):
    reader=csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    if not {"latitude","longitude","acq_date","acq_time","confidence"}.issubset(reader.fieldnames or []):raise ValueError("FIRMS CSV header missing")
    cells={}
    for r in reader:
        try:
            lon=float(r["longitude"]);lat=float(r["latitude"])
            if not point([lon,lat]) or r["confidence"].lower() not in ("n","h","nominal","high"):continue
            t=dt.datetime.strptime(r["acq_date"]+" "+r["acq_time"].zfill(4),"%Y-%m-%d %H%M").replace(tzinfo=UTC).isoformat()
            key=(math.floor(lon*4),math.floor(lat*4));frp=float(r.get("frp") or 0)
            if not math.isfinite(frp):frp=0
        except (ValueError,TypeError,KeyError):continue
        a=cells.setdefault(key,dict(id=str(key),title="Satellite thermal detections",lon=(key[0]+.5)/4,lat=(key[1]+.5)/4,time=t,count=0,maxFrp=0,source="NASA FIRMS / NOAA-20 VIIRS",url="https://firms.modaps.eosdis.nasa.gov/map/",kind="0.25° grid cell"))
        a["count"]+=1;a["maxFrp"]=max(a["maxFrp"],frp);a["time"]=max(a["time"],t)
    return sorted(cells.values(),key=lambda x:x["count"],reverse=True)
