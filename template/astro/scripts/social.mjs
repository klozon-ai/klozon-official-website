import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('src/lib/release.json', 'utf8'));
const mark = readFileSync('public/mark.svg', 'utf8');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(
    `<style>body{margin:0;padding:80px;font:32px system-ui;color:#171721;background:radial-gradient(#dddfed 1px,transparent 1px) 0 0/20px 20px}svg{width:60px;vertical-align:middle;margin-right:18px}b{font-size:48px;letter-spacing:-2px}h1{font-size:84px;line-height:1.05;letter-spacing:-4px;margin:80px 0}span{color:#4f46e5}small{font:24px monospace}</style>${mark}<b>Klozon</b><h1>The website engine<br><span>built for AI agents.</span></h1><small>${version} &nbsp; / &nbsp; CLI + MCP + SDK</small>`,
  );
  await p.screenshot({ path: 'public/klozon-share.png' });
} finally {
  await browser.close();
}
