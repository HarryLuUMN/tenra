import json,base64,statistics,struct
from pathlib import Path
tmp=Path('/tmp/swbench')
names={'Tenra':'Tenra · Starweave','Cosmos':'Cosmos.gl','D3':'D3 · Canvas','Datashader':'Datashader','GraphMakie':'GraphMakie · Cairo','GLMakie':'GraphMakie · GL','WGLMakie':'GraphMakie · WGL','Sigma3':'Sigma 3','Sigma4':'Sigma 4','GraphWaGu':'GraphWaGu','igraph':'R igraph','Cosmograph':'Cosmograph','HoloViews':'HoloViews · Bokeh','Matplotlib':'Matplotlib · Agg','LargeGraphs':'LargeGraphs.jl','Cytoscape':'Cytoscape.js','VisNetwork':'vis-network','G6':'AntV G6','Lightgraph':'lightgraph','networkD3':'networkD3','NetVsimple':'NetV','ipysigma':'ipysigma','PyVis':'PyVis'}
notes={'Tenra':'Starweave 初始帧，开启全部连线与 HDR。','LargeGraphs':'原 benchmark 的离线查看器，逐节点着色。','D3':'D3 Zoom 与 Canvas 分批绘制，保留七组配色。','Datashader':'按像素聚合节点和边，颜色编码社区与密度。','GraphMakie':'Julia 静态渲染，保留每条有向边。','GLMakie':'Julia 原生 OpenGL 后端。','WGLMakie':'Julia WebGL 后端，Bonito 导出。','GraphWaGu':'WebGPU 原生蓝白配色，绘制后立即读回。','Matplotlib':'分批提交 LineCollection，按社区着色。','igraph':'igraph 绘制边与节点，ragg 输出。','HoloViews':'Datashader 聚合边，Bokeh 逐点绘制。','Cosmos':'WebGL，逐节点颜色，关闭自动布局。','Cosmograph':'Python 组件，保留自动适配和统一配色。','Sigma3':'Graphology 有向多重图，关闭文字标签。','NetVsimple':'原图因反向边被拒绝。预览合并了 21 条重复无向边。','networkD3':'D3 4.9.1 · SVG 转 PNG，停止自动布局。','Lightgraph':'Canvas，关闭预热与自动适配。','ipysigma':'Python 组件，固定坐标，采用统一配色。','PyVis':'Python 生成 vis-network 页面，关闭物理模拟。'}
issues=json.loads(Path('../results/issues.json').read_text())
stats={}
events=Path('../results/trials.log')
if (tmp/'events').exists():events.write_bytes((tmp/'events').read_bytes())
for line in events.read_text().splitlines():
 parts=line.split(' ',3)
 if parts[2]=='stat':stats[parts[1]]=json.loads(parts[3])
rows=[]
for lib,title in names.items():
 for path in sorted(Path('../shots').glob(lib+'-*.png'),key=lambda p:-int(p.stem.split('-')[1])):
  img=path.read_bytes()
  assert struct.unpack('>II',img[16:24])==(1200,800),path
  n=int(path.stem.split('-')[1]); m=n*2-21*(lib=='NetVsimple')
  full=n==1750000 and m==3500000
  metrics=[]; st=stats.get(path.stem,{})
  if st:
   metrics.append('首图 %.0f ms'%st['ms']);metrics.append('JS 堆快照 %d MiB'%st['heap'])
   for k,l in [('pan','平移'),('zoom','缩放')]:
    if k in st:metrics.append('%s %.1f 帧/秒（%d 帧）'%(l,1000/statistics.mean(st[k]),len(st[k])))
  note=notes.get(lib,'固定位置，保留节点与连边。')
  if not full and lib in issues:note=issues[lib]+' '+note
  rows.append(dict(lib=lib,name=title,full=full,size=('175 万' if n==1750000 else str(n//10000)+' 万')+' 节点'+(' · 合并边' if lib=='NetVsimple' else ''),n=n,m=m,note=note,metrics=' · '.join(metrics),file=path.name))
  if lib!="Tenra":break
rows.sort(key=lambda r:-r['n'])
Path('../results/measurements.json').write_text(json.dumps({'renders':rows,'browser':stats},indent=2,ensure_ascii=False))
for r in rows:r['src']='data:image/png;base64,'+base64.b64encode((Path('../shots')/r['file']).read_bytes()).decode()
from live import interactive
Path('../Starweave-Gallery.html').write_text(Path('gallery.template').read_text().replace('__ROWS__',json.dumps(rows,ensure_ascii=False)).replace('__INTERACTIVE__',interactive()))
print(len(rows),sum(r['full'] for r in rows),[r['name'] for r in rows if not r['full']])
