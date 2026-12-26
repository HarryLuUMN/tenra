import os,time,re,sys
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
root=Path('/tmp/swbench')
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root/'public'),**kw)
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path=='/next':
   f=root/'queue'
   jobs=f.read_text().split()
   if not jobs:
    self.send_response(200);self.end_headers();self.wfile.write(b'All replay jobs finished.');return
   f.write_text(' '.join(jobs[1:]))
   self.send_response(302);self.send_header('Location','/trial.html?run='+jobs[0]);self.end_headers();return
  super().do_GET()
 def do_POST(self):
  m=re.fullmatch('/(stat|start|error|shot)/([A-Za-z0-9]+-[0-9]+)',self.path)
  if not m or self.headers.get('Origin')!='http://127.0.0.1:8816':return self.send_error(403)
  kind,id=m.groups()
  data=self.rfile.read(min(5000000,int(self.headers['Content-Length'])))
  if kind=='shot':
   assert data.startswith(b'\x89PNG')
   Path('../shots/'+id+'.png').write_bytes(data)
  else:
   with (root/'events').open('a') as f:print(time.time(),id,kind,data[:2048].decode(),file=f)
  self.send_response(200);self.end_headers()
ThreadingHTTPServer(('127.0.0.1',8816),H).serve_forever()
