const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const check = process.argv.includes('--check');
function emit(file, contents) {
  const dest = path.join(root, file);
  if (check) {
    if (read(file) !== contents) throw Error(`Stale ${file}. Run npm run build.`);
  } else {
    fs.mkdirSync(path.dirname(dest), {recursive:true});
    fs.writeFileSync(dest, contents);
  }
}

const modules = ['force-viewer', 'offline-viewer', 'grid', 'tenra', 'atlas', 'network', 'tree', 'layout', 'viewer', 'capabilities'];
const {version} = JSON.parse(read('package.json'));
const banner = `/*! Tenra ${version} | MIT | Copyright (c) 2026 Yilin Lu */\n`;
const body = `function createLibrary(window) {
${modules.map(name => read('assets/' + name + '.js')).join('\n')}
installLayout(window.Tenra, window);
installViewer(window.Tenra, window);
return Object.assign(window.Tenra, {capabilities, version: '${version}'});
}`;
const groups = {
  force: ['force'],
  graph: ['adjacency', 'indexGraph'],
  layout: ['layoutGPU', 'createLayoutGPU'],
  webgpu: ['networkGPU', 'layoutGPU', 'createLayoutGPU'],
  tree: ['treeGPU', 'mountTree']
};
const names = [...new Set(['Tenra', 'createGraph', 'render', 'atlas', 'capabilities', 'version', ...Object.values(groups).flat()])];
// Keep the old globals only when loaded as a classic script.
emit('tenra.js', banner + `(function(){
${body}
if (typeof module === 'object' && module.exports) module.exports = createLibrary({});
else createLibrary(window);
})();
`);
emit('tenra.mjs', banner + body + `\nexport const {${names.join(', ')}} = createLibrary({});\n`);
emit('tenra.d.mts', read('tenra.d.ts'));
for (const [name, exports] of Object.entries(groups)) {
  const line = `export { ${exports.join(', ')} } from '../tenra.mjs';\n`;
  emit(`entries/${name}.mjs`, line);
  emit(`entries/${name}.d.mts`, line);
  emit(`entries/${name}.cjs`, `const lib = require('../tenra.js');\nmodule.exports = { ${exports.map(k=>k+': lib.'+k).join(', ')} };\n`);
  emit(`entries/${name}.d.cts`, `export { ${exports.join(', ')} } from '../tenra.js';\n`);
}
