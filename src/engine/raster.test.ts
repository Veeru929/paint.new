import { describe, expect, it } from 'vitest';
class TestImageData { width:number; height:number; data:Uint8ClampedArray; constructor(dataOrWidth:number|Uint8ClampedArray,height:number,maybeHeight?:number){if(typeof dataOrWidth==='number'){this.width=dataOrWidth;this.height=height;this.data=new Uint8ClampedArray(this.width*this.height*4);}else{this.data=new Uint8ClampedArray(dataOrWidth);this.width=height;this.height=maybeHeight||1;}} }
(globalThis as unknown as {ImageData: unknown}).ImageData = TestImageData;
import { cropSnapshot, History, transformSnapshot, type Snapshot } from './raster';
import { floodFill } from './fill';
import { hitSelectionHandle, prepareSelection, resizeSelectionRect, selectionContainsPoint } from './selection';
import { encodeBmp, encodeGif, encodeTiff } from './exporters';
import UTIF from 'utif';
function sample(): Snapshot { const pixels=new ImageData(2,1);pixels.data.set([255,0,0,255,0,0,255,255]);return {width:2,height:1,pixels}; }
describe('raster transforms',()=>{
  it('crops to requested pixel bounds',()=>{const s=cropSnapshot(sample(),1,0,1,1);expect([s.width,s.height]).toEqual([1,1]);expect([...s.pixels.data]).toEqual([0,0,255,255]);});
  it('flips pixels horizontally',()=>{const s=transformSnapshot(sample(),'flip-h');expect([...s.pixels.data]).toEqual([0,0,255,255,255,0,0,255]);});
  it('rotates dimensions and pixels clockwise',()=>{const s=transformSnapshot(sample(),'rotate-right');expect([s.width,s.height]).toEqual([1,2]);expect([...s.pixels.data]).toEqual([255,0,0,255,0,0,255,255]);});
});
describe('history',()=>{
  it('moves snapshots between undo and redo stacks',()=>{const h=new History(2),a=sample(),b={...sample(),width:3};h.push(a);expect(h.undo(b)).toBe(a);expect(h.redo(a)).toBe(b);});
  it('caps undo history',()=>{const h=new History(2),a=sample();h.push(a);h.push(a);h.push(a);expect(h.canUndo).toBe(true);h.undo(a);h.undo(a);expect(h.canUndo).toBe(false);});
});
describe('flood fill',()=>{
  it('fills only the contiguous region and leaves a boundary color intact',()=>{
    const image=new ImageData(3,1);image.data.set([255,0,0,255,255,0,0,255,0,0,255,255]);
    expect(floodFill(image,0,0,'#00ff00',0)).toBe(true);
    expect([...image.data]).toEqual([0,255,0,255,0,255,0,255,0,0,255,255]);
  });
  it('does not create history-worthy change when fill color already matches',()=>{
    const image=new ImageData(1,1);image.data.set([0,0,0,255]);
    expect(floodFill(image,0,0,'#000000',0)).toBe(false);
  });
});
describe('selection masks',()=>{
  it('preserves free-form pixels and clears outside-mask alpha in transparent mode',()=>{
    const image=new ImageData(2,1);image.data.set([255,0,0,255,0,255,0,255]);
    const out=prepareSelection(image,new Uint8Array([1,0]),true,'#ffffff','#ffffff');
    expect([...out.data]).toEqual([255,0,0,255,0,255,0,0]);
  });
  it('uses Color 2 as a transparent color key',()=>{
    const image=new ImageData(2,1);image.data.set([255,255,255,255,0,0,255,255]);
    const out=prepareSelection(image,undefined,true,'#ffffff','#ffffff');
    expect(out.data[3]).toBe(0);expect(out.data[7]).toBe(255);
  });
});
describe('selection hit testing',()=>{
  it('allows dragging selected free-form pixels but rejects gaps and points outside its bounds',()=>{
    const r={x:10,y:20,w:3,h:2,mask:new Uint8Array([1,0,1,0,0,1])};
    expect(selectionContainsPoint(r,10.5,20.5)).toBe(true);
    expect(selectionContainsPoint(r,11.5,20.5)).toBe(false);
    expect(selectionContainsPoint(r,12.5,21.5)).toBe(true);
    expect(selectionContainsPoint(r,13,21)).toBe(false);
    expect(selectionContainsPoint({x:10,y:20,w:3,h:2},11.5,20.5)).toBe(true);
  });
});
describe('selection handles',()=>{
  it('detects and resizes from each edge while keeping coordinates inside canvas',()=>{
    const r={x:10,y:20,w:40,h:30};expect(hitSelectionHandle(r,50,50)).toBe(4);
    expect(resizeSelectionRect(r,0,{x:5,y:10},100,100)).toEqual({x:5,y:10,w:45,h:40});
    expect(resizeSelectionRect(r,4,{x:60,y:65},100,100)).toEqual({x:10,y:20,w:50,h:45});
    expect(resizeSelectionRect(r,4,{x:70,y:80},100,100,true)).toEqual({x:10,y:20,w:60,h:45});
    expect(resizeSelectionRect(r,2,{x:200,y:-20},100,100)).toEqual({x:10,y:0,w:90,h:50});
  });
});
describe('BMP encoder',()=>{
  it('writes a valid 24-bit BMP header, padded rows, and BGR pixels',()=>{
    const image=new ImageData(2,1);image.data.set([255,0,0,255,0,0,255,255]);const bytes=encodeBmp(image),view=new DataView(bytes.buffer);
    expect([bytes[0],bytes[1]]).toEqual([0x42,0x4d]);expect(view.getUint32(2,true)).toBe(62);expect(view.getUint32(10,true)).toBe(54);expect(view.getUint16(28,true)).toBe(24);
    expect([...bytes.slice(54,60)]).toEqual([0,0,255,255,0,0]);
  });
});
describe('GIF and TIFF encoders',()=>{
  it('writes decodable format signatures from actual raster pixels',()=>{
    const image=new ImageData(1,1);image.data.set([20,120,220,255]);const gif=encodeGif(image),tiff=encodeTiff(image);
    expect(new TextDecoder().decode(gif.slice(0,6))).toMatch(/^GIF8[79]a$/);
    expect([...'II*\u0000','MM\u0000*'].some(sig=>sig===new TextDecoder().decode(tiff.slice(0,4)))).toBe(true);
    expect(gif.length).toBeGreaterThan(20);expect(tiff.length).toBeGreaterThan(40);const ifds=UTIF.decode(tiff.buffer as ArrayBuffer);UTIF.decodeImage(tiff.buffer as ArrayBuffer,ifds[0]);expect([...UTIF.toRGBA8(ifds[0])]).toEqual([20,120,220,255]);
  });
});
