export const fps=30;
export const scenes=[
 {id:"hook",seconds:5,tag:"BUSINESS OWNERS, THIS IS FOR YOU.",headline:"Nice website.\nBut does it work?",voice:"Your website looks good. But does it work for your business?",caption:"Nice website. But does it work?",asset:"hero"},
 {id:"services",seconds:6,tag:"01 / REAL PROJECT: LAUNDRY LOOP",headline:"More than\njust a website.",voice:"Here's what SnapNest built for The Laundry Loop. A connected digital experience.",caption:"Meet The Laundry Loop, built by SnapNest.",asset:"services"},
 {id:"order",seconds:6,tag:"02 / CONNECTED ORDERING",headline:"From browsing\nto ordering.",voice:"Customers explore services and place orders, all in one place.",caption:"Make it easier for customers to order.",asset:"order"},
 {id:"tracking",seconds:7,tag:"03 / CUSTOMER EXPERIENCE",headline:"Keep customers\nin the loop.",voice:"With order tracking, customers can follow progress without repeatedly asking for updates.",caption:"Give customers a clearer view of their orders.",asset:"track"},
 {id:"close",seconds:6,tag:"YOUR BUSINESS. YOUR NEXT MOVE.",headline:"Let's build\nsomething better.",voice:"Ready to upgrade your business? Talk to SnapNest about your next project.",caption:"Talk to SnapNest about your next project.",asset:"hero"}
];
export const totalFrames=scenes.reduce((a,s)=>a+s.seconds*fps,0);
export const voiceOptions={female:"af_heart",male:"am_michael",caribbean:"uploaded"};
