const {chromium}=require('playwright-core');
const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const html=fs.readFileSync('test/smoke.html');
const server=http.createServer((req,res)=>{
  const file=req.url.split('?')[0].replace(/^\/tenra\//,'')||'index.html';
  const ext=file.split('.').pop();
  const type={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',svg:'image/svg+xml'}[ext];
  if(!type || !/^[\w.-]+$/.test(file) || (file!=='smoke.html'&&!fs.existsSync('_site/'+file))){
    res.writeHead(404).end();return;
  }
  res.writeHead(200,{'Content-Type':type+';charset=utf-8'});
  res.end(file==='smoke.html'?html:fs.readFileSync('_site/'+file));
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/tenra/';
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
  try{
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'smoke.html');
    const report=page.locator('#report[data-result]');
    await report.waitFor();
    console.log(await report.innerText());
    assert.equal(await report.getAttribute('data-result'),'pass');
    if(process.env.TENRA_REQUIRE_WEBGPU==='1')assert.equal(await report.getAttribute('data-gpu'),'pass');
    for(const width of [390,1280]){
      await page.setViewportSize({width,height:820});
      await page.goto(base);
      await page.locator('#sample canvas').waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.click('#play',{timeout:4000});
      assert.equal(await page.textContent('#play'),'Pause');
      await page.click('#reset');
      await page.click('#theme');
      await page.click('#search');
      await page.fill('#finder input','createLayoutGPU');
      await page.click('#results a[href="#session"]');
      assert(page.url().endsWith('#session'));
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
