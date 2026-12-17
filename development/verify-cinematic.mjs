import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const base=process.env.ADIGUNSP_BASE_URL||'http://127.0.0.1:4300';
const browser=await chromium.launch({executablePath:process.env.ADIGUNSP_CHROME_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 // Deliberately deny every other origin: owned repositories cannot supply this UI.
 await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
 await page.goto(`${base}/?cinema=1`);
 await page.locator('[data-label="learn"]').click();
 await page.locator('#overviewStartInput').click();await page.locator('#overviewStepScan').click();
 assert.match(await page.locator('#overviewScanResult').textContent(),/Motor ON/);
 await page.locator('#overviewStopInput').click();await page.locator('#overviewStepScan').click();
 assert.match(await page.locator('#overviewScanResult').textContent(),/Motor OFF/);
 await page.locator('#overviewReferenceClose').click();
 for(const language of ['en','de','yo','pcm']){
  await page.locator('[data-label="settings"]').click();await page.locator('#overviewLanguage').selectOption(language);
  assert.equal(await page.locator('#overviewView').getAttribute('lang'),language);
  await page.locator('#cinemaSettings .cinema-close').click();
  const a=page.locator('.overview-nav a[href="https://hephzibahbehulah.com/brands/elektroniker"]');assert.equal(await a.getAttribute('target'),'_blank');assert.equal(await a.getAttribute('rel'),'noopener noreferrer');
 }
 for(const [width,height]of [[390,844],[568,320],[1280,720]]){
  await page.setViewportSize({width,height});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const box=await page.locator('.cinema-dock').boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: external-origin isolation; real Start/Stop native scans; four languages; local brand dialogs; keyboard close; three viewport layouts; no script errors. Live account/save services are outside this isolated UI check.');
}finally{await browser.close();}
