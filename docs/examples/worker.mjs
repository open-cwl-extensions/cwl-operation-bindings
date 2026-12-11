// Demonstration only: the example's module and supported exports are fixed.
// A real CWL host must resolve the requirement and validate its I/O.
import { uppercase, uppercaseFile } from './text.mjs';

const exports = { uppercase, uppercaseFile };
self.onmessage = async ({ data }) => {
  try {
    if (!Object.hasOwn(exports, data.operation)) throw new Error('Unsupported example');
    const result = await exports[data.operation](data.inputs);
    self.postMessage({ ok: true, result });
  } catch (error) {
    self.postMessage({ ok: false, error: String(error.message ?? error) });
  }
};
