"""GTA news and city weather. Public sources, fixed city centers only."""
import concurrent.futures as cf
import json
import urllib.parse
from collect import collect, utc_now, ROOT
from collect_layers import OUT, old, write, fetch

CFG=json.loads((ROOT/"local-config.json").read_text())
def local_news():
    previous=old("local-news.json"); entries={}; statuses=[]
    with cf.ThreadPoolExecutor(max_workers=8) as pool:
        for source,(status,articles) in zip(CFG["sources"],pool.map(collect,CFG["sources"])):
            status.update(name=source["name"],website=source["website"])
            if not status["ok"]:
                articles=[a for a in previous.get("articles",[]) if source["id"] in a.get("feedIds",[])]
                status["lastSuccess"]=next((s.get("lastSuccess") for s in previous.get("feeds",[]) if s["id"]==source["id"]),None)
            statuses.append(status)
            for a in articles: entries.setdefault(a["url"],a)
    articles=sorted(entries.values(),key=lambda a:a.get("publishedAt") or "",reverse=True)[:350]
    write("local-news.json",dict(generatedAt=utc_now(),articles=articles,feeds=statuses))
    print("Local news:",len(articles),"reports,",sum(s["ok"] for s in statuses),"/",len(statuses),"feeds")

def weather():
    cities=CFG["cities"]
    previous=old("local-weather.json")
    try:
        params=dict(latitude=",".join(str(c["lat"]) for c in cities),longitude=",".join(str(c["lon"]) for c in cities),current="temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_gusts_10m,precipitation",daily="weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",timezone="America/Toronto",forecast_days=7)
        data=fetch("https://api.open-meteo.com/v1/forecast?"+urllib.parse.urlencode(params))
        if not isinstance(data,list) or len(data)!=len(cities) or any(not isinstance(d.get("current"),dict) or not isinstance(d.get("daily"),dict) for d in data): raise ValueError("Incomplete weather response")
        result={c["id"]:dict(current=d["current"],daily=d["daily"],timezone=d.get("timezone"),units=d.get("current_units")) for c,d in zip(cities,data)}
        obj=dict(ok=True,generatedAt=utc_now(),lastSuccess=utc_now(),cities=result)
    except Exception as e:
        obj=dict(ok=False,generatedAt=utc_now(),lastSuccess=previous.get("lastSuccess"),cities=previous.get("cities",{}),error=str(e)[:180])
    write("local-weather.json",obj)
    print("Local weather:",obj["ok"],len(obj["cities"]),"cities")

def alerts():
    status,articles=collect(CFG["alerts"])
    previous=old("local-alerts.json")
    if not status["ok"]:
        articles=previous.get("articles",[])
        status["lastSuccess"]=previous.get("status",{}).get("lastSuccess")
    write("local-alerts.json",dict(generatedAt=utc_now(),status=status,articles=articles))
    print("Toronto weather alert feed:",status["ok"])

if __name__=="__main__":
    OUT.mkdir(parents=True,exist_ok=True)
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        for job in [pool.submit(local_news),pool.submit(weather),pool.submit(alerts)]: job.result()
