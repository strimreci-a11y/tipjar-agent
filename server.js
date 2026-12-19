// TipJar Agent — creator micropayments on Stellar testnet.
// Fans tip in XLM; the agent splits each tip to collaborators in ONE
// Stellar transaction (multiple payment operations), so payouts are
// instant, atomic, and publicly verifiable.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { splitTip } = require('./lib');
const stellar = require('./stellar');

// Demo cast (testnet only). Secrets live in .env, never in the repo.
const COLLABORATORS = [
  { name: 'Ariana', role: 'creator', share: 60, address: process.env.ADDR_CREATOR || '' },
  { name: 'Editor', role: 'video editor', share: 25, address: process.env.ADDR_EDITOR || '' },
  { name: 'Musisi', role: 'musician', share: 15, address: process.env.ADDR_MUSICIAN || '' },
];
const tips = [];

const json = (res, data, code = 200) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(path.join(__dirname, 'public/index.html')));
    }
    if (url.pathname === '/api/collaborators') return json(res, COLLABORATORS);
    if (url.pathname === '/api/tips') return json(res, tips);
    if (req.method === 'POST' && url.pathname === '/api/tip') {
      let body = '';
      req.on('data', c => body += c);
      req.on('end', async () => {
        try {
          const { amount, message, fan } = JSON.parse(body || '{}');
          const parts = splitTip(amount, COLLABORATORS, message);
          let hash = null;
          if (process.env.FAN_SECRET) {
            hash = await stellar.sendSplit(process.env.FAN_SECRET, parts, message || 'tip');
          }
          const tip = { fan: fan || 'anon', amount, message: message || '', parts, hash, at: new Date().toISOString() };
          tips.unshift(tip);
          json(res, tip);
        } catch (e) { json(res, { error: e.message }, 400); }
      });
      return;
    }
    json(res, { error: 'not found' }, 404);
  } catch (e) { json(res, { error: e.message }, 500); }
});
const PORT = process.env.PORT || 4173;
server.listen(PORT, () => console.log('TipJar Agent on http://localhost:' + PORT));
