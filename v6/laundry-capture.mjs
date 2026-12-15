import {chromium} from 'playwright';import {mkdir,copyFile,writeFile} from 'node:fs/promises';import {selectStyle} from './laundry-styles.mjs';
import {laundryPlan} from './laundry-plan.mjs';
const style=process.env.STYLE_CUT||'editorial',selected=selectStyle(style);
const lang=process.env.LANG_CUT||'en',url='https://thelaundryloop.net/',host=new URL(url).hostname;
await mkdir('public',{recursive:true});await copyFile('../assets/snapnest-logo.png','public/logo.png');await copyFile('../assets/laundry-loop.webp','public/laundry-fallback.webp');
const manifest={url,hero:'laundry-fallback.webp',mobile:'laundry-fallback.webp',heroLive:false,mobileLive:false,notes:[]};const browser=await chromium.launch({headless:true});
for(const [name,viewport] of [['hero',{width:1440,height:900}],['mobile',{width:430,height:900}]]){
 const ctx=await browser.newContext({viewport,deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:false});
 try{await ctx.route('**/*',async route=>{const r=route.request();if(!['GET','HEAD'].includes(r.method())||(r.isNavigationRequest()&&new URL(r.url()).hostname!==host))return route.abort();return route.continue()});
 const page=await ctx.newPage();const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000});if(!res?.ok()||new URL(page.url()).hostname!==host)throw Error('Invalid public page '+res?.status());await page.waitForTimeout(1600);await page.screenshot({path:'public/laundry-'+name+'.png',animations:'disabled'});manifest[name]='laundry-'+name+'.png';manifest[name+'Live']=true;
 }catch(e){manifest.notes.push(name+': '+String(e.message).slice(0,180))}finally{await ctx.close()}
}
await browser.close();const p=laundryPlan(lang);await writeFile('public/plan.json',JSON.stringify(p.scenes));await writeFile('public/v7-config.json',JSON.stringify({...p,campaign:'laundry-'+(style==='editorial'?'':style+'-')+lang,compositionId:selected.composition,style,assets:manifest}));await writeFile('public/manifest.json',JSON.stringify(manifest,null,2));console.log(JSON.stringify(manifest));
