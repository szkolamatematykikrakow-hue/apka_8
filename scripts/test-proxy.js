#!/usr/bin/env node
import fs from 'node:fs';

let url = null;
try {
  if (fs.existsSync('.local-proxy.url')) {
    url = fs.readFileSync('.local-proxy.url', 'utf8').trim();
  }
} catch (e) { /* ignore */ }
url = url || process.env.VITE_GEMINI_PROXY_URL || 'http://localhost:3456/gemini-proxy';

(async function(){
  try {
    console.log(`Testing proxy at ${url} ...`);
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'ping' })
    });

    const text = await resp.text();
    let data;
    try { data = JSON.parse(text); } catch(e) { data = text; }

    if (!resp.ok) {
      console.error('Proxy responded with non-OK status', resp.status, text);
      process.exit(2);
    }

    if (data && data.ok === true) {
      console.log('OK: proxy responded with', data);
      process.exit(0);
    }

    console.error('Unexpected proxy response:', data);
    process.exit(3);
  } catch (err) {
    console.error('Error testing proxy:', err.message || err);
    process.exit(1);
  }
})();
