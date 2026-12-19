// Servidor estático mínimo para ver el prototipo: node .claude/tools/static.mjs <puerto>
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root = process.cwd();
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
createServer(async (req, res) => {
  if (req.method === 'PUT') { // solo para guardar recursos del prototipo
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith('/prototipo/assets/') || p.includes('..')) { res.writeHead(403); return res.end(); }
    const chunks = []; for await (const c of req) chunks.push(c);
    const { writeFile } = await import('node:fs/promises'); await writeFile(join(root, p), Buffer.concat(chunks)); res.writeHead(201); return res.end('ok');
  }
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try { const b = await readFile(join(root, p.endsWith('/') ? p + 'index.html' : p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end('404'); }
}).listen(Number(process.argv[2] || 8765), '127.0.0.1');
