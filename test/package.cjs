const assert = require('node:assert/strict');
const {execFileSync:run} = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'tenra-consumer-'));
try {
  const [pack] = JSON.parse(run('npm',['pack','--json','--ignore-scripts','--pack-destination',tmp]));
  assert(!pack.files.some(f=>/^(benchmarks|docs|test|assets|scripts)\//.test(f.path)));
  run('npm',['install','--offline','--no-audit','--no-fund','--ignore-scripts','./'+pack.filename],{cwd:tmp});
  run(process.execPath,['--input-type=module','-e',`
    import { createRequire } from 'node:module';
    import assert from 'node:assert/strict';
    import * as T from 'tenra';
    const require=createRequire(import.meta.url);
    assert.equal(T.version,require('tenra/package.json').version);
    assert.equal(T.capabilities().canvas,false);
    for(const sub of ['','/graph','/force','/webgpu','/layout','/tree']){
      const a=await import('tenra'+sub), b=require('tenra'+sub);
      assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort());
      for(const key of Object.keys(a))assert.equal(a[key],T[key]);
    }
    const xy=new Float32Array([0,0,1,1]),edges=new Uint32Array([0,1]);
    assert.deepEqual(T.force(xy,edges).step(2),require('tenra').force(xy,edges).step(2));
    assert.throws(()=>new T.Tenra('body',{nodeCount:1}),/browser/);
    assert.equal(globalThis.Tenra,undefined);
    assert.equal(globalThis.window,undefined);
  `],{cwd:tmp,stdio:'inherit'});
  console.log('Installed tarball passed SSR, ESM, CommonJS and WASM checks:',pack.entryCount,'files,',pack.size,'bytes');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
