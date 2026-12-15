import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Gradient} from './laundry-editorial.jsx';
import {Device} from './laundry-premium.jsx';
import {ClockFace} from './clock-face.jsx';
import {ease,smooth} from './motion.mjs';

function Scene({scene,brand,style,sources}) {
  const {width,height,fps}=useVideoConfig();
  const scale=width/1080;
  const frame=useCurrentFrame()*30/fps;
  const premium=style==='premium', palette=brand.palette;
  const background=premium?palette.deep:palette.paper;
  const ink=premium?palette.light:palette.ink;
  const media=scene.image&&<Img src={staticFile(scene.image)} style={{width:'100%',height:'100%',
    objectFit:scene.visual==='phone'?'contain':'cover',transform:`scale(${1+.045*smooth(frame,0,scene.frames*30/fps)})`}}/>;
  return <AbsoluteFill style={{background,color:ink,fontFamily:'DejaVu Sans, Arial, sans-serif',overflow:'hidden'}}>
    <div style={{position:'absolute',width:1080,height:height/scale,transform:`scale(${scale})`,transformOrigin:'top left'}}>
      {!premium&&<Gradient f={frame} background={background} band={`linear-gradient(175deg,transparent,${palette.accent}36,transparent)`}/>}
      <div style={{position:'absolute',inset:'74px 72px auto',display:'flex',alignItems:'center',gap:24,
        borderBottom:`2px solid ${palette.accent}`,paddingBottom:24,fontSize:25,fontWeight:750,letterSpacing:2}}>
        {brand.logo&&<Img src={staticFile(brand.logo)} style={{width:58,height:58,objectFit:'contain'}}/>}{brand.name}
      </div>
      <div style={{position:'absolute',inset:'195px 72px auto',transform:`translateY(${(1-ease(frame,0,20))*32}px)`,opacity:ease(frame,0,17)}}>
        <div style={{fontSize:scene.headline.length>58?69:88,fontWeight:850,letterSpacing:-2,lineHeight:1.04,textWrap:'balance'}}>{scene.headline}</div>
        {scene.text&&<div style={{marginTop:20,fontSize:34,lineHeight:1.25}}>{scene.text}</div>}
      </div>
      <div style={{position:'absolute',top:590,left:72,width:936,height:890,display:'grid',placeItems:'center',
        opacity:.2+.8*ease(frame,3,23)}}>
        {scene.visual==='clock'&&<ClockFace f={frame} accent={palette.accent} label={scene.display}/>}
        {scene.visual==='photo'&&<div style={{width:'100%',height:750,borderRadius:40,overflow:'hidden',boxShadow:'0 35px 88px #0005'}}>{media}</div>}
        {scene.visual==='phone'&&<div style={{position:'absolute',left:243,top:0,width:620,height:1090,transformOrigin:'top left',transform:'scale(.74)'}}>
          <Device x={0} y={0} f={frame} dark={premium}>{media}</Device>
        </div>}
        {scene.visual==='data'&&<div style={{width:'100%',display:'grid',gap:20}}>
          {scene.data.map(({label,value},i)=><div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:28,
            borderTop:`3px solid ${palette.accent}`,padding:'28px 20px',opacity:ease(frame,i*10,i*10+17)}}>
            <span style={{fontSize:34}}>{label}</span><strong style={{fontSize:52,textAlign:'right'}}>{value}</strong>
          </div>)}
        </div>}
      </div>
      <div style={{position:'absolute',inset:'1530px 72px auto',fontSize:24,lineHeight:1.34,overflowWrap:'anywhere'}}>
        {scene.imageCredit&&<div>{scene.imageCredit}</div>}
        {scene.sources.map(id=><div key={id}>{sources[id].title} · {new URL(sources[id].url).hostname}</div>)}
      </div>
    </div>
  </AbsoluteFill>;
}

function Film({project}) {
  let from=0;
  return <AbsoluteFill>
    {project.scenes.map((scene,index)=>{
      const start=from;
      from+=scene.frames;
      return <Sequence key={index} from={start} durationInFrames={scene.frames}>
        <Scene scene={scene} brand={project.brand} style={project.style} sources={project.sources}/>
      </Sequence>;
    })}
    {project.audio&&<Audio src={staticFile(project.audio)}/>}
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="CustomVideo" component={Film} width={1080} height={1920} fps={30} durationInFrames={1}
  calculateMetadata={({props})=>({...props.project.profile,durationInFrames:props.project.scenes.reduce((n,s)=>n+s.frames,0)})}/>);
