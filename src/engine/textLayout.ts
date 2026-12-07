export type TextBox = { x:number; y:number; w:number; h:number };
export type TextAlignment = 'left'|'center'|'right';
export type TextStyle = { font:string; size:number; color:string; bold?:boolean; italic?:boolean; underline?:boolean; align?:TextAlignment; backgroundColor?:string };

export function moveTextBox(box:TextBox,dx:number,dy:number,canvasWidth:number,canvasHeight:number):TextBox{
  const maxX=Math.max(0,canvasWidth-box.w),maxY=Math.max(0,canvasHeight-box.h);
  return {...box,x:Math.max(0,Math.min(maxX,Math.round(box.x+dx))),y:Math.max(0,Math.min(maxY,Math.round(box.y+dy)))};
}

/** Wrap paragraphs to a pixel width, preserving explicit blank lines and splitting overlong words. */
export function wrapText(text:string,maxWidth:number,measure:(value:string)=>number):string[]{
  const width=Math.max(1,maxWidth),lines:string[]=[];
  for(const paragraph of text.replace(/\r\n?/g,'\n').split('\n')){
    if(!paragraph.trim()){lines.push('');continue;}
    let line='';
    for(const word of paragraph.trim().split(/\s+/)){
      const candidate=line?`${line} ${word}`:word;
      if(measure(candidate)<=width){line=candidate;continue;}
      if(line){lines.push(line);line='';}
      let chunk='';
      for(const char of word){if(chunk&&measure(chunk+char)>width){lines.push(chunk);chunk=char;}else chunk+=char;}
      line=chunk;
    }
    lines.push(line);
  }
  return lines;
}

/** Paint text into a bounded box with clipping, wrapping, alignment and optional opaque fill. */
export function drawTextBox(ctx:CanvasRenderingContext2D,box:TextBox,text:string,style:TextStyle){
  if(!text||box.w<=0||box.h<=0)return;
  const pad=Math.min(4,Math.floor(Math.max(0,box.w-1)/2)),available=Math.max(1,box.w-pad*2),size=Math.max(1,style.size),lineHeight=size*1.2;
  ctx.save();ctx.beginPath();ctx.rect(box.x,box.y,box.w,box.h);ctx.clip();
  if(style.backgroundColor){ctx.fillStyle=style.backgroundColor;ctx.fillRect(box.x,box.y,box.w,box.h);}
  ctx.font=`${style.italic?'italic ':''}${style.bold?'bold ':''}${size}px ${style.font}`;ctx.textBaseline='top';ctx.textAlign=style.align||'left';ctx.fillStyle=style.color;
  const lines=wrapText(text,available,value=>ctx.measureText(value).width),align=style.align||'left';
  for(let i=0;i<lines.length;i++){
    const y=box.y+pad+i*lineHeight;if(y+size>box.y+box.h)break;
    const width=Math.min(available,ctx.measureText(lines[i]).width),x=align==='center'?box.x+box.w/2:align==='right'?box.x+box.w-pad:box.x+pad;
    ctx.fillText(lines[i],x,y,available);
    if(style.underline&&lines[i]){const underlineX=align==='center'?box.x+(box.w-width)/2:align==='right'?box.x+box.w-pad-width:box.x+pad;ctx.fillRect(underlineX,y+size+1,width,Math.max(1,size/16));}
  }
  ctx.restore();
}
