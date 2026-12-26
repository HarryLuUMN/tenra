// Generate a self-contained test page with frozen and live WebGL implementations.
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(p,'utf8');
const implementations=[path.join(process.argv[2],'assets/atlas.js'),'assets/atlas.js',...process.argv.slice(3)];
const source=read('benchmarks/compare/star-input.js');
fs.writeFileSync('pair-star.html',`<!doctype html><title>Tenra paired frames</title>
<pre id="log"></pre><button id="save" disabled>Save results</button>
<script>
window.Tenra={};
const list=[];
const $=id=>document.getElementById(id);
${implementations.map(p=>read(p)+';list.push(Tenra.atlas);').join('\n')}
${source}
${read('benchmarks/compare/star.js')}
</script>`);
