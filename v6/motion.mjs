export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const unit=(f,a,b)=>clamp((f-a)/Math.max(1,b-a));
export const ease=(f,a,b)=>1-Math.pow(1-unit(f,a,b),3);
export const smooth=(f,a,b)=>{const p=unit(f,a,b);return p*p*(3-2*p)};
export const roll=(f,a,b,from,to)=>Math.round(from+(to-from)*ease(f,a,b));
export const pop=(f,a,b)=>{const t=unit(f,a,b);return t===0?0:t===1?1:1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2)};
export const press=(f,at)=>1-.075*Math.sin(Math.PI*unit(f,at,at+12));
export const tilt=(f,a,b)=>-13+20*smooth(f,a,b);
export const seeded=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
