import {selectStyle} from './laundry-styles.mjs';

function requireValue(ok,message) {
  if(!ok)throw new Error(message);
}
const text=(value,min,max)=>typeof value==='string'&&value.trim().length>=min&&value.length<=max;
const filename=value=>text(value,1,240)&&/^[\w./ -]+$/.test(value)&&!value.startsWith('/')&&!value.split('/').includes('..');
const asset=(value,pattern)=>filename(value)&&pattern.test(value);
const image=/\.(?:png|jpe?g|webp)$/i, audio=/\.(?:wav|mp3|m4a|ogg)$/i;

export function customProject(project,quality='production',styleOverride) {
  requireValue(project&&text(project.title,1,100),'Provide a project title.');
  const style=styleOverride??project.style;
  requireValue(Object.hasOwn({editorial:true,premium:true},style),'Choose editorial or premium.');
  selectStyle(style);
  requireValue(['preview','production'].includes(quality),'Choose preview or production quality.');
  const profile=quality==='preview'?{width:720,height:1280,fps:24}:{width:1080,height:1920,fps:30};
  const {brand,sources={},scenes}=project;
  requireValue(brand&&text(brand.name,1,44),'Provide a brand name.');
  for(const color of ['paper','ink','deep','light','accent']){
    requireValue(/^#[a-f\d]{6}$/i.test(brand.palette?.[color]),`Palette requires a hex value for ${color}.`);
  }
  requireValue(!brand.logo||asset(brand.logo,image),'Use a relative PNG, JPEG or WebP logo path.');
  requireValue(sources&&typeof sources==='object'&&!Array.isArray(sources),'Sources must be an object keyed by ID.');
  for(const [id,source] of Object.entries(sources)){
    requireValue(source&&text(source.title,1,120),`Provide a title for source ${id}.`);
    const url=URL.parse(source.url);
    requireValue(url&&['http:','https:'].includes(url.protocol)&&!url.username&&!url.password,`Invalid URL for source ${id}.`);
  }
  requireValue(Array.isArray(scenes)&&scenes.length>=1&&scenes.length<=24,'Provide between 1 and 24 scenes.');
  const cuts=scenes.map((scene,i)=>{
    const label=`Scene ${i+1}`;
    requireValue(scene&&text(scene.headline,1,92),`${label}: provide a headline up to 92 characters.`);
    requireValue(text(scene.text??'',0,150)&&text(scene.narration??'',0,500)&&text(scene.imageCredit??'',0,110),`${label}: text, narration or image credit is too long.`);
    requireValue(Number.isFinite(scene.seconds)&&scene.seconds>=2&&scene.seconds<=40&&Number.isInteger(scene.seconds*2),`${label}: duration must be 2–40 seconds in half-second steps.`);
    requireValue(!scene.audio||asset(scene.audio,audio),`${label}: use a relative audio path.`);
    requireValue(['title','clock','photo','phone','data'].includes(scene.visual),`${label}: choose a supported visual.`);
    requireValue(!['photo','phone'].includes(scene.visual)||asset(scene.image,image),`${label}: provide a relative image path.`);
    requireValue(!scene.image||asset(scene.image,image),`${label}: invalid image path.`);
    requireValue(text(scene.display??'',0,18),`${label}: clock label must have at most 18 characters.`);
    requireValue(scene.visual!=='data'||Array.isArray(scene.data)&&scene.data.length>=1&&scene.data.length<=4
      &&scene.data.every(row=>text(row?.label,1,36)&&text(row?.value,1,24)),`${label}: provide 1–4 data rows with short labels and values.`);
    const refs=scene.sources??[];
    requireValue(Array.isArray(refs)&&refs.length<=4&&refs.every(id=>typeof id==='string'&&Object.hasOwn(sources,id)),`${label}: cite up to four declared source IDs.`);
    return {...scene,sources:[...new Set(refs)],frames:scene.seconds*profile.fps};
  });
  requireValue(cuts.reduce((n,s)=>n+s.seconds,0)<=150,'Project is limited to 150 seconds.');
  return {title:project.title,brand,style,profile,sources,scenes:cuts};
}
