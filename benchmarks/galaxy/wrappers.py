import threading,resource,os,time
def guard():
 while True:
  if resource.getrusage(resource.RUSAGE_SELF).ru_maxrss>4600000000: print("RSS limit",flush=True);os._exit(99)
  time.sleep(.1)
threading.Thread(target=guard,daemon=True).start()
import os,sys,pathlib,time,resource
from pathlib import Path
s=(Path(os.environ['B'])/'system/widget.py').read_text()
s=s[:s.index('for mod in')]+s[s.index("blue="):s.index("for line in sys.stdin")]
s=s.replace('g=nx.Graph()','g=nx.DiGraph()').replace("xy=(xy-(xy.min(axis=0)+xy.max(axis=0))/2)*min([1128,728]/np.ptp(xy,axis=0))","xy=xy*(1200/3.38)\n    colors=np.array(['#72b9ff','#ff9471','#48ebde','#ba89ff','#ffcc70','#8696ff','#ff81bc'])[np.fromfile('public/inputs/%s.colors'%n,'u1')]")
s=s.replace("size=2.4,color=blue","size=.7,color=colors[i]").replace("net=Network(","net=Network(bgcolor='#030610',").replace('default_node_size=2.4','default_node_size=.75').replace('point_size=4.8','point_size=1.4').replace("dots=hv.Points(xy).opts(color=blue,size=4.8,line_width=0)","dots=hv.Points((xy[:,0],xy[:,1],colors),vdims=['hue']).opts(color='hue',size=1.0,line_width=0)").replace("cmap=[gray,gray]","cmap=['#10172c','#668cce']").replace("padding=0)","padding=0,bgcolor='#030610')")
sys.path.insert(0,"/tmp/swbench")
os.chdir('/tmp/swbench')
class IDs(list):
 def __contains__(self,k):return 0<=k<len(self)
s=s.replace("        for i,(x,y) in enumerate(xy):","        net.node_ids=IDs()\n        for i,(x,y) in enumerate(xy):")
exec(s)
method,n=sys.argv[1],int(sys.argv[2])
print(run(dict(method=method,n=n)))
prefix="""<meta http-equiv="Content-Security-Policy" content="default-src 'self' blob: data: 'unsafe-inline' 'unsafe-eval'"><style>html,body{margin:0;width:1200px;height:800px;overflow:hidden}.wrapper{height:800px!important}</style><script>Object.defineProperty(window,'devicePixelRatio',{value:1});const grabGL=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return grabGL.call(this,t,t.startsWith('webgl')?{...o,preserveDrawingBuffer:true}:o)}</script>"""
Path(f'public/{method}-{n}.html').write_text(prefix+Path('view.html').read_text())
