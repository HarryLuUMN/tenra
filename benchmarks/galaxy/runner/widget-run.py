import subprocess,sys,time,os
for spec in sys.argv[1:]:
 a,n=spec.split('-')
 with open('/tmp/swbench/'+spec+'.log','w') as f:
  p=subprocess.Popen([sys.executable,'-u','wrappers.py',a,n],stdout=f,stderr=f)
  t=time.time()
  while p.poll() is None:
   m=0
   if time.time()-t>85 or (m and int(m)>4800000):
    p.kill();print('Limited',m,file=f);break
   time.sleep(.4)
  print(spec,p.wait(),time.time()-t,flush=True)
