// Simulate ping-pong buffer transfers, not the WGSL force model.
const assert = require('node:assert/strict');
global.window = {};
global.GPUBufferUsage = {UNIFORM: 1, COPY_DST: 2, COPY_SRC: 4, STORAGE: 8, MAP_READ: 16};
global.GPUShaderStage = {COMPUTE: 1};
global.GPUMapMode = {READ: 1};
window.Tenra=require('../tenra.js');
const {createLayoutGPU} = window.Tenra;
const edges = new Uint32Array([0, 1]);
const noop = () => {};

function fakeGPU(settings = {}) {
  const buffers = [], temps = [], passes = [];
  let destroyed = 0, lose;
  const device = {
    lost: new Promise(resolve => { lose = resolve; }),
    destroy() { destroyed++; },
    pushErrorScope: noop,
    popErrorScope: async () => settings.validation,
    queue: {
      writeBuffer(buffer, offset, data) {
        if (buffer.usage & 1) temps.push(data[0]);
        new Uint8Array(buffer.data, offset).set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
      },
      submit: noop, onSubmittedWorkDone: async () => {}
    },
    createBuffer({size, usage}) {
      const buffer = {
        usage, data: new ArrayBuffer(size), destroyed: 0,
        destroy() { this.destroyed++; },
        mapAsync: async () => { if (settings.readError) throw settings.readError; },
        getMappedRange() { return this.data; }, unmap: noop
      };
      buffers.push(buffer);
      return buffer;
    },
    createShaderModule: () => ({getCompilationInfo: async () => ({messages: []})}),
    createBindGroupLayout: noop, createPipelineLayout: noop,
    createBindGroup({entries}) { return entries.map(entry => entry.resource.buffer); },
    async createComputePipelineAsync({compute}) {
      if (settings.compileError) throw settings.compileError;
      return compute.entryPoint;
    },
    createCommandEncoder() {
      let group, pipeline;
      return {
        beginComputePass: () => ({
          setBindGroup(_, value) { group = value; },
          setPipeline(value) { pipeline = value; },
          dispatchWorkgroups() {
            if (pipeline !== 'stepFR') return;
            const input = new Float32Array(group[0].data);
            passes.push(input.slice());
            new Float32Array(group[1].data).set(input.map(x => x + 1));
          },
          end: noop
        }),
        copyBufferToBuffer(src, a, dst, b, bytes) {
          new Uint8Array(dst.data, b).set(new Uint8Array(src.data, a, bytes));
        },
        finish: noop
      };
    }
  };
  const limits = {maxStorageBufferBindingSize: settings.limit ?? 134217728, maxBufferSize: 268435456};
  const gpu = {requestAdapter: async () => settings.none ? null : {
    limits,
    requestDevice: async () => {
      settings.abort?.abort();
      return device;
    }
  }};
  Object.defineProperty(globalThis, 'navigator', {value: {gpu}, configurable: true});
  return {
    temps, passes, lose, device,
    assertClean() {
      assert.equal(destroyed, 1);
      assert.ok(buffers.every(b => b.destroyed === 1));
    }
  };
}

async function test() {
  const positions = new Float32Array([0, 1, 2, 3]);
  const open = opts => createLayoutGPU(2, edges, {positions, ...opts});
  fakeGPU({none: true});
  await assert.rejects(open(), /unavailable/);
  await assert.rejects(open({positions: new Float32Array(3)}), TypeError);
  await assert.rejects(open({positions: Float32Array.of(NaN, 0, 0, 0)}), RangeError);
  await assert.rejects(open({cutoff: 64}), RangeError);
  await assert.rejects(open({coolingSteps: 0}), RangeError);
  await assert.rejects(open({signal: AbortSignal.abort()}), {name: 'AbortError'});
  fakeGPU({limit: 32});
  await assert.rejects(open(), /buffer limit/);

  for (const key of ['compileError', 'validation']) {
    const failure = fakeGPU({[key]: Error(key)});
    await assert.rejects(open(), new RegExp(key));
    failure.assertClean();
  }
  const early = new AbortController();
  const abortDevice = fakeGPU({abort: early});
  await assert.rejects(open({signal: early.signal}), {name: 'AbortError'});
  abortDevice.assertClean();
  const mock = fakeGPU();
  const sim = await open({cutoff: 256, coolingSteps: 40});
  assert.deepEqual(await sim.read(), positions);
  assert.notEqual(sim.positions, positions);
  await assert.rejects(sim.step(0), RangeError);
  assert.throws(() => sim.pin(2, 0, 0), RangeError);
  assert.throws(() => sim.pin(1, NaN, 0), RangeError);
  assert.equal(await sim.step(3), sim.positions);
  assert.deepEqual(sim.positions, Float32Array.of(3, 4, 5, 6));
  assert.equal(sim.iteration, 3);
  await sim.step(37);
  assert.deepEqual(mock.temps, [.02, .02, .02 * Math.sqrt(.005)].map(Math.fround));
  assert.equal(sim.temperature, .0001);
  sim.reheat();
  assert.equal(sim.temperature, .02);
  assert.equal(sim.iteration, 40);
  sim.pin(0, .5, -.5);
  await sim.step(3);
  for (const start of mock.passes.slice(-3)) assert.deepEqual(start.slice(0, 2), Float32Array.of(.5, -.5));
  assert.deepEqual(sim.positions, Float32Array.of(.5, -.5, 45, 46));
  sim.release();
  await sim.step();
  assert.deepEqual(sim.positions, Float32Array.of(1.5, .5, 46, 47));
  assert.deepEqual(positions, Float32Array.of(0, 1, 2, 3));

  const pending = sim.step();
  const overlaps = assert.rejects(sim.read(), /previous/);
  sim.pin(1, 80, 90);
  assert.deepEqual(await pending, Float32Array.of(2.5, 1.5, 80, 90));
  await overlaps;
  assert.deepEqual(await sim.read(), Float32Array.of(2.5, 1.5, 80, 90));
  sim.destroy();
  sim.destroy();
  await assert.rejects(sim.step(), /destroyed/);
  assert.throws(() => sim.reheat(), /destroyed/);
  mock.assertClean();

  const controller = new AbortController();
  const aborted = fakeGPU();
  const live = await open({signal: controller.signal});
  const work = live.step(300);
  controller.abort();
  await assert.rejects(work, {name: 'AbortError'});
  await assert.rejects(live.read(), {name: 'AbortError'});
  aborted.assertClean();

  const bad = fakeGPU({readError: Error('readback failed')});
  const reader = await open();
  await assert.rejects(reader.step(), /readback failed/);
  bad.assertClean();

  const lost = fakeGPU();
  const seeded = await createLayoutGPU(2, edges, {seed: 42});
  assert.ok(seeded.positions.every(x => x >= 0 && x <= 1));
  lost.lose({message: 'lost device'});
  await Promise.resolve();
  await assert.rejects(seeded.step(), /lost device/);
  lost.assertClean();
  console.log('Persistent Grid sessions, batching, cooling, pinning, abort and cleanup passed');
}
test().catch(error => { console.error(error); process.exitCode = 1; });
