const el = id => document.getElementById(id);

function run(operation, inputs) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => finish(reject, new Error('The example timed out.')), 10000);
    function finish(callback, value) {
      clearTimeout(timer);
      worker.terminate();
      callback(value);
    }
    worker.onmessage = ({ data }) => data.ok
      ? finish(resolve, data.result)
      : finish(reject, new Error(data.error));
    worker.onerror = event => finish(reject, new Error(event.message || 'Worker failed.'));
    worker.onmessageerror = () => finish(reject, new Error('Could not decode worker response.'));
    try { worker.postMessage({ operation, inputs }); }
    catch (error) { finish(reject, error); }
  });
}

el('run-text').addEventListener('click', async () => {
  const button = el('run-text');
  button.disabled = true;
  try {
    el('text-result').textContent = (await run('uppercase', { text: el('text').value })).result;
  } catch (error) {
    el('text-result').textContent = error.message;
  } finally { button.disabled = false; }
});

let downloadUrl;
el('run-file').addEventListener('click', async () => {
  const button = el('run-file');
  const link = el('download');
  link.hidden = true;
  if (downloadUrl) { URL.revokeObjectURL(downloadUrl); downloadUrl = undefined; }
  const document = el('file').files[0];
  if (!document) { el('file-status').textContent = 'Choose a text file first.'; return; }
  if (document.size > 2 * 1024 * 1024) { el('file-status').textContent = 'Choose a file smaller than 2 MiB for this demo.'; return; }
  button.disabled = true;
  try {
    const { result } = await run('uppercaseFile', { document });
    if (!(result instanceof File)) throw new Error('Expected a native File output.');
    downloadUrl = URL.createObjectURL(result);
    link.href = downloadUrl;
    link.download = result.name;
    link.hidden = false;
    el('file-status').textContent = result.name + ' · ' + result.size + ' bytes · ' + result.type;
  } catch (error) {
    el('file-status').textContent = error.message;
  } finally { button.disabled = false; }
});
window.addEventListener('pagehide', () => { if (downloadUrl) URL.revokeObjectURL(downloadUrl); });
