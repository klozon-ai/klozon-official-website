import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('src/lib/release.json', 'utf8'));
const mark = readFileSync('public/Klozon-horizontal.svg', 'utf8');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(
    `<style>body{margin:0;padding:80px;font:32px system-ui;color:#10192d;background:#fff}svg{width:224px;height:auto}h1{font: bold 86px/1.09 system-ui;letter-spacing:-3px;margin:68px 0}span{color:#1253d6}small{font:24px monospace}</style>${mark}<h1>Build with AI.<br><span>Keep it running.</span></h1><small>${version} &nbsp; / &nbsp; Web · Apps · Mini programs</small>`,
  );
  await p.screenshot({ path: 'public/klozon-share.png' });
} finally {
  await browser.close();
}
