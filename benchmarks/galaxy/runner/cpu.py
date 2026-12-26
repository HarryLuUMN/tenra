import numpy as np,pandas as pd,time
from PIL import Image
from pathlib import Path
p='/tmp/swbench/public/inputs/1750000.'
xy=np.fromfile(p+'xy','f4').reshape(-1,2);ij=np.fromfile(p+'ij','u4').reshape(-1,2);c=np.fromfile(p+'colors','u1')
cs=['#72b9ff','#ff9471','#48ebde','#ba89ff','#ffcc70','#8696ff','#ff81bc']
import datashader as ds,datashader.transfer_functions as tf
t=time.time()
canvas=ds.Canvas(plot_width=1200,plot_height=800,x_range=(-1.69,1.69),y_range=(-1.12667,1.12667))
a,b=xy[ij[:,0]],xy[ij[:,1]]
ed=canvas.line(pd.DataFrame(dict(x0=a[:,0],y0=a[:,1],x1=b[:,0],y1=b[:,1])),x=['x0','x1'],y=['y0','y1'],axis=1)
pt=canvas.points(pd.DataFrame(dict(x=xy[:,0],y=xy[:,1],group=pd.Categorical(c))),'x','y',ds.count_cat('group'))
tf.set_background(tf.stack(tf.shade(ed,cmap=['#10172c','#668cce'],how='log'),tf.shade(pt,color_key=dict(enumerate(cs)),how='log',min_alpha=65)),'#030610').to_pil().save('../shots/Datashader-1750000.png')
print('ds',time.time()-t,flush=True)
import matplotlib as mpl
mpl.use('Agg')
from matplotlib import pyplot as plt
from matplotlib.collections import LineCollection
t=time.time()
fig=plt.figure(figsize=(12,8),dpi=100,facecolor='#030610')
ax=fig.add_axes([0,0,1,1],xlim=(-1.69,1.69),ylim=(-1.12667,1.12667));ax.set_axis_off()
for j in range(0,len(ij),100000):ax.add_collection(LineCollection(xy[ij[j:j+100000]],colors='#94a3b80c',linewidths=.35),autolim=False)
for i,color in enumerate(cs):
 v=xy[c==i];ax.scatter(v[:,0],v[:,1],s=.35,c=color,linewidths=0,alpha=.72)
fig.savefig('../shots/Matplotlib-1750000.png');print('mpl',time.time()-t)
