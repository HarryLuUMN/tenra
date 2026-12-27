const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const check = process.argv.includes('--check');

function emit(file, contents) {
  if (check) {
    if (read(file) !== contents) throw Error(`Stale ${file}. Run npm run build.`);
  } else {
    fs.writeFileSync(path.join(root, file), contents);
  }
}

const modules = ['force-viewer', 'offline-viewer', 'grid', 'tenra', 'atlas'];
const bundle = '/*! Tenra | MIT | Copyright (c) 2026 Yilin Lu */\n' +
  modules.map(name => read(`assets/${name}.js`)).join('\n');
const library = bundle + read('assets/network.js') + '\n(function(){\n' + read('assets/layout.js') + '\ninstallLayout(window.Tenra, window);\n})();\n';
emit('tenra.js', library);
