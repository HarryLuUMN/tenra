const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
async function run(){
 const files=JSON.parse(fs.readFileSync('../results/measurements.json','utf8')).renders.map(r=>r.file);
 const w=+process.argv[2]||345,h=Math.round(2*w/3),cols=4;
 const c=createCanvas((w+8)*cols,Math.ceil(files.length/cols)*(h+38)),x=c.getContext('2d');
 x.fillStyle='#0b1020';x.fillRect(0,0,c.width,c.height);
 for(const [i,f] of files.entries()){
 let left=(i%cols)*(w+8)+4,top=Math.floor(i/cols)*(h+38),img=await loadImage('../shots/'+f);
 x.fillStyle='#ecf3ff';x.font='bold 15px Arial';x.fillText(f.split('-')[0].replace('GraphMakie','CairoMakie').replace('NetVsimple','NetV *').replace(/^Cosmos$/,'Cosmos.gl'),left+5,top+21);x.fillStyle=f.includes('1750000')?'#70dcb9':'#ffc574';x.font='13px Arial';x.fillText(f.includes('1750000')?'1.75M':f.includes('100000')?'100K':'10K',left+w-52,top+21);
 x.drawImage(img,left,top+28,w,h)
 }
 fs.writeFileSync(process.argv[3]||'overview.png',c.toBuffer('image/png'));
}run()