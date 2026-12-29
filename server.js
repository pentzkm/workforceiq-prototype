'use strict';
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const model = require('./public/model');
const root = path.join(__dirname, 'public');
const assets = {'/':'index.html','/index.html':'index.html','/styles.css':'styles.css','/app.js':'app.js','/model.js':'model.js'};
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
function json(res, status, data) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
function createServer() {
  return http.createServer(async (req,res) => {
    try {
      const url = new URL(req.url,'http://localhost');
      if (url.pathname.startsWith('/api/v1/')) {
        if (req.method !== 'POST') return json(res,405,{error:'Use POST'});
        let body = '';
        for await (const chunk of req) { body += chunk; if (Buffer.byteLength(body) > 16384) return json(res,413,{error:'Request too large'}); }
        try { return json(res,200,model.api(url.pathname.slice('/api/v1/'.length),JSON.parse(body))); }
        catch(err) { return json(res,400,{error:err.message}); }
      }
      if (req.method !== 'GET' || !Object.hasOwn(assets,url.pathname)) return json(res,404,{error:'Not found'});
      const file = path.join(root,assets[url.pathname]);
      res.writeHead(200,{'Content-Type':mime[path.extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
      res.end(await fs.readFile(file));
    } catch { if (!res.headersSent) json(res,500,{error:'Unexpected error'}); else res.end(); }
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  createServer().listen(port,'127.0.0.1',()=>console.log('CareShift Atlas demo: http://localhost:'+port));
}
module.exports = {createServer};
