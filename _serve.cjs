const http = require('http');
const fs = require('fs');
const path = require('path');
const root = __dirname;
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' };
const QUOTE_SRC = {
  taifex12: 'https://www.taifex.com.tw/cht/quotesApi/getQuotes?objId=12',
  taifex2: 'https://www.taifex.com.tw/cht/quotesApi/getQuotes?objId=2',
  TSM: 'https://query1.finance.yahoo.com/v8/finance/chart/TSM?interval=5m&range=1d&includePrePost=false',
  SOX: 'https://query1.finance.yahoo.com/v8/finance/chart/%5ESOX?interval=5m&range=1d&includePrePost=false',
  NVDA: 'https://query1.finance.yahoo.com/v8/finance/chart/NVDA?interval=5m&range=1d&includePrePost=false',
};
const PORT = process.env.PORT || 8123;
const HOST = process.env.HOST || '127.0.0.1';
http.createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') {
    const def = ['index.html', 'eva-stock.html', 'japanese-garden.html'].find(f => fs.existsSync(path.join(root, f))) || 'japanese-garden.html';
    p = '/' + def;
  }
  if (p === '/quote') {
    const out = {};
    await Promise.all(Object.entries(QUOTE_SRC).map(async ([k, u]) => {
      try {
        const r = await fetch(u, { headers: UA });
        out[k] = r.ok ? await r.text() : null;
      } catch (e) { out[k] = null; }
    }));
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(out));
    return;
  }
  if (p === '/proxy') {
    const u = new URL(req.url, 'http://localhost').searchParams.get('url');
    if (!u) { res.writeHead(400); res.end('need url'); return; }
    fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' } })
      .then(r => r.text().then(t => {
        res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
        res.end(t);
      }))
      .catch(e => { res.writeHead(502, { 'Access-Control-Allow-Origin': '*' }); res.end('proxy err: ' + e.message); });
    return;
  }
  const f = path.join(root, p);
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); res.end('404'); return; }
    const ext = path.extname(f);
    const ct = ext === '.html' ? 'text/html; charset=utf-8' : ext === '.js' ? 'text/javascript' : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'no-store' });
    res.end(d);
  });
}).listen(PORT, HOST, () => console.log('serving on ' + HOST + ':' + PORT));
