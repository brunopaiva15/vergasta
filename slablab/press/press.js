/* ZIP (stored entries, no dependencies). Files are same-origin, original bytes. */
'use strict';
const assets = [
  [
    "press-info.txt",
    "press-info.txt"
  ],
  [
    "artwork/slab-lab-icon.png",
    "../icon.png"
  ],
  [
    "artwork/slab-lab-cover-en.png",
    "../img/partage-en.png"
  ],
  [
    "artwork/slab-lab-key-art.png",
    "media/key-art.png"
  ],
  [
    "screenshots/garage.png",
    "media/garage.png"
  ],
  [
    "screenshots/card-shop.png",
    "media/card-shop.png"
  ],
  [
    "screenshots/neighborhood.png",
    "media/neighborhood.png"
  ],
  [
    "screenshots/national.png",
    "media/national.png"
  ],
  [
    "screenshots/international.png",
    "media/international.png"
  ],
  [
    "screenshots/grading-fr.png",
    "media/grading-fr.png"
  ],
  [
    "screenshots/world-network.png",
    "media/world-network.png"
  ],
  [
    "gameplay/perfect-grade.gif",
    "media/perfect-grade.gif"
  ]
];
const crcTable = Uint32Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function header(n){const data=new Uint8Array(n), view=new DataView(data.buffer);return {data,u16:(offset,value)=>view.setUint16(offset,value,true),u32:(offset,value)=>view.setUint32(offset,value,true)};}
function makeZip(entries){
  const files=[],central=[];let offset=0,centralSize=0;
  const encoder=new TextEncoder();
  const date=((2026-1980)<<9)|(12<<5)|3;
  for(const entry of entries){
    const name=encoder.encode(entry.name),bytes=entry.bytes,crc=crc32(bytes);
    const l=header(30);l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x800);l.u16(12,date);l.u32(14,crc);l.u32(18,bytes.length);l.u32(22,bytes.length);l.u16(26,name.length);
    files.push(l.data,name,bytes);
    const c=header(46);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x800);c.u16(14,date);c.u32(16,crc);c.u32(20,bytes.length);c.u32(24,bytes.length);c.u16(28,name.length);c.u32(42,offset);
    central.push(c.data,name);centralSize+=46+name.length;offset+=30+name.length+bytes.length;
  }
  const end=header(22);end.u32(0,0x06054b50);end.u16(8,entries.length);end.u16(10,entries.length);end.u32(12,centralSize);end.u32(16,offset);
  return new Blob([...files,...central,end.data],{type:'application/zip'});
}
const button=document.getElementById('download-kit'),status=document.getElementById('zip-status');
if(button&&status){
  button.hidden=false;
  button.addEventListener('click',async()=>{
    button.disabled=true;let done=0;status.textContent='Preparing press kit…';
    try{
      const entries=await Promise.all(assets.map(async ([name,path])=>{
        const response=await fetch(path,{credentials:'same-origin'});
        if(!response.ok)throw new Error('Could not download '+path);
        const type=response.headers.get('content-type')||'';
        if(type.includes('text/html'))throw new Error('Unexpected HTML response for '+path);
        const bytes=new Uint8Array(await response.arrayBuffer());
        if(!bytes.length)throw new Error('Empty asset '+path);
        status.textContent='Preparing press kit: '+(++done)+' / '+assets.length;
        return {name:'Slab-Lab-Press-Kit/'+name,bytes};
      }));
      const url=URL.createObjectURL(makeZip(entries)),link=document.createElement('a');
      link.href=url;link.download='Slab-Lab-Press-Kit.zip';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent='Press kit ready. Check your downloads.';
    }catch(error){status.textContent='Could not prepare the ZIP. Please use the individual download links below and try again.';}
    finally{button.disabled=false;}
  });
}
const play=document.getElementById('play-gif'),gif=document.getElementById('animated-gif');
if(play&&gif){
  play.hidden=false;
  const still=play.previousElementSibling;
  play.addEventListener('click',()=>{
    if(gif.hidden){gif.src='media/perfect-grade.gif';gif.hidden=false;still.hidden=true;play.textContent='Stop GIF';}
    else{gif.hidden=true;gif.removeAttribute('src');still.hidden=false;play.textContent='Play GIF';}
  });
}
