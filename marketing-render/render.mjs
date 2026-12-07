import {bundle} from '@remotion/bundler';import {selectComposition,renderMedia} from '@remotion/renderer';import {readFile,mkdir,writeFile} from 'node:fs/promises';import path from 'node:path';import {scenes} from './plan.mjs';
await mkdir('out',{recursive:true});const manifest=JSON.parse(await readFile('public/manifest.json','utf8'));
const inputProps={assets:manifest.assets,hasVoice:true};const serveUrl=await bundle({entryPoint:path.resolve('src.jsx'),publicDir:path.resolve('public')});
const composition=await selectComposition({serveUrl,id:'LaundryLoopBenchmark',inputProps});
await renderMedia({composition,serveUrl,codec:'h264',outputLocation:path.resolve('out/laundry-loop-benchmark.mp4'),inputProps,concurrency:2,crf:20});
await writeFile('out/render-report.json',JSON.stringify({capture:manifest,hasVoice:true,scenes,resolution:[1080,1920],fps:30},null,2));console.log('Render finished.');
