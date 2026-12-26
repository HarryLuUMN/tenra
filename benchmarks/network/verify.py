from pathlib import Path
from statistics import median
import json
import math

root = Path(__file__).parent
def verify(data):
    assert data["n"] == 100_000_000
    assert (data["w"],data["h"]) == (1200,800)
    assert data["m"] == (200_000_000 if data['kind']=='hubs' else 100_000_000)
    assert len(data['referenceMaxErrors']) == 4 and max(data['referenceMaxErrors']) <= 1.1/32767
    assert data["frames"] == 120 and len(data["trials"]) == 9
    checks = [data["first"]]
    scenes = ('overview','camera','force')
    for i,t in enumerate(data["trials"]):
        assert t["scene"] == scenes[(i//3+i%3)%3]
        for key in ("times","completed","raf"):
            a=t[key]
            assert len(a)==120 and all(x<=y for x,y in zip(a,a[1:]))
        assert math.isclose(t["fps"],120000/t["elapsed"])
        assert t["elapsed"]>=t["completed"][-1]
        assert all(x<=y for x,y in zip(t["times"],t["completed"]))
        checks.append(t["check"])
    for i,c in enumerate(checks):
        assert c["frame"] == 1+141*i
        assert c["mass"]==data["n"]
        assert c["incidences"]==2*data["m"]
        assert 0<c["moved"]<=c["mass"] and c["occupied"]>0
    assert data['last']==checks[-1]
    label='demo' if data.get('demo') else data['kind']
    for scene in (*scenes,'all'):
        ts=[t for t in data["trials"] if scene=='all' or t["scene"]==scene]
        gaps=sorted(y-x for t in ts for x,y in zip(t["completed"],t["completed"][1:]))
        medianfps=median(t["fps"] for t in ts)
        rate=120000*len(ts)/sum(t["elapsed"] for t in ts)
        p95=gaps[math.ceil(.95*len(gaps))-1]
        low=min(t["fps"] for t in ts)
        print(f"| {label} | {scene} | {medianfps:.2f} | {rate:.2f} | {low:.2f} | {p95:.1f} | {max(gaps):.1f} |")
    return checks

def table(file):
    print('| Graph | Scene | Median updates/s | Pooled updates/s | Min window | p95 ms | Max ms |')
    print('|---|---|---:|---:|---:|---:|---:|')
    return {('demo' if x.get('demo') else x['kind']):verify(x) for x in json.loads((root/file).read_text())}

if __name__=='__main__':
    baseline=table('formal.json')
    if (root/'pacing.json').is_file():
        print()
        for k,checks in table('pacing.json').items():
            assert checks==baseline[k]
