const fs = require('node:fs');
const sources = ['assets/force-viewer.js','assets/offline-viewer.js','assets/grid.js','assets/tenra.js','assets/atlas.js'];
const bundle = '/*! Tenra | MIT | Copyright (c) 2026 Yilin Lu */\n' +
  sources.map(path => fs.readFileSync(path,'utf8')).join('\n');
const library=bundle+fs.readFileSync('assets/network.js','utf8');
fs.writeFileSync('tenra.js',library);
const atlas = fs.readFileSync('atlas.html','utf8');
fs.writeFileSync('starweave.html',atlas.replace('<script src="tenra.js"></script>',()=>'<script>'+bundle+'</script>'));
const tree=fs.readFileSync('assets/tree.js','utf8');
const minimal = fs.readFileSync('minimal.template.html','utf8');
fs.writeFileSync('minimal.html',minimal+'<script>'+bundle+tree+'</script>\n');
const demo = `<!doctype html>
<meta charset="utf-8">
<title>Tenra · 100M</title>
<div id="graph" style="position:fixed;inset:0"></div>
<script type="module">
const N = 100_000_000;
await Tenra.mountTree(document.getElementById('graph'), N);
</script>
`;
fs.writeFileSync('tree.html',demo+'<script>'+bundle+tree+'</script>\n');
const network=fs.readFileSync('network.template.html','utf8');
const generator=fs.readFileSync('assets/net-demo.js','utf8');
fs.writeFileSync('network.html',network+'<script>'+library+'\n'+generator+'</script>\n</html>\n');
