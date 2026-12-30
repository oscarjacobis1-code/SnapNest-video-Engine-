import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const require=createRequire(import.meta.url),M=require('./storyboard.cjs');
const draft=process.env.CAMPAIGN_JSON?JSON.parse(process.env.CAMPAIGN_JSON):null;
const settings=draft?.settings||{project:'flagship',kind:'ad',format:'vertical',duration:'45',audience:process.env.AUDIENCE||'corporate'};
if(settings.project!=='flagship'||settings.format!=='vertical')throw Error('Professional V6 supports the flagship vertical template; other campaigns use browser export.');
const profile=M.audiences[settings.audience];
const plan=M.build({...settings,style:settings.style||profile?.style,accent:settings.accent||profile?.accent,duration:Number(settings.duration)});
if(draft){if(![5,6].includes(draft.version)||!Array.isArray(draft.scenes)||draft.scenes.length!==5)throw Error('Invalid V5/V6 campaign JSON.');
draft.scenes.forEach((s,i)=>{if(!s||!['title','body','narration'].every(k=>typeof s[k]==='string')||!Number.isInteger(s.asset)||s.asset<0||s.asset>2)throw Error('Professional render accepts built-in visual slots only.');for(const k of ['title','body','narration'])plan.scenes[i][k]=s[k].slice(0,k==='title'?105:k==='body'?180:240);plan.scenes[i].asset=s.asset;if(['night','teal','cream','coral','sunrise'].includes(s.palette))plan.scenes[i].palette=s.palette;});}
const ids=['laundry','rental','fashion'],speeds=[.99,1.05,1.05,1.04,.99];
const scenes=plan.scenes.map((s,i)=>({id:['hook','laundry','rental','fashion','close'][i],seconds:(Math.round(s.end*30)-Math.round(s.start*30))/30,frames:Math.round(s.end*30)-Math.round(s.start*30),tag:s.label,headline:s.title,caption:s.body,voice:s.narration,speed:speeds[i],palette:s.palette,visual:ids[s.asset]}));
if(scenes.reduce((a,s)=>a+s.frames,0)!==plan.duration*30)throw Error('Invalid frame timing.');
writeFileSync('public/plan.json',JSON.stringify(scenes));
writeFileSync('public/flagship-config.json',JSON.stringify({scenes,duration:plan.duration,audience:plan.audience||null,typeface:['warm','modern','classic'].includes(settings.typeface)?settings.typeface:(profile?'modern':'warm'),style:plan.style,assets:JSON.parse(readFileSync('public/manifest.json','utf8')).assets}));
console.log('Prepared',plan.duration,'seconds from shared Studio V6 preset.');
