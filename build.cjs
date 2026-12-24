const fs = require('node:fs');
const sources = ['assets/force-viewer.js','assets/offline-viewer.js','assets/grid.js','assets/tenra.js','assets/atlas.js'];
const bundle = '/*! Tenra | MIT | Copyright (c) 2026 Yilin Lu */\n' +
  sources.map(path => fs.readFileSync(path,'utf8')).join('\n');
fs.writeFileSync('tenra.js',bundle);
const atlas = fs.readFileSync('atlas.html','utf8');
fs.writeFileSync('starweave.html',atlas.replace('<script src="tenra.js"></script>',()=>'<script>'+bundle+'</script>'));
const minimal = fs.readFileSync('minimal.template.html','utf8');
fs.writeFileSync('minimal.html',minimal+'<script>'+bundle+'</script>\n');
