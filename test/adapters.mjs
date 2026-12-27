// Integration tests for the optional React and Vue entry points.
// Use React 19, react-dom 19, Vue 3 and jsdom 26.
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const {window} = new JSDOM('<div id="react"></div><div id="vue"></div>');
Object.assign(globalThis, {window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true});
for (const key of ['HTMLElement', 'SVGElement', 'Element', 'Node', 'AbortController']) globalThis[key] = window[key];
Object.defineProperties(HTMLElement.prototype, {
  clientWidth: {get: () => 400},
  clientHeight: {get: () => 300}
});
window.HTMLCanvasElement.prototype.getContext = function (type) {
  if (type !== '2d') return null;
  return {
    canvas: this, fillRect() {}, clearRect() {}, putImageData() {},
    createImageData(width, height) {
      return {width, height, data: new Uint8ClampedArray(width * height * 4)};
    }
  };
};

const options = {renderer: 'software', nodeCount: 3, edges: new Uint32Array([0,1])};
const invalid = {nodeCount: -1};
const errors = [];
const report = error => errors.push(error);
const {act, createElement: el, StrictMode, useRef} = await import('react');
const {createRoot} = await import('react-dom/client');
const {useTenra: useReact} = await import('../adapters/react.mjs');
let current;
function Example({config, tag}) {
  const host = useRef(null);
  current = useReact(host, config, error => report(error));
  return el(tag, {ref: host});
}
const root = createRoot(document.getElementById('react'));
const render = (config, tag = 'div') => act(async () => {
  root.render(el(StrictMode, null, el(Example, {config, tag})));
});
await render(options);
const initial = current.current;
await initial.ready;
let disposals = 0;
initial.on('destroy', () => disposals++);
await render(options);
assert.equal(current.current, initial);
await render(options, 'section');
assert.equal(disposals, 1);
const replacement = current.current;
assert.notEqual(replacement, initial);
await render({...options});
assert.notEqual(current.current, replacement);
assert.equal(errors.length, 0);
await render(invalid);
assert.equal(current.current, null);
assert.ok(errors.pop() instanceof RangeError);
await render(options);
current.current.on('destroy', () => disposals++);
await act(async () => root.unmount());
assert.equal(current.current, null);
assert.equal(disposals, 2);

const {createApp, h, shallowRef, nextTick} = await import('vue');
const {useTenra: useVue} = await import('../adapters/vue.mjs');
const config = shallowRef(options);
const tag = shallowRef('div');
const app = createApp({
  setup() {
    const host = shallowRef(null);
    current = useVue(host, config, report);
    return () => h(tag.value, {ref: host});
  }
});
app.mount('#vue');
await nextTick();
const first = current.value;
await first.ready;
first.on('destroy', () => disposals++);
config.value = {...options};
await nextTick();
assert.equal(disposals, 3);
const second = current.value;
assert.notEqual(second, first);
tag.value = 'section';
await nextTick();
assert.notEqual(current.value, second);
assert.equal(errors.length, 0);
config.value = invalid;
await nextTick();
await current.value.ready.catch(() => {});
assert.equal(current.value, null);
assert.ok(errors.pop() instanceof RangeError);
config.value = options;
await nextTick();
current.value.on('destroy', () => disposals++);
app.unmount();
await nextTick();
assert.equal(current.value, null);
assert.equal(disposals, 4);
assert.equal(errors.length, 0);
window.close();
console.log('React StrictMode and Vue graph mount, replacement, failure and cleanup passed');
