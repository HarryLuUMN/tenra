const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const out = path.join(root,'_site');
const source = path.join(root,'docs/site');
const html = fs.readFileSync(path.join(source,'index.html'),'utf8').replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/g,'');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'Duplicate id');
assert(html.includes('v'+require('../package.json').version),'Site version mismatch');
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','site.css','site.js','mark.svg'])
  fs.copyFileSync(path.join(source,file),path.join(out,file));
for(const file of ['tenra.js','tenra.mjs','tenra.d.mts','LICENSE'])
  fs.copyFileSync(path.join(root,file),path.join(out,file));
fs.writeFileSync(path.join(out,'.nojekyll'),'');
for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(href.startsWith('#'))assert(ids.includes(href.slice(1)),href);
  else if(!href.startsWith('https://'))assert(fs.existsSync(path.join(out,href)),href);
}
console.log('Built _site and checked local links');
