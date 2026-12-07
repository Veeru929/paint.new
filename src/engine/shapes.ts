export type ShapeTool='line'|'rect'|'ellipse'|'curve'|'roundedRect'|'triangle'|'rightTriangle'|'diamond'|'pentagon'|'hexagon'|'star'|'star4'|'star6'|'arrow'|'arrowLeft'|'arrowUp'|'arrowDown'|'callout'|'ovalCallout'|'thoughtBubble';
export type OutlineStyle='solid'|'crayon'|'marker'|'oil'|'natural-pencil'|'watercolor';
export function strokeStyled(ctx:CanvasRenderingContext2D,style:OutlineStyle,width:number){if(style==='crayon'){ctx.globalAlpha=.78;ctx.setLineDash([1,2]);}if(style==='marker'){ctx.globalAlpha=.55;ctx.lineWidth=width*1.7;}if(style==='oil'){ctx.lineWidth=width*1.3;}if(style==='natural-pencil'){ctx.globalAlpha=.72;ctx.setLineDash([Math.max(1,width*.6),1.8]);}if(style==='watercolor'){ctx.globalAlpha=.38;ctx.filter='blur(1px)';ctx.lineWidth=width*1.8;}ctx.stroke();ctx.globalAlpha=1;ctx.filter='none';ctx.setLineDash([]);}
export function drawShape(ctx:CanvasRenderingContext2D,tool:ShapeTool,x0:number,y0:number,x1:number,y1:number,stroke:string,fill:string,width:number,filled:boolean,outline:OutlineStyle='solid'){
  const x=Math.min(x0,x1),y=Math.min(y0,y1),w=Math.abs(x1-x0),h=Math.abs(y1-y0);ctx.save();ctx.strokeStyle=stroke;ctx.fillStyle=fill;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
  if(tool==='line'){ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);strokeStyled(ctx,outline,width);ctx.restore();return;}
  if(tool==='curve'){const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy),bend=Math.min(70,len*.28),cx=(x0+x1)/2-(dy/(len||1))*bend,cy=(y0+y1)/2+(dx/(len||1))*bend;ctx.moveTo(x0,y0);ctx.quadraticCurveTo(cx,cy,x1,y1);strokeStyled(ctx,outline,width);ctx.restore();return;}
  if(tool==='rect')ctx.rect(x,y,w,h);
  else if(tool==='ellipse')ctx.ellipse(x+w/2,y+h/2,Math.max(.5,w/2),Math.max(.5,h/2),0,0,Math.PI*2);
  else if(tool==='roundedRect'){const r=Math.min(14,w/5,h/5);ctx.roundRect(x,y,w,h,r);}
  else if(tool==='triangle'||tool==='rightTriangle'){if(tool==='triangle'){ctx.moveTo(x+w/2,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);}else{ctx.moveTo(x,y);ctx.lineTo(x,y+h);ctx.lineTo(x+w,y+h);}}
  else if(tool==='diamond'){ctx.moveTo(x+w/2,y);ctx.lineTo(x+w,y+h/2);ctx.lineTo(x+w/2,y+h);ctx.lineTo(x,y+h/2);}
  else if(tool==='pentagon'||tool==='hexagon'||tool==='star'||tool==='star4'||tool==='star6'){
    const star=tool.startsWith('star'),n=tool==='pentagon'?5:tool==='hexagon'?6:tool==='star4'?8:tool==='star6'?12:tool==='star'?10:10,cx=x+w/2,cy=y+h/2,rx=w/2,ry=h/2;
    for(let i=0;i<n;i++){const r=star&&i%2===1?.42:1,angle=-Math.PI/2+i*Math.PI*2/n,px=cx+Math.cos(angle)*rx*r,py=cy+Math.sin(angle)*ry*r;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);} }
  else if(tool==='arrow'||tool==='arrowLeft'||tool==='arrowUp'||tool==='arrowDown'){
    let pts:[[number,number],[number,number],[number,number],[number,number],[number,number],[number,number],[number,number]];
    if(tool==='arrow')pts=[[x,y+h*.35],[x+w*.58,y+h*.35],[x+w*.58,y],[x+w,y+h/2],[x+w*.58,y+h],[x+w*.58,y+h*.65],[x,y+h*.65]];
    else if(tool==='arrowLeft')pts=[[x+w,y+h*.35],[x+w*.42,y+h*.35],[x+w*.42,y],[x,y+h/2],[x+w*.42,y+h],[x+w*.42,y+h*.65],[x+w,y+h*.65]];
    else if(tool==='arrowUp')pts=[[x+w*.35,y+h],[x+w*.35,y+h*.42],[x,y+h*.42],[x+w/2,y],[x+w,y+h*.42],[x+w*.65,y+h*.42],[x+w*.65,y+h]];
    else pts=[[x+w*.35,y],[x+w*.35,y+h*.58],[x,y+h*.58],[x+w/2,y+h],[x+w,y+h*.58],[x+w*.65,y+h*.58],[x+w*.65,y]];
    pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
  }
  else if(tool==='callout'){ctx.roundRect(x,y,w,h*.78,Math.min(12,w/8,h/8));ctx.moveTo(x+w*.25,y+h*.78);ctx.lineTo(x+w*.18,y+h);ctx.lineTo(x+w*.48,y+h*.78);}
  else if(tool==='ovalCallout'){ctx.ellipse(x+w/2,y+h*.39,w/2,h*.39,0,0,Math.PI*2);ctx.moveTo(x+w*.25,y+h*.7);ctx.lineTo(x+w*.18,y+h);ctx.lineTo(x+w*.48,y+h*.78);}
  else if(tool==='thoughtBubble'){ctx.ellipse(x+w/2,y+h*.38,w/2,h*.38,0,0,Math.PI*2);ctx.moveTo(x+w*.32,y+h*.72);ctx.arc(x+w*.29,y+h*.78,h*.07,0,Math.PI*2);ctx.moveTo(x+w*.22,y+h*.83);ctx.arc(x+w*.18,y+h*.89,h*.045,0,Math.PI*2);}
  ctx.closePath();if(filled)ctx.fill();strokeStyled(ctx,outline,width);ctx.restore();
}
