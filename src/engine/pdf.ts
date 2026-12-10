import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument } from 'pdf-lib';
import type { Snapshot } from './raster';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
const PDF_RENDER_SCALE=4;
export type PdfSession = { name:string; bytes:Uint8Array; source:any; pageCount:number; edited:Map<number,Snapshot>; sizes:{width:number;height:number}[] };

export async function loadPdf(file:File,password?:string):Promise<PdfSession>{
  const bytes=new Uint8Array(await file.arrayBuffer());
  const source=await pdfjs.getDocument({data:bytes.slice(),password:password||undefined}).promise;
  const sizes:{width:number;height:number}[]=[];
  for(let i=1;i<=source.numPages;i++){const page=await source.getPage(i);const v=page.getViewport({scale:1});sizes.push({width:v.width,height:v.height});page.cleanup();}
  return {name:file.name.replace(/\\.pdf$/i,''),bytes,source,pageCount:source.numPages,edited:new Map(),sizes};
}
export async function renderPdfPage(session:PdfSession,pageNumber:number,scale=PDF_RENDER_SCALE):Promise<ImageData>{
  const page=await session.source.getPage(pageNumber);let viewport=page.getViewport({scale});let width=Math.ceil(viewport.width),height=Math.ceil(viewport.height);while(width*height>48_000_000){scale*=0.5;viewport=page.getViewport({scale});width=Math.ceil(viewport.width);height=Math.ceil(viewport.height);}
  const target=document.createElement('canvas');target.width=width;target.height=height;
  const ctx=target.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('Could not create a PDF page canvas.');
  await page.render({canvasContext:ctx,viewport}).promise;const data=ctx.getImageData(0,0,target.width,target.height);page.cleanup();target.width=target.height=1;return data;
}
export async function extractPdfText(session:PdfSession,pageNumber:number):Promise<{text:string;confidence:number;bbox:{x0:number;y0:number;x1:number;y1:number}}[]>{
  const page=await session.source.getPage(pageNumber),viewport=page.getViewport({scale:PDF_RENDER_SCALE}),content=await page.getTextContent();
  const items=(content.items as any[]).filter(i=>typeof i.str==='string'&&i.str.trim());
  const regions=items.map(item=>{const tx=item.transform as number[],pt=viewport.convertToViewportPoint(tx[4],tx[5]),font=Math.max(8,Math.hypot(tx[0],tx[1])*PDF_RENDER_SCALE),x0=Math.max(0,pt[0]),y0=Math.max(0,pt[1]-font),x1=Math.min(viewport.width,pt[0]+Math.max(item.width*PDF_RENDER_SCALE,font)),y1=Math.min(viewport.height,pt[1]+font*.25);return {text:item.str,confidence:100,bbox:{x0,y0,x1,y1}};}).filter(r=>r.bbox.x1>r.bbox.x0&&r.bbox.y1>r.bbox.y0);
  page.cleanup();return regions;
}
export async function exportPdf(session:PdfSession,currentPage:number,current:Snapshot):Promise<Blob>{
  const original=await PDFDocument.load(session.bytes),out=await PDFDocument.create();
  for(let i=0;i<session.pageCount;i++){
    const pageIndex=i+1,snapshot=pageIndex===currentPage&&session.edited.has(pageIndex)?current:session.edited.get(pageIndex);
    if(!snapshot){const [copied]=await out.copyPages(original,[i]);out.addPage(copied);continue;}
    const temp=document.createElement('canvas');temp.width=snapshot.width;temp.height=snapshot.height;temp.getContext('2d')!.putImageData(snapshot.pixels,0,0);
    const png=await out.embedPng(await new Promise<Uint8Array>((resolve,reject)=>temp.toBlob(b=>b?b.arrayBuffer().then(a=>resolve(new Uint8Array(a))):reject(new Error('Could not encode edited PDF page.')),'image/png')));
    const size=session.sizes[i];const page=out.addPage([size.width,size.height]);page.drawImage(png,{x:0,y:0,width:size.width,height:size.height});temp.width=temp.height=1;
  }
  return new Blob([await out.save()],{type:'application/pdf'});
}
export async function exportImagePdf(canvas:HTMLCanvasElement,dpi=96):Promise<Blob>{
  const pngBytes=await new Promise<Uint8Array>((resolve,reject)=>canvas.toBlob(b=>b?b.arrayBuffer().then(a=>resolve(new Uint8Array(a))):reject(new Error('Could not encode the image for PDF export.')),'image/png'));
  const out=await PDFDocument.create();
  const png=await out.embedPng(pngBytes);
  const width=canvas.width*72/dpi,height=canvas.height*72/dpi;
  const page=out.addPage([width,height]);
  page.drawImage(png,{x:0,y:0,width,height});
  return new Blob([await out.save()],{type:'application/pdf'});
}
export function downloadBlob(blob:Blob,name:string){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}