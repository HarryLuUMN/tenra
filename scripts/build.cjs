const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const template = name => read(`assets/templates/${name}.html`);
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
const library = bundle + read('assets/network.js');
emit('tenra.js', library);

const tag = '<script src="../../tenra.js"></script>';
const atlas = template('starweave');
if (!atlas.includes(tag)) throw Error('Missing library script in Starweave template');
emit('examples/starweave.html', atlas.replace(tag, () => '<script>' + bundle + '</script>'));

const tree = read('assets/tree.js');
for (const name of ['minimal', 'tree']) {
  emit(`examples/${name}.html`, template(name) + '<script>' + bundle + tree + '</script>\n');
}
emit('network.html', template('network') + '<script>' + library + '\n' +
  read('assets/net-demo.js') + '</script>\n</html>\n');
