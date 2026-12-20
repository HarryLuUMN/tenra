(function(){
  'use strict';
  // A position texture stores rest coordinates, community and luminosity.
  // Two floating point targets store displacement.xy and velocity.zw.
  window.Tenra.atlas=function(canvas,palette){
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
    if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('Requires WebGL 2 with floating-point render targets.');
    const W=2048;
    const prefix=`#version 300 es
    precision highp float;
    precision highp int;
    uniform highp sampler2D rest;
    uniform highp sampler2D state;
    uniform highp usampler2D links;
    ivec2 cell(int id){return ivec2(id&2047,id>>11);}
    vec4 readState(int id){return texelFetch(state,cell(id),0);}
    vec4 node(int id){return texelFetch(rest,cell(id),0);}
    `;
    function program(v,f){
      const p=gl.createProgram();
      for(const [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,prefix+code);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      const u={};
      for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
        const name=gl.getActiveUniform(p,i).name.split('[')[0];
        u[name]=gl.getUniformLocation(p,name);
      }
      for(const [i,k] of ['rest','state','links'].entries())if(u[k])gl.uniform1i(u[k],i);
      return {p,u};
    }
    const step=program(`
      void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`,`
      uniform vec4 pointer;
      uniform vec4 wave;
      uniform vec3 clock;
      out vec4 result;
      vec2 spring(vec2 p,vec2 d,int j){
        vec2 ref=node(j).xy-p;
        vec2 diff=readState(j).xy-d;
        vec2 r=ref+diff;
        float inv=inversesqrt(dot(r,r)+.000004);
        float ratio=sqrt(dot(ref,ref)+.000004)*inv;
        vec2 force=.012*diff+.014*r*clamp(1.-ratio,-2.,1.);
        return force*min(1.,.006/max(.00001,length(force)));
      }
      void main(){
        ivec2 tc=ivec2(gl_FragCoord.xy);
        int i=tc.y*2048+tc.x;
        vec4 base=node(i),q=readState(i);
        vec2 p=base.xy,d=q.xy,v=q.zw;
        uvec2 pair=texelFetch(links,tc,0).xy;
        vec2 f=spring(p,d,int(pair.x))+spring(p,d,int(pair.y));
        vec2 r=p+d-pointer.xy;
        float w=max(0.,1.-length(r)/max(.001,pointer.z));
        f+=pointer.w*w*w*r*.55;
        vec2 a=p-wave.xy;
        float l=length(a);
        float front=(l-wave.z)*10.;
        f+=a/max(l,.01)*(.009*wave.w*exp(-front*front));
        float phase=clock.x*.9+base.z*2.4+dot(p,vec2(4.,3.));
        vec2 wind=vec2(sin(phase),cos(phase*1.3))*.0011;
        f+=wind-d*.024;
        if(i==int(clock.z)){d=pointer.xy-p;v=vec2(0);}
        else{
          v=(v+f*clock.y)*exp(-.30*clock.y);
          d+=v*clock.y;
          // Limit excursion during repeated pulses, allowing dragged nodes to return smoothly.
          float radius=max(.32,length(q.xy)*exp(-.05*clock.y));
          d*=min(1.,radius/max(.0001,length(d)));
        }
        result=vec4(d,v);
      }`);
    const draw=program(`
      uniform vec4 camera;
      uniform vec3 colors[${palette.length}];
      uniform vec4 style;
      uniform bool dots;
      out vec3 ink;
      void main(){
        int id=gl_VertexID;
        vec4 b=node(id);
        vec4 s=readState(id);
        gl_Position=vec4((b.xy+s.xy-camera.xy)*camera.zw,0.,1.);
        float h=b.w;
        float size=style.x*(1.+h*2.4);
        gl_PointSize=size;
        vec3 hue=colors[int(b.z)];
        hue*=hue;
        vec3 c=mix(hue,vec3(.94,.97,1.),min(1.,h*h*.64+length(s.zw)*3.));
        ink=dots?c*(.42+h*.65)*style.y:c*style.z;
      }`,`
      uniform bool dots;
      in vec3 ink;
      out vec4 result;
      void main(){
        float a=1.;
        if(dots){
          vec2 q=gl_PointCoord*2.-1.;
          float r=dot(q,q);
          a=max(0.,1.-r)*(.27+.73*exp(-5.*r));
        }
        result=vec4(ink*a,1.);
      }`);
    gl.uniform3fv(draw.u.colors,palette.flat());
    // Accumulate linear light before mapping bright, overlapping edges to the display.
    const resolve=program(`
      void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`,`
      out vec4 result;
      void main(){
        vec2 uv=gl_FragCoord.xy/vec2(textureSize(rest,0));
        vec3 c=texture(rest,uv).rgb;
        vec2 offset=vec2(2.5)/vec2(textureSize(rest,0));
        vec3 halo=texture(rest,uv+offset).rgb+texture(rest,uv-offset).rgb;
        offset.y=-offset.y;
        halo+=texture(rest,uv+offset).rgb+texture(rest,uv-offset).rgb;
        c+=halo*.045;
        float peak=max(max(c.r,c.g),c.b);
        c=c/(.72+peak);
        c=mix(c,vec3(1.),.72*smoothstep(1.4,12.,peak));
        result=vec4(vec3(.012,.022,.062)+sqrt(c)*.93,1.);
      }`);
    const light=gl.createTexture(),scene=gl.createFramebuffer();
    let width=0,height=0;
    function beginScene(){
      gl.bindFramebuffer(gl.FRAMEBUFFER,scene);
      if(width!==canvas.width||height!==canvas.height){
        width=canvas.width;height=canvas.height;
        bind(3,light);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,width,height,0,gl.RGBA,gl.HALF_FLOAT,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,light,0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('HDR target unavailable');
      }
      gl.viewport(0,0,width,height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    }
    const element=gl.createBuffer();
    let n=0,H=0,turn=0,tex=[],fb=[];
    function texture(internal,format,type,data){
      const t=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,t);
      for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D,0,internal,W,H,0,format,type,data);
      tex.push(t);
      return t;
    }
    function load(count,base,targets){
      n=count;H=Math.ceil(n/W);turn=0;
      if(base.length!==W*H*4||targets.length!==W*H*2)throw Error('Unexpected graph buffer dimensions');
      for(const t of tex)gl.deleteTexture(t);
      for(const f of fb)gl.deleteFramebuffer(f);
      tex=[];fb=[];
      texture(gl.RGBA32F,gl.RGBA,gl.FLOAT,base);
      texture(gl.RG32UI,gl.RG_INTEGER,gl.UNSIGNED_INT,targets);
      for(let i=0;i<2;i++){
        const t=texture(gl.RGBA32F,gl.RGBA,gl.FLOAT,null);
        const f=gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER,f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Float framebuffer unavailable');
        fb.push(f);
      }
      const indices=new Uint32Array(n*4);
      for(let i=0;i<n;i++){
        indices[4*i]=indices[4*i+2]=i;
        indices[4*i+1]=targets[2*i];indices[4*i+3]=targets[2*i+1];
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,element);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Graph upload failed');
    }
    function bind(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)}
    function frame(cam,clock,pointer,wave,showEdges,scale){
      bind(0,tex[0]);bind(1,tex[turn+2]);bind(2,tex[1]);
      if(clock[1]>0){
        gl.disable(gl.BLEND);gl.useProgram(step.p);
        gl.uniform4fv(step.u.pointer,pointer);gl.uniform4fv(step.u.wave,wave);gl.uniform3fv(step.u.clock,clock);
        turn=1-turn;gl.bindFramebuffer(gl.FRAMEBUFFER,fb[turn]);gl.viewport(0,0,W,H);
        gl.drawArrays(gl.TRIANGLES,0,3);bind(1,tex[turn+2]);
      }
      beginScene();
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
      gl.useProgram(draw.p);gl.uniform4fv(draw.u.camera,cam);
      const z=Math.max(1,scale),density=Math.min(1,Math.pow(140000/n,.52)*Math.pow(z,.67));
      gl.uniform4f(draw.u.style,Math.min(12,(1.75+.56*density)*Math.pow(z,.26)),.09+.54*density,.002+.012*density,1);
      if(showEdges){gl.uniform1i(draw.u.dots,0);gl.drawElements(gl.LINES,n*4,gl.UNSIGNED_INT,0)}
      gl.uniform1i(draw.u.dots,1);gl.drawArrays(gl.POINTS,0,n);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.disable(gl.BLEND);gl.useProgram(resolve.p);bind(0,light);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function positions(){
      const out=new Float32Array(W*H*4);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb[turn]);
      gl.readPixels(0,0,W,H,gl.RGBA,gl.FLOAT,out);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      return out;
    }
    return {load,frame,positions,check:()=>!gl.isContextLost()&&gl.getError()===gl.NO_ERROR};
  };
})();
