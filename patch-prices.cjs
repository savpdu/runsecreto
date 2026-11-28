const fs=require("fs");const p="src/components/SneakerImage.tsx";let s=fs.readFileSync(p,"utf8");s=s.replace("flex flex-wrap items-center justify-between gap-1.5 pt-0.5","flex flex-col gap-1.5 pt-0.5").replace("bg-[#BFFF00] text-[#0A0A0A] px-2.5 py-1 rounded-md font-mono tabular-nums text-xs sm:text-sm font-extrabold whitespace-nowrap","w-full bg-[#BFFF00] text-[#0A0A0A] px-2.5 py-1.5 rounded-md").replace("Fornecedor {supplierPrice}","<div className=\"font-mono text-xs sm:text-sm font-extrabold\">A partir de R$97</div><div className=\"text-[10px] sm:text-xs font-semibold leading-tight\">LINHA PREMIUM IMPORTADO</div>");if(!s.includes("LINHA PREMIUM IMPORTADO"))throw Error("Price patch failed");fs.writeFileSync(p,s);const app="src/App.tsx";let t=fs.readFileSync(app,"utf8");t=t.replace(", Fornecedor ${shoe.supplierPrice}", "").replace("Variação de cores e numerações disponível diretamente com os fornecedores.","Preços a partir de R$97 na seleção, sujeitos ao modelo e à disponibilidade. Consulte os fornecedores para cores e numerações.");fs.writeFileSync(app,t);
// Replace Wistia video, loader and placeholder together.
for (const file of ["index.html","src/index.css","src/App.tsx"]) {
  const before=fs.readFileSync(file,"utf8");
  const after=before.replaceAll("xnjwl3n805","x5t1oyh5pe");
  if (!after.includes("x5t1oyh5pe")) throw Error("Missing Wistia video in "+file);
  fs.writeFileSync(file,after);
}

 // Stabilize the video viewport before and after custom-element registration.
 {
 const file="src/components/WistiaVideoPlayer.tsx";
 let source=fs.readFileSync(file,"utf8");
 const old='<div className="w-full rounded-2xl overflow-hidden bg-[#0A0A0A] border-2 border-[#0A0A0A] shadow-xl">';
 if(!source.includes(old)) throw Error("Wistia container not found");
 source=source.replace(old,'<div className="w-full rounded-2xl overflow-hidden bg-[#0A0A0A] border-2 border-[#0A0A0A] shadow-xl"><div className="run-video-frame" style={{ aspectRatio: aspect }}>');
 source=source.replace('<wistia-player media-id={mediaId} aspect={aspect} />','<wistia-player media-id={mediaId} aspect={aspect} /></div>');
 fs.writeFileSync(file,source);
 fs.appendFileSync("src/index.css",`
 /* Keep the exact video geometry while Wistia loads. */
 .run-video-frame { position: relative; width: 100%; overflow: hidden; }
 .run-video-frame > wistia-player { position: absolute; inset: 0; display: block; width: 100%; height: 100%; padding: 0 !important; box-sizing: border-box; }
 .run-video-frame > wistia-player:not(:defined) { padding-top: 0 !important; }
 `);
 // Avoid late font swaps that reflow the headline on slow connections.
 const html="index.html";
 let markup=fs.readFileSync(html,"utf8");
 markup=markup.replace("&display=swap","&display=optional");
 markup=markup.replace('<script src="https://fast.wistia.com/player.js" async>', '<link rel="preconnect" href="https://fast.wistia.com" /><script src="https://fast.wistia.com/player.js" async>');
 fs.writeFileSync(html,markup);
 // Existing image containers reserve their aspect ratio; preserve that and decode lazily.
 for(const file of ["src/components/SneakerImage.tsx","src/components/WhatsAppPrint.tsx"]){
  let source=fs.readFileSync(file,"utf8");
  source=source.replaceAll('loading="lazy"','loading="lazy" decoding="async"');
  if(file.endsWith("SneakerImage.tsx")) source=source.replace('loading="lazy" decoding="async"','width={800} height={800} loading="lazy" decoding="async"');
  if(file.endsWith("WhatsAppPrint.tsx")) source=source.replace('src={item.avatar}','src={item.avatar} width={36} height={36} loading="lazy" decoding="async"');
  fs.writeFileSync(file,source);
 }
 }

 // Optimize local raster assets without changing import paths or layout.
 {
 const path=require("path");
 const cp=require("child_process");
 const sharp=require("sharp");
 const jobs=[];
 function walk(dir){if(!fs.existsSync(dir))return;for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const name=path.join(dir,entry.name);
 if(entry.isDirectory())walk(name);
 else if(/\.(jpe?g|png)$/i.test(name))jobs.push(name);
 }}
 walk("src");walk("public");
 (async()=>{
 let before=0,after=0;
 for(const file of jobs){
 const original=fs.readFileSync(file);before+=original.length;
 const avatar=/avatar/i.test(path.basename(file));
 const max=avatar?160:1000;
 const processor=sharp(original).rotate().resize({width:max,height:max,fit:"inside",withoutEnlargement:true});
 const output=await (/\.png$/i.test(file)?processor.png({compressionLevel:9,palette:true,quality:90}):processor.jpeg({quality:83,mozjpeg:true})).toBuffer();
 if(output.length<original.length)fs.writeFileSync(file,output);
 after+=Math.min(output.length,original.length);
 }
 console.log("Image optimization:",jobs.length,"files,",before,"->",after,"bytes");
 })().catch(e=>{console.error(e);process.exitCode=1;});
 }
