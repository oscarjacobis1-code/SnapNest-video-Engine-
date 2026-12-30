export const campaigns={
clock:[
{id:'hook',seconds:4,voice:"How much time does your business lose answering messages?",headline:"Where does your time go?",caption:"How much time goes into answering messages?"},
{id:'interrupt',seconds:5,voice:"Orders, bookings, and repeated questions take you away from the real work.",headline:"The interruptions add up.",caption:"Orders, bookings and repeated questions."},
{id:'connect',seconds:6,voice:"Snap Nest brings customer requests and daily workflows into one place.",headline:"Bring the work together.",caption:"One place for your daily workflows."},
{id:'close',seconds:5,voice:"Make more time for your business. Talk to Snap Nest.",headline:"Take your time back.",caption:"Make more time for your business."}],
phone:[
{id:'hook',seconds:5,voice:"Customers are messaging. Orders are coming in. Can you keep up?",headline:"Your phone never stops.",caption:"Customers are messaging. Orders are coming in."},
{id:'organize',seconds:5,voice:"Give every order a place, and every request a clear next step.",headline:"From messages to orders.",caption:"Give every request a clear next step."},
{id:'track',seconds:6,voice:"Let your team manage the workflow, while customers stay updated.",headline:"Keep everyone in the loop.",caption:"Manage workflows and keep customers updated."},
{id:'proof',seconds:4,voice:"We built online ordering for The Laundry Loop.",headline:"Real work. Real solutions.",caption:"Online ordering built by SnapNest."},
{id:'close',seconds:5,voice:"Your business. Your way. Build with Snap Nest.",headline:"Make your next move.",caption:"Build with SnapNest."}]
};
export const fps=30;
export function plan(name){if(!campaigns[name])throw Error('Unknown campaign');return campaigns[name].map(s=>({...s,frames:s.seconds*fps,speed:1.04}));}
