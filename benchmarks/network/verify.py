from pathlib import Path
from statistics import median
import json
import math

root = Path(__file__).parent / "results"
def verify(data, label=None, n=100_000_000, navigate=False):
    assert data["n"] == n
    assert (data["w"],data["h"]) == (1200,800)
    assert data["m"] == (2*n if data['kind']=='hubs' else n)
    assert len(data['referenceMaxErrors']) == 4 and max(data['referenceMaxErrors']) <= 1.1/32767
    assert data["frames"] == 120 and len(data["trials"]) == (3 if navigate else 9)
    checks = [data["first"]]
    scenes = ('camera',) if navigate else ('overview','camera','force')
    for i,t in enumerate(data["trials"]):
        assert t["scene"] == scenes[(i//3+i%3)%len(scenes)]
        for key in ("times","completed","raf"):
            a=t[key]
            assert len(a)==120 and all(x<=y for x,y in zip(a,a[1:]))
        assert math.isclose(t["fps"],120000/t["elapsed"])
        assert t["elapsed"]>=t["completed"][-1]
        assert all(x<=y for x,y in zip(t["times"],t["completed"]))
        checks.append(t["check"])
    for i,c in enumerate(checks):
        assert c["frame"] == 1+(21 if navigate else 141)*i
        assert c["mass"]==data["n"]
        assert c["incidences"]==2*data["m"]
        assert 0<c["moved"]<=c["mass"] and c["occupied"]>0
    assert data['last']==checks[-1]
    label=label or ('demo' if data.get('demo') else data['kind'])
    for scene in (*scenes,'all'):
        ts=[t for t in data["trials"] if scene=='all' or t["scene"]==scene]
        gaps=sorted(y-x for t in ts for x,y in zip(t["completed"],t["completed"][1:]))
        medianfps=median(t["fps"] for t in ts)
        rate=120000*len(ts)/sum(t["elapsed"] for t in ts)
        p95=gaps[math.ceil(.95*len(gaps))-1]
        low=min(t["fps"] for t in ts)
        print(f"| {label} | {scene} | {medianfps:.2f} | {rate:.2f} | {low:.2f} | {p95:.1f} | {max(gaps):.1f} |")
    return checks

def heading():
    print('| Graph | Scene | Median updates/s | Pooled updates/s | Min window | p95 ms | Max ms |')
    print('|---|---|---:|---:|---:|---:|---:|')

def table(file):
    heading()
    records=json.loads((root/file).read_text())
    assert len(records)==3
    by_graph={('demo' if x.get('demo') else x['kind']):x for x in records}
    assert set(by_graph)=={'random','hubs','demo'}
    for label,x in by_graph.items():
        assert x.get("queueDepth",1)==(2 if file=="pacing.json" else 1)
        assert x["seed"]==42 and x["kind"]==("random" if label=="random" else "hubs")
        assert x["displayEdges"]==(131072 if label=="demo" else 32768)
        assert x["init"]>=x["generate"]+x["indexMs"]>=0
    return {label:verify(by_graph[label]) for label in ("random","hubs","demo")}

if __name__=='__main__':
    baseline=table('formal.json')
    print()
    final=table('pacing.json')
    assert final==baseline, 'Queue depth changed the GPU audit results'

    print()
    heading()
    viewers=json.loads((root/'monochrome.json').read_text())
    assert set(viewers)=={'ba5b00c','0f1c197'}
    for revision,x in viewers.items():
        assert x['monochrome'] and x['demo'] and x['kind']=='hubs'
        assert x['seed']==42 and x['seedBlock']==0 and not x['reorder']
        assert (x['charge'],x['rest'],x['rate'],x['damping'])==(.018,.03,.14,.82)
        assert (x['queueDepth'],x['displayEdges'],x['opacity'])==(2,32768,.16)
        assert x['init']>=x['generate']+x['indexMs']>=0
        checks=verify(x,revision)
        assert checks==final['hubs'], 'Plain demo diverged from standard hubs audits'

    print()
    heading()
    local=json.loads((root/'detail.json').read_text())
    assert local['demo'] and local['monochrome'] and local['kind']=='hubs'
    assert local['detail']['nodes']==64 and local['detail']['edges']==70
    for k in ('seed','seedBlock','charge','rest','rate','damping','queueDepth','reorder'):
        assert local[k]==viewers['0f1c197'][k]
    checks=verify(local,'local')
    assert checks==final['hubs'], 'Local view changed the full-network simulation audits'

    scale=json.loads((root/'scale.json').read_text())
    heading()
    for key in ('100000000','200000000','nav-200000000'):
        x=scale[key]
        navigate=key.startswith('nav-')
        assert x.get('navigate',False)==navigate and x['demo'] and x['kind']=='hubs'
        assert x['displayEdges']==32768 and x['seed']==42 and x['queueDepth']==2
        verify(x,key,int(key.split('-')[-1]),navigate)
    for key in ('ui-first','ui'):
        x=scale[key]
        t,e=x['t'],x['events']
        assert not x['hidden'] and len(e)==180 and x['n']==200000000 and x['m']==400000000
        gaps=sorted(b-a for a,b in zip(t,t[1:]))
        resume=next(v for v in x['ticks'] if v>e[-1])-e[-1]
        print(key,'redraw/s, first, p95, max, resume (ms):',
              *(round(v,2) for v in (1000*len(gaps)/(t[-1]-t[0]),t[0]-e[0],
                                     gaps[math.ceil(.95*len(gaps))-1],max(gaps),resume)))
