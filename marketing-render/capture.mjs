import { chromium } from 'playwright';
import {mkdir,copyFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const dir=path.resolve('public');await mkdir(dir,{recursive:true});
const url='https://thelaundryloop.net/',host=new URL(url).hostname,report={url,assets:{},notes:[]};
await copyFile('../assets/laundry-loop.webp',path.join(dir,'portfolio.webp'));
await copyFile('../assets/snapnest-logo.png',path.join(dir,'logo.png'));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:960},deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:false});
 await context.route('**/*',async route=>{const req=route.request(),u=new URL(req.url());if(!['GET','HEAD'].includes(req.method())||req.isNavigationRequest()&&req.frame().parentFrame()===null&&(u.protocol!=='https:'||u.hostname!==host))return route.abort();return route.continue();});
 const page=await context.newPage();const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});if(!res?.ok())throw Error('Homepage HTTP '+res?.status());await page.waitForTimeout(1800);
 async function capture(id,selector){const el=page.locator(selector).first();try{await el.waitFor({state:'visible',timeout:5000});await el.scrollIntoViewIfNeeded();await el.screenshot({path:path.join(dir,id+'.png'),animations:'disabled',timeout:10000});report.assets[id]=id+'.png';}catch(e){report.notes.push(id+': '+String(e.message).slice(0,180));}}
 await capture('hero','.hero-stage');await capture('services','.services-home');await capture('order','#dropoff-section');
 try{await page.evaluate(()=>{const m=document.getElementById('track-modal');if(!m)throw Error('Tracking dialog not present');m.classList.remove('hidden');});await capture('track','.tracking-panel');}catch(e){report.notes.push(String(e.message));}
 await context.close();
}catch(e){report.notes.push(String(e.message));}finally{if(browser)await browser.close();}
for(const id of ['hero','services','order','track'])if(!report.assets[id])report.assets[id]='portfolio.webp';
await writeFile(path.join(dir,'manifest.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
