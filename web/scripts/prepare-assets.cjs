const fs=require('node:fs'),path=require('node:path');
const sharp=require('sharp');
const project=path.resolve(__dirname,'../..');
const out=path.resolve(__dirname,'../public/images');
const photos={
 'facade':'Hero Section/01-fasad-hotel-4k.jpg',
 'facade-starry-night':'Profile Section/facade-starry-night-4k.jpg',
 'hero-room':'Hero Section/02-kamar-4k.jpg',
 'dining':'Cafe and Dining/Saji Nusantara/03-dining-4k.jpg',
 'rooftop':'Cafe and Dining/7oz Espresso/04-seven-oz-espresso-rooftop-4k.jpg',
 'terrace':'Hero Section/05-teras-balkon-4k.jpg',
 'room-front':'rooms/standar/11-kamar-depan-4k.jpg',
 'room-tv':'rooms/standar/13-kamar-tv-4k.jpg',
 'bathroom':'rooms/standar/08-kamar-mandi-4k.jpg',
 'balcony':'rooms/balkonik/03-balkon-4k.jpg',
 'balcony-room-tv':'rooms/balkonik/13-kamar-tv-balcony-composite-4k.png',
};
(async()=>{fs.mkdirSync(out,{recursive:true});const report=[];for(const [name,relative] of Object.entries(photos)){
 const input=path.join(project,'assets',relative);const output=path.join(out,name+'.webp');
 const sourceMeta=await sharp(input).metadata();
 if(sourceMeta.width!==3840||sourceMeta.height!==2160)throw new Error(`Expected approved 3840×2160 source: ${relative}`);
 await sharp(input).resize({width:1920,withoutEnlargement:true}).webp({quality:90,effort:6}).toFile(output);
 await sharp(input).resize({width:960,withoutEnlargement:true}).webp({quality:88,effort:6}).toFile(path.join(out,name+'-960.webp'));
 const highResOutput=path.join(out,name+'-4k.webp');
 // Preserve the approved 4K source dimensions: no enlargement, crop or retouch.
 await sharp(input).webp({quality:90,effort:6}).toFile(highResOutput);
 const meta=await sharp(output).metadata(),highResMeta=await sharp(highResOutput).metadata();
 const entry={name,source:'assets/'+relative,url:'/images/'+name+'.webp',width:meta.width,height:meta.height,bytes:fs.statSync(output).size,highResUrl:'/images/'+name+'-4k.webp',highResWidth:highResMeta.width,highResHeight:highResMeta.height,highResBytes:fs.statSync(highResOutput).size};
 if(name==='balcony-room-tv'){const fidelity=JSON.parse(fs.readFileSync(path.join(project,'assets/rooms/balkonik/13-kamar-tv-balcony-composite-report.json'),'utf8'));entry.generation={tool:'imagegen',nativeExteriorWidth:1672,nativeExteriorHeight:941,composition:'Glazing-only composite on original3840×2160room; no interior retouch',protectedPixels:fidelity.protectedPixels,outsideMaskDifferences:fidelity.outsideMaskDifferences};}
 report.push(entry);
}fs.copyFileSync(path.join(project,'assets/logo/Logo Mecca.jpeg'),path.join(out,'logo-original.jpeg'));fs.writeFileSync(path.join(out,'asset-manifest.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({photos:report.length,totalBytes:report.reduce((n,p)=>n+p.bytes,0),highResBytes:report.reduce((n,p)=>n+p.highResBytes,0)}));})();
