function installLayout(T, env) {
  'use strict';

  // Grid32 and Grid256 keep their CSR, shader pipelines and two position
  // buffers alive across calls. Only the final state of a batch is read back.
  T.createLayoutGPU = async function createLayoutGPU(n, edges, {
    positions, seed = 42, cutoff = 32, coolingSteps = 300, signal
  } = {}) {
    if (![32, 256].includes(cutoff) || !Number.isInteger(seed) ||
        !Number.isSafeInteger(coolingSteps) || coolingSteps < 1)
      throw new RangeError('Invalid layout parameters');
    if (signal != null && (typeof signal.addEventListener !== 'function' ||
        typeof signal.removeEventListener !== 'function' || typeof signal.aborted !== 'boolean'))
      throw new TypeError('Expected an AbortSignal');
    const abortReason = () => signal.reason ?? new DOMException('Layout aborted', 'AbortError');
    if (signal?.aborted) throw abortReason();
    const csr = T.adjacency(n, edges);
    // The grid shader stores bounds as signed 16.16 fixed-point values.
    const valid = x => Number.isFinite(x) && Math.abs(Math.fround(x)) < 32768;
    if (positions !== undefined) {
      if (!(positions instanceof Float32Array) || positions.length !== 2 * n)
        throw new TypeError('Expected a Float32Array with two coordinates per vertex');
      if (!positions.every(valid)) throw new RangeError('Invalid grid coordinate');
      positions = new Float32Array(positions);
    }
    const gpu = env.navigator?.gpu ?? globalThis.navigator?.gpu;
    const adapter = await gpu?.requestAdapter({powerPreference: 'high-performance'});
    if (signal?.aborted) throw abortReason();
    if (!adapter) throw new Error('WebGPU unavailable');
    const bytes = Math.max(8 * n, csr.byteLength, 256 * 256 * 24);
    if (bytes > adapter.limits.maxBufferSize || bytes > adapter.limits.maxStorageBufferBindingSize)
      throw new RangeError('Graph exceeds the WebGPU adapter buffer limit');
    const device = await adapter.requestDevice({
      requiredLimits: {maxBufferSize: bytes, maxStorageBufferBindingSize: bytes}
    });
    const allocated = [];
    let failure, closed = false;
    const assertOpen = () => { if (closed) throw failure; };
    function close(reason) {
      if (closed) return;
      closed = true;
      failure = reason;
      signal?.removeEventListener('abort', abort);
      device.onuncapturederror = null;
      for (const buffer of allocated) buffer.destroy();
      allocated.length = 0;
      device.destroy();
    }
    function abort() { close(abortReason()); }
    const queue = device.queue;
    try {
      signal?.addEventListener('abort', abort, {once: true});
      if (signal?.aborted) throw abortReason();
      device.lost.then(info => close(new Error(info.message || 'WebGPU device lost')));
      device.onuncapturederror = e => close(e.error);
      device.pushErrorScope('out-of-memory');
      device.pushErrorScope('validation');
      const {batch, xy, init, read} = await env.TenraGrid.prepare(
        device, n, csr, 256, cutoff, seed, 0, allocated, false
      );
      assertOpen();
      positions ??= init;
      queue.writeBuffer(xy[0], 0, positions);
      const validation = await device.popErrorScope();
      const oom = await device.popErrorScope();
      assertOpen();
      if (validation || oom) throw validation || oom;

      let iteration = 0, age = 0, pinned = -1, busy = false, edits;
      const point = new Float32Array(2);
      const temperature = () => 0.02 * Math.pow(0.005, age >= coolingSteps
        ? 1 : Math.floor(age / 20) * 20 / coolingSteps);

      function pin(index, x, y) {
        assertOpen();
        if (!Number.isInteger(index) || index < 0 || index >= n || !valid(x) || !valid(y))
          throw new RangeError('Invalid pin');
        pinned = index;
        point[0] = x;
        point[1] = y;
        queue.writeBuffer(xy[iteration % 2], 8 * index, point);
        positions.set(point, 2 * index);
        // A pointer event may race an already submitted GPU-to-CPU copy.
        if (edits) edits.set(index, point.slice());
      }

      async function run(count) {
        assertOpen();
        if (busy) throw new Error('Await the previous layout operation first');
        busy = true;
        try {
          let queued = 0;
          while (count > 0) {
            const length = pinned >= 0 ? 1 : Math.min(count, 20 - age % 20,
              age < coolingSteps ? coolingSteps - age : 20);
            batch(length, temperature(), iteration % 2);
            iteration += length;
            age += length;
            count -= length;
            if (pinned >= 0) queue.writeBuffer(xy[iteration % 2], 8 * pinned, point);
            queued += length;
            if (queued >= 256 && count > 0) {
              await queue.onSubmittedWorkDone();
              assertOpen();
              queued = 0;
            }
          }
          const encoder = device.createCommandEncoder();
          encoder.copyBufferToBuffer(xy[iteration % 2], 0, read, 0, 8 * n);
          queue.submit([encoder.finish()]);
          edits = new Map();
          await read.mapAsync(GPUMapMode.READ);
          assertOpen();
          try {
            positions.set(new Float32Array(read.getMappedRange()));
          } finally {
            read.unmap();
          }
          for (const [index, p] of edits) positions.set(p, 2 * index);
          for (let i = 0; i < positions.length; i++) {
            if (!valid(positions[i])) throw new RangeError('GPU position outside grid range');
          }
          return positions;
        } catch (error) {
          close(error);
          throw failure;
        } finally {
          edits = undefined;
          busy = false;
        }
      }

      return {
        positions,
        get iteration() { return iteration; },
        get temperature() { return temperature(); },
        async step(count = 1) {
          if (!Number.isSafeInteger(count) || count < 1 || count > 10000)
            throw new RangeError('Expected 1 to 10,000 steps');
          return run(count);
        },
        read: () => run(0),
        pin,
        release() { assertOpen(); pinned = -1; },
        reheat() { assertOpen(); age = 0; },
        destroy() { close(new Error('Layout destroyed')); }
      };
    } catch (error) {
      close(error);
      throw failure;
    }
  };
}
