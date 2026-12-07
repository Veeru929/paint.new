export type SelectionRect={x:number;y:number;w:number;h:number};
export type SelectionHandle=0|1|2|3|4|5|6|7;
export function selectionContainsPoint(r:SelectionRect&{mask?:Uint8Array},x:number,y:number){const px=Math.floor(x)-r.x,py=Math.floor(y)-r.y;if(px<0||py<0||px>=r.w||py>=r.h)return false;return !r.mask||r.mask[py*r.w+px]===1;}
export function selectionHandles(r:SelectionRect){return [{x:r.x,y:r.y},{x:r.x+r.w/2,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h/2},{x:r.x+r.w,y:r.y+r.h},{x:r.x+r.w/2,y:r.y+r.h},{x:r.x,y:r.y+r.h},{x:r.x,y:r.y+r.h/2}];}
export function hitSelectionHandle(r:SelectionRect,x:number,y:number,tolerance=9):SelectionHandle|undefined{const pts=selectionHandles(r);for(let i=0;i<pts.length;i++)if(Math.hypot(x-pts[i].x,y-pts[i].y)<=tolerance)return i as SelectionHandle;return;}
export function selectionHandleCursor(r:SelectionRect,x:number,y:number){const h=hitSelectionHandle(r,x,y);return h===undefined?'move':['nwse-resize','ns-resize','nesw-resize','ew-resize','nwse-resize','ns-resize','nesw-resize','ew-resize'][h];}
export function resizeSelectionRect(r:SelectionRect,handle:SelectionHandle,p:{x:number;y:number},maxW:number,maxH:number,keepRatio=false):SelectionRect{
  const l=r.x,t=r.y,right=r.x+r.w,bottom=r.y+r.h,px=Math.max(0,Math.min(maxW,Math.round(p.x))),py=Math.max(0,Math.min(maxH,Math.round(p.y)));let x=l,y=t,w=r.w,h=r.h;
  if([0,6,7].includes(handle)){x=Math.min(px,right-1);w=right-x;}
  if([2,3,4].includes(handle))w=Math.max(1,px-l);
  if([0,1,2].includes(handle)){y=Math.min(py,bottom-1);h=bottom-y;}
  if([4,5,6].includes(handle))h=Math.max(1,py-t);
  if(keepRatio&&[0,2,4,6].includes(handle)){const ratio=r.w/r.h,anchorW=[0,6].includes(handle)?right:maxW-l,anchorH=[0,2].includes(handle)?bottom:maxH-t;w=Math.max(1,Math.min(w,anchorW));h=Math.max(1,Math.min(h,anchorH));if(w/h>ratio)w=Math.max(1,Math.round(h*ratio));else h=Math.max(1,Math.round(w/ratio));if(h>anchorH){h=anchorH;w=Math.max(1,Math.round(h*ratio));}if(w>anchorW){w=anchorW;h=Math.max(1,Math.round(w/ratio));}if(handle===0){x=right-w;y=bottom-h;}if(handle===2){x=l;y=bottom-h;}if(handle===4){x=l;y=t;}if(handle===6){x=right-w;y=t;}}
  return {x,y,w:Math.max(1,w),h:Math.max(1,h)};
}

export function makePolygonMask(points:{x:number;y:number}[],box:{x:number;y:number;w:number;h:number}):Uint8Array{
  const c=document.createElement('canvas');c.width=box.w;c.height=box.h;const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('Selection mask is unavailable.');ctx.fillStyle='#000';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x-box.x,p.y-box.y):ctx.moveTo(p.x-box.x,p.y-box.y));ctx.closePath();ctx.fill();const a=ctx.getImageData(0,0,box.w,box.h).data,mask=new Uint8Array(box.w*box.h);for(let i=0;i<mask.length;i++)mask[i]=a[i*4+3]?1:0;c.width=c.height=1;return mask;
}
function rgb(hex:string){const h=hex.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
export function prepareSelection(image:ImageData,mask:Uint8Array|undefined,transparent:boolean,keyColor:string,bgColor:string):ImageData{
  const data=new ImageData(new Uint8ClampedArray(image.data),image.width,image.height),key=rgb(keyColor),bg=rgb(bgColor);
  for(let p=0;p<image.width*image.height;p++){const i=p*4,inside=!mask||mask[p];if(!inside){if(transparent){data.data[i+3]=0;}else{data.data[i]=bg[0];data.data[i+1]=bg[1];data.data[i+2]=bg[2];data.data[i+3]=255;}continue;}if(transparent&&data.data[i]===key[0]&&data.data[i+1]===key[1]&&data.data[i+2]===key[2])data.data[i+3]=0;}
  return data;
}
export function clearSelectionPixels(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,mask:Uint8Array|undefined,transparent:boolean,keyColor:string,bgColor:string){
  const image=ctx.getImageData(x,y,w,h),key=rgb(keyColor),bg=rgb(bgColor);
  for(let p=0;p<w*h;p++){if(mask&&!mask[p])continue;const i=p*4,isKey=image.data[i]===key[0]&&image.data[i+1]===key[1]&&image.data[i+2]===key[2];if(transparent&&isKey)continue;if(transparent)image.data[i+3]=0;else{image.data[i]=bg[0];image.data[i+1]=bg[1];image.data[i+2]=bg[2];image.data[i+3]=255;}}
  ctx.putImageData(image,x,y);
}
export function composeImageData(ctx:CanvasRenderingContext2D,image:ImageData,x:number,y:number){const c=document.createElement('canvas');c.width=image.width;c.height=image.height;c.getContext('2d')!.putImageData(image,0,0);ctx.drawImage(c,x,y);c.width=c.height=1;}
