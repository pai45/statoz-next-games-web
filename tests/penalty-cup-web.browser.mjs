import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const out='test-results/penalty-cup-web/';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--use-angle=d3d11','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1280,height:720}});
const origin='http://127.0.0.1:4406';
const errors=[],artifacts=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{
  if(r.url().includes('/releases/penalty-cup/'))artifacts.push(r.url());
});
page.on('console',m=>{
  if(/shader error|webgl_program|using the Studio striker/i.test(m.text()))errors.push(m.text());
});
page.setDefaultTimeout(65000);
const snap=async name=>{await page.waitForTimeout(400);await page.screenshot({path:out+name+'.png'})};
const f=page.frameLocator('[data-bundled-game=penalty-cup] iframe');
const button=name=>f.getByRole('button',{name,exact:true});
const ready=async()=>f.locator('[data-striker-model=study-02]').first().waitFor({state:'attached'});
try{
  await page.goto(origin+'/?game=penalty-cup',{waitUntil:'domcontentloaded',timeout:90000});
  await page.locator('video[data-gameplay-preview=penalty-cup][data-playing]').waitFor();
  await snap('dashboard');
  await page.locator('[aria-label="Play PENALTY CUP" i]').first().click();
  await page.waitForURL(/play\/penalty-cup/);
  assert.ok(!page.url().includes('localPreview'));
  await ready();
  assert.ok(artifacts.length>=2 && artifacts.every(url=>url===artifacts[0]&&url.startsWith('http://127.0.0.1:4405/')));
  console.log('Normal launch and install verified',artifacts[0]);
  await button('Penalty Cup').click();
  await f.locator('[data-nation="ARG"]').click();
  await button(/start cup/i).click();
  await button(/play match/i).waitFor();
  await snap('cup-hub');
  await page.reload({waitUntil:'domcontentloaded'});
  await ready();
  await button(/continue cup/i).click();
  await button(/play match/i).click();
  await f.locator('[data-lens=taker][data-striker-model=study-02]').waitFor({state:'attached'});
  await snap('cup-match');
  const shoot=button('Hold to shoot');
  await shoot.focus();
  await page.keyboard.down('KeyD');
  await f.locator('[data-cup-match]').evaluate(async el=>{
    for(let i=0;i<120&&Number(el.dataset.aimX)<1.8;i++)await new Promise(requestAnimationFrame);
    if(!(Number(el.dataset.aimX)>0))throw Error('Aim did not move');
  });
  await page.keyboard.up('KeyD');
  await page.keyboard.down('Space');
  await f.locator('[data-phase=charging]').evaluate(async el=>{
    for(let i=0;i<120&&parseFloat(el.style.getPropertyValue('--charge'))<55;i++)await new Promise(requestAnimationFrame);
  });
  await page.keyboard.up('Space');
  await f.locator('[data-kicks="1"]').waitFor({timeout:120000});
  await snap('cup-result');
  await page.reload({waitUntil:'domcontentloaded'});
  await ready();
  await button(/continue cup/i).click();
  await button(/resume match/i).click();
  await f.locator('[data-role=keeping][data-kicks="1"]').waitFor();
  await f.locator('[data-lens=keeper][data-striker-model=study-02]').waitFor({state:'attached'});
  await snap('cup-resumed');
  await button('Dive right low').click();
  await f.locator('[data-kicks="2"]').waitFor({timeout:120000});
  console.log('Cup persisted with first kick and resumed on keeper camera');
  await page.setViewportSize({width:844,height:390});
  await page.reload({waitUntil:'domcontentloaded'});
  await ready();
  await button('Random Game').click();
  await f.locator('[data-nation="FRA"]').click();
  await button('Play').click();
  await f.locator('[data-lens=taker][data-striker-model=study-02]').waitFor({state:'attached'});
  await snap('mobile-match');
  assert.deepEqual(errors,[]);
  console.log('Random Game verified at mobile width');
}catch(e){
  console.error(page.url(),errors);
  await snap('test-failure');
  throw e;
}finally{await browser.close()}