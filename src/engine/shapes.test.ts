import { describe, expect, it } from 'vitest';
import { drawShape, type ShapeTool } from './shapes';
function context(){const calls:{name:string;args:any[]}[]=[];const ctx:any={lineWidth:1,globalAlpha:1,filter:'none',strokeStyle:'',fillStyle:'',lineJoin:'',lineCap:'',save(){},restore(){},beginPath(){},moveTo(...args:any[]){calls.push({name:'moveTo',args})},lineTo(...args:any[]){calls.push({name:'lineTo',args})},quadraticCurveTo(){calls.push({name:'curve',args:[]})},rect(){},ellipse(){},roundRect(){},arc(){},closePath(){},stroke(){calls.push({name:'stroke',args:[]})},fill(){calls.push({name:'fill',args:[]})},setLineDash(v:any[]){calls.push({name:'dash',args:v})}};return {ctx,calls};}
const shapes:ShapeTool[]=['line','curve','rect','ellipse','roundedRect','triangle','rightTriangle','diamond','pentagon','hexagon','star','star4','star6','arrow','arrowLeft','arrowUp','arrowDown','callout','ovalCallout','thoughtBubble'];
describe('shape engine',()=>{
  it.each(shapes)('renders %s as an independent geometry',shape=>{const {ctx,calls}=context();drawShape(ctx,shape,10,12,80,70,'#000','#f00',3,false);expect(calls.some(c=>c.name==='stroke')).toBe(true);});
  it('supports fill and textured outline settings independently',()=>{const {ctx,calls}=context();drawShape(ctx,'star',0,0,80,80,'#111','#0f0',4,true,'crayon');expect(calls.some(c=>c.name==='fill')).toBe(true);expect(calls.some(c=>c.name==='dash')).toBe(true);});
});
