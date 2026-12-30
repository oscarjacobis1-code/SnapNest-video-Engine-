(function(root){"use strict";
const projects=[
  {
    "id": "laundry",
    "name": "The Laundry Loop",
    "asset": "../images/projects/laundry-loop.webp",
    "headline": "From order to pickup, connected.",
    "features": [
      "Online ordering and clear service options",
      "Counter sales and order management",
      "Customer order tracking"
    ],
    "accent": "#53c9f4"
  },
  {
    "id": "glamour",
    "name": "The Glamour Lounge",
    "asset": "../images/projects/glamour-lounge.webp",
    "headline": "Make the first impression count.",
    "features": [
      "Premium visual presentation",
      "Service discovery",
      "A direct path to customer inquiries"
    ],
    "accent": "#d3b17a"
  },
  {
    "id": "gails",
    "name": "Gail's Fashion",
    "asset": "../images/projects/gails-fashion.webp",
    "headline": "A storefront that works beyond the shop.",
    "features": [
      "Bilingual storefront concept",
      "Product browsing and size selection",
      "Interactive shopping bag"
    ],
    "accent": "#c8aa83"
  },
  {
    "id": "ismelis",
    "name": "Ismelis Styles",
    "asset": "../images/projects/ismelis-styles.webp",
    "headline": "Turn interest into appointments.",
    "features": [
      "Bilingual customer experience",
      "Services and portfolio gallery",
      "Appointment booking links"
    ],
    "accent": "#d89a6d"
  },
  {
    "id": "rental",
    "name": "Judge Sheshe Car Rental",
    "asset": "../images/projects/judge-sheshe.webp",
    "headline": "Make booking a vehicle simpler.",
    "features": [
      "Fleet browsing",
      "Clear rental rates",
      "Vehicle-specific inquiries"
    ],
    "accent": "#6acbb3"
  },
  {
    "id": "troys",
    "name": "Troy's Brewery",
    "asset": null,
    "headline": "From coffee to counter, connected.",
    "features": [
      "Customer menu and ordering",
      "Staff point of sale",
      "Inventory and management workflows"
    ],
    "accent": "#d5a477"
  },
  {
    "id": "custom",
    "name": "Your business",
    "asset": null,
    "headline": "Smart software built around your business.",
    "features": [
      "Customer-facing website",
      "Connected operational tools",
      "Business reporting"
    ],
    "accent": "#52c9ee"
  }
];
projects.push({id:"flagship",name:"SnapNest Digital Solutions",asset:null,portfolio:["../images/projects/laundry-loop.webp","../images/projects/judge-sheshe.webp","../images/projects/gails-fashion.webp"],headline:"It’s 3 AM. Is your business asleep too?",features:["Online ordering","Vehicle enquiries","Digital storefronts"],accent:"#F58232"});
const sites={laundry:"https://thelaundryloop.net/",gails:"https://gailsfashion.netlify.app/",ismelis:"https://ismelstyles.netlify.app/",rental:"https://judgeshesherentals.netlify.app/",glamour:"https://marvelous-semolina-bcf4c4.netlify.app/"};
const formats={vertical:[1080,1920],square:[1080,1080],wide:[1920,1080]};
function build(opts){const project=projects.find(p=>p.id===opts.project);if(!project||!Object.hasOwn(formats,opts.format)||![15,30,35,45,60].includes(opts.duration)||!["showcase","ad","demo","pitch"].includes(opts.kind))throw Error("Choose a supported campaign, format and duration.");if(project.id==="flagship")return flagship(opts,project);const name=String(opts.name||project.name).trim().slice(0,75)||project.name,headline=String(opts.headline||project.headline).trim().slice(0,105)||project.headline,cta=String(opts.cta||"WhatsApp +592 670-4893").trim().slice(0,100),accent=/^#[0-9a-f]{6}$/i.test(opts.accent)?opts.accent:project.accent;const kinds={showcase:["PROJECT SHOWCASE","See what connected software can do."],ad:["SMART SOFTWARE • GUYANA","Simplify the way your business works."],demo:["PRODUCT WALKTHROUGH","Explore the customer and business workflows."],pitch:["A CONCEPT FOR YOUR BUSINESS","Imagine a system built around your team."]};const k=kinds[opts.kind],features=opts.kind==="pitch"?["A customer experience tailored to your brand","Connected ordering, booking or business workflows","A proposed management workspace"]:project.features;const scenes=[{type:"hook",label:k[0],title:headline,body:name,asset:0},{type:"feature",label:"01 / CUSTOMER EXPERIENCE",title:features[0],body:k[1],asset:0},{type:"feature",label:"02 / OPERATIONS",title:features[1],body:"Designed around real business needs.",asset:1},{type:"feature",label:"03 / CONNECTED WORKFLOWS",title:features[2],body:"A clearer way to manage the day.",asset:2},{type:"cta",label:"SNAPNEST DIGITAL SOLUTIONS",title:"Let's build something that works.",body:cta,asset:0}];const narrations={laundry:["Laundry day can be simpler.","Choose a service and place an order online.","Staff manage orders and counter sales in one workspace.","Customers can follow their order with a tracking code."],troys:["Make the coffee experience effortless.","Browse the menu and place an order.","Staff manage counter sales and order preparation.","Owners can monitor inventory and daily activity."],rental:["Make the next journey easier.","Browse available vehicle options.","Compare sample rental rates.","Send an inquiry about a specific vehicle."]};const lines=opts.kind==="pitch"?["Imagine a digital experience built around "+name+".","Show customers your services.","Connect your daily operations.","Bring your business workflows together."]:narrations[project.id]||[headline,...features.map(f=>f+".")];scenes.forEach((s,i)=>{s.narration=i===4?"Talk to SnapNest about your next project.":lines[i];s.layout=["hook","device","layers","assemble","close"][i];});const weights=[.19,.22,.22,.22,.15];let cursor=0;scenes.forEach((s,i)=>{s.start=cursor;s.duration=opts.duration*weights[i];cursor+=s.duration;s.end=i===scenes.length-1?opts.duration:cursor;});return {name,headline,cta,accent,style:["kinetic","cinematic","editorial"].includes(opts.style)?opts.style:"kinetic",motif:opts.motif==="auto"||!opts.motif?(project.id==="rental"?"car":project.id==="laundry"||project.id==="troys"?"parcel":"spark"):opts.motif,kind:opts.kind,duration:opts.duration,width:formats[opts.format][0],height:formats[opts.format][1],scenes};}
function flagship(opts,project){
 const name=String(opts.name||project.name).trim().slice(0,75)||project.name, headline=String(opts.headline||project.headline).trim().slice(0,105)||project.headline, cta=String(opts.cta||"WhatsApp +592 670-4893").trim().slice(0,100);
 const scenes=[
 {type:"hook",label:"3:00 AM",title:headline,body:"Your business shouldn’t stop when you do.",narration:"It's three in the morning. You're asleep. But is your business asleep too?",layout:"hook",asset:0,palette:"night"},
 {type:"feature",label:"THE LAUNDRY LOOP",title:"Let customers order on their time.",body:"Choose a service. Order online. Track progress.",narration:"Imagine customers finding you and placing orders without waiting for a reply.",layout:"device",asset:0,palette:"teal"},
 {type:"feature",label:"JUDGE SHESHE CAR RENTAL",title:"From searching to sending an enquiry.",body:"Browse vehicles and enquire online.",narration:"They can browse vehicles and send an enquiry, even after business hours.",layout:"layers",asset:1,palette:"cream"},
 {type:"feature",label:"GAIL’S FASHION · STOREFRONT CONCEPT",title:"Your storefront, beyond opening hours.",body:"Discover products and explore a simulated shopping bag.",narration:"Or explore an online storefront. More time for you, more opportunities for your business.",layout:"assemble",asset:2,palette:"coral"},
 {type:"cta",label:"SNAPNEST DIGITAL SOLUTIONS",title:"When you rest, will your business rest too?",body:cta,narration:"So, when you go to sleep, will your business be sleeping too? SnapNest. Build today. Grow tomorrow.",layout:"close",asset:0,palette:"sunrise"}
 ];
 const weights=[.18,.20,.20,.20,.22];let cursor=0;scenes.forEach((s,i)=>{s.start=cursor;s.duration=opts.duration*weights[i];cursor+=s.duration;s.end=i===4?opts.duration:cursor;});
 return {project:"flagship",template:"night-to-morning",name,headline,cta,accent:/^#[0-9a-f]{6}$/i.test(opts.accent)?opts.accent:project.accent,style:["kinetic","cinematic","editorial"].includes(opts.style)?opts.style:"kinetic",motif:"none",kind:opts.kind,duration:opts.duration,width:formats[opts.format][0],height:formats[opts.format][1],scenes};
}
function sceneAt(plan,t){const clamped=Math.min(Math.max(0,t),plan.duration);const s=plan.scenes.find(s=>clamped<s.end)||plan.scenes.at(-1);return {scene:s,local:Math.min(1,Math.max(0,(clamped-s.start)/s.duration))};}
function script(plan){return [plan.name+" — "+plan.kind,"Duration: "+plan.duration+" seconds | "+plan.width+" x "+plan.height,"",...plan.scenes.map(s=>s.start.toFixed(1)+"–"+s.end.toFixed(1)+"s | "+s.label+"\n"+s.title+"\n"+s.body+"\nNarration: "+s.narration),"","Suggested social caption: "+plan.headline+" Explore tailored digital solutions with SnapNest. "+plan.cta,"Illustrative campaign. Verify all claims, media permissions and personal information before publishing."].join("\n\n");}

const audiences={"corporate":{"name":"Corporate & established businesses","headline":"Your systems should work together.","style":"editorial","accent":"#277969","duration":45,"scenes":[["OPERATIONS","Your systems should work together.","Less fragmentation. More visibility.","When your team uses different systems for orders, customer enquiries and sales, it becomes harder to keep track of the business.",0,"night"],["THE LAUNDRY LOOP","Connect orders and operations.","Customer ordering and staff workflows.","Take The Laundry Loop. Customers can order online, and staff manage orders and counter sales through a dedicated system.",0,"teal"],["CUSTOMER EXPERIENCE","Make the next step simpler.","Vehicle browsing and enquiries.","A rental business can make its fleet easier to explore, with enquiries connected to the customer experience.",1,"cream"],["DIGITAL STOREFRONTS","Design around your processes.","Storefront concept · product discovery.","From customer-facing storefronts to internal tools, we build around the processes your team actually uses.",2,"teal"],["SNAPNEST","Technology built around your business.","WhatsApp +592 670-4893","No one size fits all. Technology for your business, the way your business works. Talk to SnapNest.",0,"night"]]},"young":{"name":"Young, business-savvy founders","headline":"It's 3 AM. They're ready to buy.","style":"cinematic","accent":"#FF8745","duration":45,"scenes":[["3:00 AM","It's 3 AM. They're ready to buy.","Your business is closed.","It's three a.m. People are messaging you. They want to buy. But your business is closed. So what do they do?",0,"night"],["THE LAUNDRY LOOP","Let customers order on their time.","Choose a service. Order online.","They go to someone who's open. That's where SnapNest comes in. Take The Laundry Loop, with online ordering and staff order management.",0,"teal"],["CUSTOMER EXPERIENCE","Be ready when they find you.","Browse vehicles and enquire online.","Customers can discover your services and send enquiries, even when you're not available to answer.",1,"cream"],["STOREFRONT CONCEPT","Make shopping easier.","Product browsing and simulated shopping bag.","Or build a storefront where customers can explore products. Connect the experience to the way your business operates.",2,"coral"],["SNAPNEST","Not cookie-cutter. Built around you.","WhatsApp +592 670-4893","Not cookie cutter. Not one size fits all. Technology for your business, the way your business works. SnapNest.",0,"sunrise"]]},"retail":{"name":"Retail & e-commerce","headline":"Your next customer is already browsing.","style":"kinetic","accent":"#E66D32","duration":45,"scenes":[["RETAIL","Your next customer is already browsing.","Make it easier to discover your products.","A customer sees something they like. Can they browse your products and find what they need without waiting for a message?",2,"night"],["STOREFRONT CONCEPT","A shop beyond your shopfront.","Product browsing and simulated shopping bag.","Gail's Fashion is an example of a storefront concept with product browsing and an interactive shopping bag.",2,"coral"],["THE LAUNDRY LOOP","Connect sales and operations.","Online orders and staff order management.","The Laundry Loop shows how online orders and staff workflows can be connected. We can tailor similar tools to retail.",0,"teal"],["CUSTOMER EXPERIENCE","Make enquiries simpler.","Product discovery and customer enquiries.","From inventory and point of sale to customer enquiries, choose the tools that fit how you sell.",1,"cream"],["SNAPNEST","Your shop. Your way.","WhatsApp +592 670-4893","Your business isn't a template. Your software shouldn't be either. Let's build it with SnapNest.",0,"sunrise"]]},"service":{"name":"Service businesses","headline":"You can't answer every call.","style":"cinematic","accent":"#277969","duration":45,"scenes":[["SERVICE BUSINESSES","You can't answer every call.","Let customers take the next step.","When you're busy serving a customer, someone else may be trying to book, ask a question, or place an order.",0,"night"],["THE LAUNDRY LOOP","Make ordering simpler.","Online services and order management.","The Laundry Loop lets customers explore services and order online, with staff tools to manage orders.",0,"teal"],["JUDGE SHESHE CAR RENTAL","Make enquiries easier.","Vehicle browsing and enquiries.","Customers can explore rental options and enquire about a vehicle before your team follows up.",1,"cream"],["DIGITAL WORKFLOWS","Build around your service.","Tailored tools for your team.","Whether it's booking, customer records or order tracking, we can design the workflow around your service.",2,"teal"],["SNAPNEST","Your service. Your way.","WhatsApp +592 670-4893","Technology should fit the way you work. Not the other way around. Talk to SnapNest.",0,"sunrise"]]}};
function applyAudience(plan,opts){const a=audiences[opts.audience];if(!a)return plan;plan.audience=opts.audience;plan.name=a.name;plan.headline=opts.headline||a.headline;plan.motif="none";plan.scenes.forEach((s,i)=>{const [label,title,body,narration,asset,palette]=a.scenes[i];Object.assign(s,{label,title:i===0?plan.headline:title,body:i===4?plan.cta:body,narration,asset,palette});});return plan;}
const originalBuild=build;const api={projects,formats,sites,audiences,build:opts=>applyAudience(originalBuild(opts),opts.project==='flagship'?opts:{}),sceneAt,script};if(typeof module!=="undefined")module.exports=api;else root.SNAP_MARKETING=api;})(globalThis);