export const styles={
 editorial:{title:'Bright editorial',composition:'LaundryEditorial',implemented:true},
 premium:{title:'Premium product film',composition:'LaundryPremium',implemented:true},
 cinematic:{title:'Cinematic technology',implemented:false},
 kinetic:{title:'Kinetic typography',implemented:false},
 ux:{title:'Interactive UX',implemented:false},
 lifestyle:{title:'Lifestyle commercial',implemented:false,requires:'Authorized footage'}
};
export function selectStyle(name='editorial'){const s=styles[name];if(!s?.implemented)throw new Error('Style is not yet available: '+name);return s}
