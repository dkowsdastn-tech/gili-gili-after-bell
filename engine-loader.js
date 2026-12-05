(() => {
  const fetchOriginal = window.fetch.bind(window);
  const resources = [{"name":"index.wasm","parts":["engine-0.bin","engine-1.bin","engine-2.bin","engine-3.bin"],"bytes":39514754,"type":"application/wasm"},{"name":"index.pck","parts":["level-0.bin","level-1.bin","level-2.bin"],"bytes":8450464,"type":"application/octet-stream"}];
  window.fetch = async (input, init) => {
    const raw = input instanceof Request ? input.url : String(input);
    const target = new URL(raw, document.baseURI);
    const group = resources.find(r => new URL(r.name,document.baseURI).href===target.href);
    if (!group) return fetchOriginal(input, init);
    if (!window.DecompressionStream) throw new Error('Ойынды ашу үшін браузерді жаңартыңыз.');
    const req = {credentials:'same-origin',signal:init?.signal || (input instanceof Request ? input.signal : undefined)};
    const parts = await Promise.all(group.parts.map(async file => {
      const r = await fetchOriginal(new URL(file,document.baseURI),req);
      if (!r.ok) throw new Error('Ойын файлы жүктелмеді ('+r.status+').');
      return r.blob();
    }));
    const stream = new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream, {headers:{'Content-Type':group.type,'Content-Length':String(group.bytes)}});
  };
})();
