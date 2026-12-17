import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const base=process.env.ADIGUNSP_BASE_URL||'http://127.0.0.1:4300';
const browser=await chromium.launch({executablePath:process.env.ADIGUNSP_CHROME_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 for(const locale of ['en','de','yo','pcm']){
  await page.goto(`${base}/?cinema=1`);await page.locator('[data-label="settings"]').click();await page.locator('#overviewLanguage').selectOption(locale);await page.locator('#overviewTheme').selectOption('light');await page.locator('#cinemaSettings .cinema-close').click();
  await page.reload();assert.equal(await page.locator('#overviewView').getAttribute('lang'),locale);assert.equal(await page.evaluate(()=>document.body.dataset.theme),'light');
  await page.locator('[data-label="learn"]').click();assert((await page.locator('#plcLessonPurpose').textContent()).length>20);assert.equal(await page.locator('#overviewReference').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(237, 246, 252)');
  await page.locator('#plcLessonMode').selectOption('latch');
  for(const [input,prediction,expected]of [['Start','on','ON'],['Start','on','ON'],['Stop','off','OFF'],['Stop','off','OFF']]){
   await page.locator('#overview'+input+'Input').click();await page.locator('#plcPrediction').selectOption(prediction);await page.locator('#overviewStepScan').click();assert.match(await page.locator('#overviewScanResult').textContent(),new RegExp(`Motor ${expected}`));
   assert((await page.locator('#plcLessonFeedback').textContent()).length>10);
  }
  await page.locator('#plcLessonReset').click();assert.match(await page.locator('#overviewScanResult').textContent(),/0.*Motor OFF/);
  await page.locator('#plcLessonMode').selectOption('hold');await page.locator('#overviewStartInput').click();await page.locator('#overviewStepScan').click();assert.match(await page.locator('#overviewScanResult').textContent(),/Motor ON/);await page.locator('#overviewStartInput').click();await page.locator('#overviewStepScan').click();assert.match(await page.locator('#overviewScanResult').textContent(),/Motor OFF/);
  await page.locator('#plcLessonStepsLabel').click();assert.equal(await page.locator('#plcLessonSteps li').count(),4);await page.locator('#plcLessonStepsLabel').click();await page.locator('#overviewReferenceClose').click();
 }
 for(const [width,height]of [[390,844],[568,320],[1280,800]]){
  await page.setViewportSize({width,height});await page.goto(`${base}/?cinema=1`);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.locator('[data-label="learn"]').click();await page.locator('#plcLessonMode').selectOption('latch');await page.locator('#overviewStartInput').click();await page.locator('#overviewStepScan').click();assert.match(await page.locator('#overviewScanResult').textContent(),/Motor ON/);await page.locator('#overviewStepScan').screenshot({path:`/tmp/sps-native-control-${width}.png`});await page.locator('#overviewReferenceClose').click();
 }
 assert.deepEqual(errors,[]);console.log('PASS: real native seal-in retention/Stop/no-restart, hold-to-run release, predictions/reset, four-language instructions, light-theme/language reload persistence, task steps, three responsive viewports and script-error checks with every external origin blocked. No live account/backend certification.');
}finally{await browser.close();}
