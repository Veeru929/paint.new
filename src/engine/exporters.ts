import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import UTIF from 'utif';

export function encodeBmp(image:ImageData,dpi=96):Uint8Array{
  const {width:w,height:h,data}=image,stride=Math.ceil(w*3/4)*4,size=54+stride*h,out=new Uint8Array(size),view=new DataView(out.buffer);
  view.setUint16(0,0x4d42,true);view.setUint32(2,size,true);view.setUint32(10,54,true);view.setUint32(14,40,true);view.setInt32(18,w,true);view.setInt32(22,h,true);view.setUint16(26,1,true);view.setUint16(28,24,true);view.setUint32(34,stride*h,true);view.setInt32(38,Math.round(dpi/0.0254),true);view.setInt32(42,Math.round(dpi/0.0254),true);
  for(let y=0;y<h;y++){const dst=54+(h-1-y)*stride;for(let x=0;x<w;x++){const s=(y*w+x)*4,d=dst+x*3,a=data[s+3]/255;out[d]=Math.round(data[s+2]*a+255*(1-a));out[d+1]=Math.round(data[s+1]*a+255*(1-a));out[d+2]=Math.round(data[s]*a+255*(1-a));}}return out;
}
export function encodeGif(image:ImageData):Uint8Array{
  const rgba=new Uint8Array(image.data.length);for(let i=0;i<rgba.length;i+=4){const a=image.data[i+3]/255;rgba[i]=Math.round(image.data[i]*a+255*(1-a));rgba[i+1]=Math.round(image.data[i+1]*a+255*(1-a));rgba[i+2]=Math.round(image.data[i+2]*a+255*(1-a));rgba[i+3]=255;}
  const palette=quantize(rgba,256),indexed=applyPalette(rgba,palette),encoder=GIFEncoder();encoder.writeFrame(indexed,image.width,image.height,{palette});encoder.finish();return encoder.bytes();
}
export function encodeTiff(image:ImageData):Uint8Array{return new Uint8Array(UTIF.encodeImage(new Uint8Array(image.data).buffer,image.width,image.height));}
export async function encodeCanvas(canvas:HTMLCanvasElement,mime:string,quality=.92):Promise<Blob>{
  if(mime==='image/png'||mime==='image/jpeg'||mime==='image/webp')return new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type===mime?resolve(b):reject(new Error(`This browser could not encode ${mime}.`)),mime,quality));
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('Canvas is unavailable.');const image=ctx.getImageData(0,0,canvas.width,canvas.height);
  if(mime==='image/bmp')return new Blob([encodeBmp(image)],{type:mime});
  if(mime==='image/gif')return new Blob([encodeGif(image)],{type:mime});
  if(mime==='image/tiff')return new Blob([encodeTiff(image)],{type:mime});
  throw new Error(`Export format ${mime} is not supported.`);
}
export function downloadBlobFile(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
