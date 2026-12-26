"""Check the two archived browser runs and write a Markdown summary to stdout."""
from pathlib import Path
import math
import json
from statistics import median

def intervals(trial):
    times = trial["completed"]
    return [b-a for a, b in zip(times, times[1:])]

def stats(values):
    return [median(values), sorted(values)[math.ceil(len(values)*.95)-1],
            max(values), sum(t>1000/30 for t in values)]

def load(name):
    return json.loads((Path(__file__).parent / 'results' / (name+'.json')).read_text())

def check(data, full):
    assert data['fullEdges'] == full
    assert (data['n'],data['frames'],data['w'],data['h']) == (100000000,240,1200,800)
    assert len(data['trials']) == 9
    scenes = ['overview','camera','force']
    checks = [data['first']]
    for i,t in enumerate(data['trials']):
        assert t['scene']==scenes[(i//3+i%3)%3]
        assert math.isclose(t['fps'],240000/t['elapsed'])
        for key in ['raf','times','completed']:
            v=t[key]
            assert len(v)==240 and all(a<=b for a,b in zip(v,v[1:]))
        assert t['elapsed']>=t['completed'][-1]
        checks.append(t['check'])
    for k,a in enumerate(checks):
        assert a['frame']==1+k*261 and a['displayedStep']==k*261
        assert a['mass']==a['valid']==data['n']
        assert a['occupied']>0 and 0<a['moved']<=data['n']
        assert a['edges']==(data['n']-1 if full else 32768)
        assert (a['interior']>0)==full
        assert all(s['finite'] for s in a['samples'])
    return checks

full,lod=load('full'),load('lod')
for a,b in zip(check(full,True),check(lod,False)):
    for key in ['mass','occupied','peak','valid','moved','samples']:
        assert a[key]==b[key]

print('| Edges | Scene | Updates/s by round | Median | p50 ms | p95 ms | Max ms | Over 33⅓ ms |')
print('|---|---|---|---:|---:|---:|---:|---:|')
for name,d in [('Full',full),('LOD',lod)]:
    for scene in ['overview','camera','force']:
        ts=[t for t in d['trials'] if t['scene']==scene]
        rates=[t['fps'] for t in ts]
        v=[x for t in ts for x in intervals(t)]
        p50,p95,worst,over=stats(v)
        print(f"| {name} | {scene} | {', '.join(f'{x:.2f}' for x in rates)} | {median(rates):.2f} | {p50:.1f} | {p95:.1f} | {worst:.1f} | {over}/{len(v)} |")
for name,d in [('Full',full),('LOD',lod)]:
    vs=[x for t in d['trials'] for x in intervals(t)]
    rate=2160000/sum(t['elapsed'] for t in d['trials'])
    p50,p95,worst,over=stats(vs)
    print(f'\n{name} across measured windows averaged {rate:.2f} updates/s. Completion p95 was {p95:.1f} ms with {over}/{len(vs)} intervals above 33⅓ ms.')
