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

const modules = ['force-viewer', 'offline-viewer', 'grid', 'tenra', 'atlas', 'network', 'tree', 'layout', 'viewer', 'capabilities'];
const version = JSON.parse(read('package.json')).version;
const library = `/*! Tenra ${version} | MIT | Copyright (c) 2026 Yilin Lu */
(function(window) {
${modules.map(name => read('assets/' + name + '.js')).join('\n')}
installLayout(window.Tenra, window);
installViewer(window.Tenra, window);
Object.assign(window.Tenra, {capabilities, version: '${version}'});
})(window);
`;
emit('tenra.js', library);
