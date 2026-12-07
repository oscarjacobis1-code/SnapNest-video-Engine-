export const fps=30;
export const scenes=[
{id:'hook',seconds:5,voice:"Your competitors are making money, while you're still answering WhatsApp messages!",speed:1.07,caption:"Still answering messages while competitors are selling?",headline:"Your competitors\nare making money."},
{id:'intro',seconds:3,voice:"Let's change that. Meet Snap Nest.",speed:1.0,caption:"Let's change that.",headline:"Let's change that."},
{id:'laundry',seconds:9,voice:"Imagine customers finding you, ordering online, and tracking their laundry, without calling you every five minutes. That's working smarter!",speed:1.06,caption:"Let customers order and track, without the extra calls.",query:"Best laundromat near me",headline:"Less time answering.\nMore time working."},
{id:'rental',seconds:9,voice:"What if customers could rent a car, day or night, book it, and pay online? Even while you're asleep!",speed:1.04,caption:"Imagine booking and paying online, day or night.",query:"Affordable, clean rental vehicles",headline:"Open for business.\nEven after hours."},
{id:'fashion',seconds:8,voice:"Give shoppers a reason to choose you. Let them discover products, browse your collection, and shop when it suits them.",speed:1.06,caption:"Make it easier to discover, browse and shop.",query:"Best fashion boutiques in Guyana",headline:"Turn browsing\ninto buying."},
{id:'benefits',seconds:6,voice:"More time. More opportunities to sell. More reasons for customers to come back. That's the goal!",speed:1.05,caption:"Save time. Grow sales. Build loyalty.",headline:"More time.\nMore sales.\nMore loyal customers."},
{id:'close',seconds:5,voice:"Don't just go digital. Get ahead! Talk to Snap Nest about your next move.",speed:1.06,caption:"Talk to SnapNest about your next move.",query:"SnapNest Digital Solutions",headline:"Don't just go digital.\nGet ahead."}
];
export const totalFrames=scenes.reduce((n,s)=>n+s.seconds*fps,0);
export const duration=totalFrames/fps;
export const events=scenes.flatMap((s,i)=>{const start=scenes.slice(0,i).reduce((n,x)=>n+x.seconds,0);if(s.query)return [{time:start+.18,type:'typing',length:s.query.length},{time:start+1.68,type:'click'},{time:start+(s.id==='close'?2.45:5.8),type:'confirm'}];if(s.id==='intro')return [{time:start+1.12,type:'click'}];if(s.id==='hook')return [0.28,.64,1.0].map(time=>({time,type:'notification'}));return [{time:start+.2,type:'confirm'}];});
