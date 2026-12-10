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
const server = http.createServer(async (req, res) => {
  req.on('error', () => {});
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
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json; charset=utf-8', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.gif': 'image/gif', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
  const f = path.join(root, p);
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); res.end('404'); return; }
    const ext = path.extname(f).toLowerCase();
    const ct = MIME[ext] || 'application/octet-stream';
    const base = { 'Content-Type': ct, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
    const range = req.headers.range;
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      let start = m && m[1] ? parseInt(m[1], 10) : 0;
      let end = m && m[2] ? parseInt(m[2], 10) : st.size - 1;
      if (isNaN(start)) start = 0;
      if (isNaN(end) || end >= st.size) end = st.size - 1;
      if (start > end) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); res.end(); return; }
      res.writeHead(206, Object.assign(base, { 'Content-Range': 'bytes ' + start + '-' + end + '/' + st.size, 'Content-Length': end - start + 1 }));
      const rs = fs.createReadStream(f, { start, end });
      rs.on('error', () => res.destroy());
      res.on('error', () => rs.destroy());
      rs.pipe(res);
      return;
    }
    res.writeHead(200, Object.assign(base, { 'Content-Length': st.size }));
    const rs0 = fs.createReadStream(f);
    rs0.on('error', () => res.destroy());
    res.on('error', () => rs0.destroy());
    rs0.pipe(res);
  });
});
/* 客户端中途断流（video Range abort）会让 res 喷 error；pipe 不转发可写端错误
   →  uncaught 整包死。全域兜底保命，只记日志不退出。 */
process.on('uncaughtException', e => console.error('[serve] uncaught:', e && e.message));
process.on('unhandledRejection', e => console.error('[serve] unhandled:', e && e.message));
server.listen(PORT, HOST, () => console.log('serving on ' + HOST + ':' + PORT));
