import {bundle} from '@remotion/bundler';
import {renderMedia,renderStill,selectComposition} from '@remotion/renderer';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {copyFile,mkdir,mkdtemp,readFile,realpath,rm,writeFile} from 'node:fs/promises';
import {basename,dirname,extname,isAbsolute,join,relative,resolve,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {customProject} from './custom-project.mjs';

const run=promisify(execFile);
const [config,output='out/custom',quality='production',style]=process.argv.slice(2);
if(!config)throw new Error('Usage: node custom-render.mjs project.json [out-dir] [preview|production] [editorial|premium]');
const project=customProject(JSON.parse(await readFile(config,'utf8')),quality,style);
const root=await realpath(dirname(resolve(config)));
const out=resolve(output);
const folder=await mkdtemp(join(tmpdir(),'custom-video-'));
const publicDir=join(folder,'public');
const browserExecutable=process.env.CHROMIUM_PATH||null;
let serveUrl;
try{
  await mkdir(publicDir);
  let assetNumber=0;
  async function stage(path){
    const absolute=await realpath(resolve(root,path)), inside=relative(root,absolute);
    if(isAbsolute(inside)||inside==='..'||inside.startsWith('..'+sep))throw new Error('Asset escapes the project folder: '+path);
    const name='asset-'+(++assetNumber)+extname(path).toLowerCase();
    await copyFile(absolute,join(publicDir,name));
    return name;
  }
  if(project.brand.logo)project.brand.logo=await stage(project.brand.logo);
  const tracks=[];
  for(const [index,scene] of project.scenes.entries()){
    if(scene.image)scene.image=await stage(scene.image);
    if(scene.audio)scene.audio=await stage(scene.audio);
    if(!project.scenes.some(s=>s.audio||s.narration))continue;
    let input=['-f','lavfi','-i','anullsrc=r=48000:cl=mono'];
    if(scene.narration&&!scene.audio){
      await writeFile(join(folder,'spoken.txt'),scene.narration);
      await run('ffmpeg',['-v','error','-y','-f','lavfi','-i','flite=textfile=spoken.txt:voice=slt','speech.wav'],{cwd:folder});
      input=['-i','speech.wav'];
    }
    if(scene.audio)input=['-i',join(publicDir,scene.audio)];
    if(input[0]==='-i'){
      const {stdout}=await run('ffprobe',['-v','error','-select_streams','a:0','-show_entries','format=duration','-of','csv=p=0',input[1]],{cwd:folder});
      const seconds=Number(stdout.trim());
      if(!seconds||seconds>scene.seconds+.005)throw new Error(`Scene ${index+1} narration exceeds its duration or has no audio. Shorten it or allow more time.`);
    }
    const track=`track-${index}.wav`;
    await run('ffmpeg',['-v','error','-y',...input,'-af','apad','-t',String(scene.seconds),'-ar','48000','-ac','1',track],{cwd:folder});
    tracks.push(`file '${track}'`);
  }
  if(tracks.length){
    await writeFile(join(folder,'tracks.txt'),tracks.join('\n')+'\n');
    project.audio='narration.wav';
    await run('ffmpeg',['-v','error','-f','concat','-safe','1','-i','tracks.txt','-c','copy',join(publicDir,project.audio)],{cwd:folder});
  }
  const inputProps={project};
  serveUrl=await bundle({entryPoint:fileURLToPath(new URL('./custom-film.jsx',import.meta.url)),publicDir});
  const composition=await selectComposition({serveUrl,id:'CustomVideo',inputProps,browserExecutable});
  const target={serveUrl,composition,inputProps,browserExecutable};
  await mkdir(out,{recursive:true});
  const video=join(out,'video.mp4');
  await renderMedia({...target,outputLocation:video,codec:'h264',crf:20,concurrency:2});
  let start=0;
  const frames=[];
  for(const [i,scene] of project.scenes.entries()){
    const name='review-'+String(i+1).padStart(2,'0')+'.jpg';
    await renderStill({...target,output:join(out,name),imageFormat:'jpeg',frame:start+Math.floor(scene.frames*.6)});
    frames.push(name);
    start+=scene.frames;
  }
  const {stdout}=await run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',video]);
  const probe=JSON.parse(stdout);
  const stream=probe.streams.find(item=>item.codec_type==='video');
  const {width,height,fps}=project.profile;
  if(stream?.codec_name!=='h264'||stream.width!==width||stream.height!==height||stream.r_frame_rate!==fps+'/1'
    ||Number(stream.nb_frames)!==start||Boolean(project.audio)!==probe.streams.some(item=>item.codec_type==='audio')){
    throw new Error('Rendered MP4 does not match the configured profile, duration or audio.');
  }
  await writeFile(join(out,'ffprobe.json'),stdout);
  await writeFile(join(out,'sources.json'),JSON.stringify({title:project.title,sources:project.sources,
    scenes:project.scenes.map(({headline,sources,imageCredit})=>({headline,sources,imageCredit}))},null,2));
  await writeFile(join(out,'script.txt'),project.scenes.map(s=>s.narration??'').join('\n\n'));
  await writeFile(join(out,'preview.html'),`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Video review</title><style>body{background:#101825;color:white;font:16px system-ui;margin:2rem}video,img{max-width:100%;height:auto}video{max-height:75vh}ul{display:flex;flex-wrap:wrap;gap:1rem;list-style:none;padding:0}li{width:180px}</style><h1>Video review</h1><video controls playsinline src="${basename(video)}"></video><h2>Scene frames</h2><ul>${frames.map((name,i)=>`<li><a href="${name}"><img src="${name}" alt="Scene ${i+1}"></a></li>`).join('')}</ul>`);
  console.log(video);
} finally {
  await rm(folder,{recursive:true,force:true});
  if(serveUrl)await rm(serveUrl,{recursive:true,force:true});
}
