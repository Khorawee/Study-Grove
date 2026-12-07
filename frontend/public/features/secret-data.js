export const secretRooms=[
 {id:'rare-books',name:'The Rare Books Room',xp:100,collectible:'Gilded bookmark',color:'#6d5044',
   description:'A quiet room filled with leather-bound volumes and reading lamps.'},
 {id:'observatory',name:'The Observatory Annex',xp:200,collectible:'Star chart',color:'#404762',
   description:'An old telescope overlooks the night sky.'},
 {id:'research',name:'The Research Chamber',xp:300,collectible:'Brass specimen lens',color:'#4b5c61',
   description:'A workbench, specimen drawers and research instruments.'},
 {id:'botanical',name:'The Botanical Archive',xp:400,collectible:'Pressed fern',color:'#53744c',
   description:'A glass room filled with potted study specimens.'},
 {id:'midnight',name:'The Midnight Library',xp:500,collectible:'Moonstone bookend',color:'#414660',
   description:'Moonlight falls between shelves in the late-night reading room.'},
 {id:'garden',name:'The Hidden Garden',xp:600,collectible:'Garden lantern',color:'#536547',
   description:'A private garden with a pond and a lantern beside the bench.'}
];

export const secretFor=id=>secretRooms.find(room=>room.id===id);
