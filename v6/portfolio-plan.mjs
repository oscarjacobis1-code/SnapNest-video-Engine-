export const fps=30;
export const scenes=[
{id:"hook",seconds:4,tag:"BUSINESS OWNERS",headline:"Look good.\nWork smarter.",voice:"Hey, business owners! Ready to work smarter?",speed:1.09,caption:"Ready to work smarter?"},
{id:"laundry",seconds:6,tag:"01 / SERVICE BUSINESSES",headline:"Orders?\nSorted.",voice:"From online orders to live status updates. Meet The Laundry Loop.",speed:1.06,caption:"Ordering and order tracking."},
{id:"rental",seconds:6,tag:"02 / CAR RENTALS",headline:"Find it.\nEnquire.",voice:"Car rentals? Let customers browse vehicles and send an inquiry.",speed:1.08,caption:"Browse vehicles. Send an inquiry."},
{id:"fashion",seconds:7,tag:"03 / RETAIL",headline:"Your shop.\nOnline.",voice:"And for retail? Showcase your products with a digital storefront. Just like Gail's Fashion.",speed:1.06,caption:"Give your products a digital storefront."},
{id:"close",seconds:7,tag:"BUILT AROUND YOUR BUSINESS",headline:"Your next move?\nSnapNest.",voice:"Different businesses. One digital partner. Talk to SnapNest about your next project!",speed:1.04,caption:"Talk to SnapNest about your next project."}
];
export const totalFrames=scenes.reduce((a,s)=>a+s.seconds*fps,0);
export const projects=[
{id:"laundry",name:"The Laundry Loop",url:"https://thelaundryloop.net/",fallback:"laundry-loop.webp"},
{id:"rental",name:"Judge Sheshe Car Rental",url:"https://judgeshesherentals.netlify.app/",fallback:"judge-sheshe.webp"},
{id:"fashion",name:"Gail's Fashion",url:"https://gailsfashion.netlify.app/",fallback:"gails-fashion.webp"}
];