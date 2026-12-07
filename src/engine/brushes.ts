export type BrushKind='brush'|'calligraphy1'|'calligraphy2'|'airbrush'|'oil'|'crayon'|'marker'|'naturalPencil'|'watercolor';
export function drawBrushSegment(ctx:CanvasRenderingContext2D,x0:number,y0:number,x1:number,y1:number,color:string,size:number,kind:BrushKind){
  const dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=size;
  if(kind==='airbrush'){const dots=Math.max(12,Math.min(140,Math.ceil(dist*1.6)));for(let i=0;i<dots;i++){const t=Math.random(),r=Math.random()*size*2,px=x0+dx*t+(Math.random()-.5)*r,py=y0+dy*t+(Math.random()-.5)*r;ctx.globalAlpha=.18+Math.random()*.25;ctx.beginPath();ctx.arc(px,py,Math.max(.5,size*.12),0,Math.PI*2);ctx.fill();}ctx.restore();return;}
  if(kind==='marker'){ctx.globalAlpha=.42;ctx.lineWidth=size*2.4;}
  if(kind==='watercolor'){ctx.globalAlpha=.22;ctx.lineWidth=size*2;ctx.filter='blur(1px)';}
  if(kind==='oil'){ctx.globalAlpha=.9;ctx.lineWidth=size*1.5;ctx.lineCap='round';}
  if(kind==='crayon'){ctx.globalAlpha=.82;ctx.setLineDash([1,2]);ctx.lineWidth=size*1.35;}
  if(kind==='naturalPencil'){ctx.globalAlpha=.72;ctx.setLineDash([size*.5,1.8]);ctx.lineWidth=Math.max(1,size*.85);}
  if(kind==='calligraphy1'||kind==='calligraphy2'){ctx.lineCap='butt';ctx.lineWidth=size*(kind==='calligraphy1'?1.8:2.3);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();const midX=(x0+x1)/2,midY=(y0+y1)/2;ctx.translate(midX,midY);ctx.rotate(angle+Math.PI/4);ctx.globalAlpha=.45;ctx.fillRect(-size*1.3,-size*.65,size*2.6,size*1.3);ctx.restore();return;}
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore();
}
