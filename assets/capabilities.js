function capabilities() {
  const result = {
    wasm: typeof WebAssembly !== 'undefined',
    worker: typeof Worker !== 'undefined',
    webgpu: !!globalThis.navigator?.gpu,
    webgl2: false,
    canvas: false
  };
  if (typeof document === 'undefined') return result;
  try {
    result.canvas = !!document.createElement('canvas').getContext('2d');
    const gl = document.createElement('canvas').getContext('webgl2', {failIfMajorPerformanceCaveat:true});
    result.webgl2 = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { /* A browser policy can block context creation. */ }
  return result;
}
