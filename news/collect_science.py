"""Rate-limited, independent weather and space snapshots with cached fallback."""
import concurrent.futures as cf
import datetime as dt
import json
import math
import time
import urllib.parse
from collect_layers import OUT,old,write,fetch,ROOT,UTC,utc_now

CITIES=json.loads((ROOT/"environment-cities.json").read_text())
NOAA="https://services.swpc.noaa.gov/"
def model(kind):
    if kind=="weather":
        base="https://api.open-meteo.com/v1/forecast"
        params=dict(current="temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation,cloud_cover,weather_code",daily="temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code",forecast_days=3,timezone="GMT")
    else:
        base="https://air-quality-api.open-meteo.com/v1/air-quality"
        params=dict(current="us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide",timezone="GMT")
    params.update(latitude=",".join(str(c["lat"]) for c in CITIES),longitude=",".join(str(c["lon"]) for c in CITIES))
    raw=fetch(base+"?"+urllib.parse.urlencode(params))
    if not isinstance(raw,list) or len(raw)!=len(CITIES):raise ValueError("Model city count mismatch")
    out=[]
    for city,d in zip(CITIES,raw):
        current=d.get("current")
        if not isinstance(current,dict) or not current.get("time"):continue
        out.append(dict(city,current=current,daily=d.get("daily"),units=d.get("current_units")))
    if not out:raise ValueError("No model values")
    return out

def launches():
    d=fetch("https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=12&mode=detailed")
    if not isinstance(d.get("results"),list):raise ValueError("Missing launch results")
    result=[]
    for x in d["results"]:
        pad=x.get("pad") or {}; mission=x.get("mission") or {}; provider=x.get("launch_service_provider") or {}; status=x.get("status") or {};rocket=x.get("rocket") or {}
        result.append(dict(name=x.get("name"),net=x.get("net"),windowStart=x.get("window_start"),windowEnd=x.get("window_end"),status=status.get("name"),provider=provider.get("name"),mission=mission.get("description"),pad=pad.get("name"),location=(pad.get("location") or {}).get("name"),rocket=(rocket.get("configuration") or {}).get("name"),url="https://thespacedevs.com/"))
    return result

def asteroids():
    d=fetch("https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B30&dist-max=0.05&diameter=true&fullname=true&sort=date")
    if "fields" not in d or not isinstance(d.get("data",[]),list):raise ValueError("Missing JPL close approaches")
    out=[]
    for row in d.get("data",[])[:50]:
        x=dict(zip(d["fields"],row))
        out.append({k:x.get(k) for k in ("des","fullname","cd","dist","v_rel","diameter","dist_min","dist_max")})
    return out

def table(url):
    d=fetch(url)
    if isinstance(d,list) and len(d)>1 and isinstance(d[0],list):return [dict(zip(d[0],x)) for x in d[1:]][-96:]
    if isinstance(d,list) and d and isinstance(d[0],dict):return d[-96:]
    raise ValueError("Unexpected NOAA table schema")

def solar_wind():
    errors=[]
    for endpoint in ("json/rtsw/rtsw_wind_1m.json","products/geospace/propagated-solar-wind-1-hour.json"):
        try:
            rows=table(NOAA+endpoint)
            result=[]
            for x in rows:
                speed=next((x[k] for k in ("speed","proton_speed","speed_km_s","proton_speed_km_s","velocity") if x.get(k) is not None),None)
                density=next((x[k] for k in ("density","proton_density","density_cm3","proton_density_cm3") if x.get(k) is not None),None)
                try:
                    speed=float(speed)
                    if not math.isfinite(speed) or speed<=0:continue
                except (ValueError,TypeError):continue
                try:
                    density=float(density)
                    if not math.isfinite(density) or density<0:density=None
                except (ValueError,TypeError):density=None
                result.append(dict(speed=speed,density=density,time_tag=x.get("time_tag") or x.get("time") or x.get("timestamp")))
            if result:return result[-96:]
            raise ValueError("No valid speed readings")
        except Exception as e:errors.append(str(e))
    raise ValueError("; ".join(errors)[:170])

def flares():
    d=fetch(NOAA+"json/goes/primary/xray-flares-latest.json")
    if not isinstance(d,list):raise ValueError("Unexpected flare schema")
    return d[-30:]

def iss():
    d=fetch("https://api.wheretheiss.at/v1/satellites/25544")
    if not isinstance(d.get("latitude"),(int,float)) or not isinstance(d.get("longitude"),(int,float)):raise ValueError("ISS position unavailable")
    return {k:d.get(k) for k in ("latitude","longitude","altitude","velocity","timestamp","visibility")}

def snapshot(name,minutes,fn):
    filename=name+".json";prev=old(filename)
    try:
        if prev.get("ok") and (dt.datetime.now(UTC)-dt.datetime.fromisoformat(prev["generatedAt"])).total_seconds()<minutes*60-120:
            write(filename,prev);return
    except (ValueError,TypeError,KeyError):pass
    start=time.monotonic()
    try:
        data=fn();obj=dict(ok=True,generatedAt=utc_now(),lastSuccess=utc_now(),data=data)
    except Exception as e:
        obj=dict(ok=False,generatedAt=utc_now(),lastSuccess=prev.get("lastSuccess"),data=prev.get("data"),error=str(e)[:180])
    obj.update(intervalMinutes=minutes,durationMs=round((time.monotonic()-start)*1000))
    write(filename,obj)
    print(name,"online" if obj["ok"] else obj["error"],len(obj["data"]) if isinstance(obj["data"],list) else "")

if __name__=="__main__":
    OUT.mkdir(parents=True,exist_ok=True)
    jobs=[("world-weather",60,lambda:model("weather")),("world-air",120,lambda:model("air")),("space-kp",15,lambda:table(NOAA+"products/noaa-planetary-k-index.json")),("space-wind",15,solar_wind),("space-flares",15,flares),("space-launches",180,launches),("space-asteroids",360,asteroids),("space-iss",15,iss)]
    with cf.ThreadPoolExecutor(max_workers=8) as pool:
        for job in [pool.submit(snapshot,*x) for x in jobs]:job.result()
