const data={
en:{label:'SNAPNEST / PROJECT 01',demo:'ILLUSTRATIVE INTERFACE',actual:'PUBLIC WEBSITE · ORIGINAL INTERFACE',steps:['Estimate','Order','Track'],services:['Wash & fold','Service options','Review estimate'],order:['Service selected','Order submitted','Order received'],track:['Received','In progress','Ready'],team:['New order','In progress','Ready for collection'],site:'thelaundryloop.net',cta:'Built by SnapNest',subtitle:'Websites. Custom software. Automation.',scenes:[
['hook',4,'Laundry.\nSimplified.','What if laundry could be as simple as a few taps?','A better customer experience.'],
['website',5,'Meet The\nLaundry Loop.','Here is The Laundry Loop, a digital experience built by Snap Nest.','Real project. Real website.'],
['estimate',5,'Know before\nyou order.','Customers can explore services and get an estimate before placing an order.','Choose a service. Review the estimate.'],
['order',5,'Order.\nWithout the hassle.','From service selection to an order, give customers a clear next step.','Illustration of the customer journey.'],
['track',6,'Stay in\nthe loop.','Track order progress, while the team manages the workflow behind the scenes.','One connected customer journey.'],
['close',5,'Technology\nthat fits.','Your business, your vision. Build your next project with Snap Nest.','snapnestsolutions.com']
]},
es:{label:'SNAPNEST / PROYECTO 01',demo:'INTERFAZ ILUSTRATIVA',actual:'SITIO PÚBLICO · INTERFAZ ORIGINAL',steps:['Cotiza','Ordena','Sigue'],services:['Lavado y doblado','Opciones de servicio','Revisar cotización'],order:['Servicio elegido','Pedido enviado','Pedido recibido'],track:['Recibido','En proceso','Listo'],team:['Nuevo pedido','En proceso','Listo para retirar'],site:'thelaundryloop.net',cta:'Creado por SnapNest',subtitle:'Sitios web. Software a medida. Automatización.',scenes:[
['hook',4,'Lavandería.\nMás fácil.','¿Y si lavar tu ropa fuera tan fácil como unos toques?','Una mejor experiencia para tus clientes.'],
['website',5,'Conoce The\nLaundry Loop.','The Laundry Loop, una experiencia digital creada por Snap Nest.','Proyecto real. Sitio web real.'],
['estimate',5,'Cotiza antes\nde ordenar.','Explora los servicios y consulta un estimado antes de hacer tu pedido.','Elige un servicio. Consulta el estimado.'],
['order',5,'Haz tu pedido.\nSin complicarte.','Desde elegir el servicio hasta ordenar, cada paso queda claro.','Ilustración del proceso del cliente.'],
['track',6,'Sigue tu\npedido.','Consulta el estado del pedido mientras el equipo organiza el trabajo.','Una experiencia conectada.'],
['close',5,'Tecnología\na tu medida.','Tu negocio, tu visión. Crea tu próximo proyecto con Snap Nest.','snapnestsolutions.com']
]}};
export function laundryPlan(lang='en'){const d=data[lang];if(!d)throw Error('Unknown locale');return {...d,lang,scenes:d.scenes.map(([id,seconds,headline,voice,caption])=>({id,seconds,frames:seconds*30,headline,voice,caption,speed:1.07}))};}
