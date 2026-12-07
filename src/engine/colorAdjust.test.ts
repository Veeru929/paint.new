import { describe, expect, it } from 'vitest';
class TestImageData { width:number; height:number; data:Uint8ClampedArray; constructor(width:number,height:number){this.width=width;this.height=height;this.data=new Uint8ClampedArray(width*height*4);} }
(globalThis as unknown as {ImageData:unknown}).ImageData=TestImageData;
import { adjustImageData } from './colorAdjust';

const image = (values: number[]) => {
  const out = new ImageData(1, values.length / 4);
  out.data.set(values);
  return out;
};

describe('color adjustments', () => {
  it('keeps pixels unchanged at neutral settings and does not mutate its source', () => {
    const source = image([220, 40, 90, 137, 12, 128, 245, 255]);
    const before = [...source.data];
    const out = adjustImageData(source, { brightness: 0, contrast: 0, saturation: 100 });
    expect([...out.data]).toEqual(before);
    expect([...source.data]).toEqual(before);
  });

  it('changes brightness while preserving alpha and clamps channel output', () => {
    const source = image([40, 100, 160, 77]);
    const brighter = adjustImageData(source, { brightness: 20, contrast: 0, saturation: 100 });
    expect([...brighter.data]).toEqual([91, 151, 211, 77]);
    const clipped = adjustImageData(source, { brightness: 100, contrast: 0, saturation: 100 });
    expect([...clipped.data]).toEqual([255, 255, 255, 77]);
  });

  it('reduces saturation to luminance without changing opacity', () => {
    const source = image([255, 0, 0, 128]);
    const out = adjustImageData(source, { brightness: 0, contrast: 0, saturation: 0 });
    expect(out.data[0]).toBe(54);
    expect(out.data[1]).toBe(54);
    expect(out.data[2]).toBe(54);
    expect(out.data[3]).toBe(128);
  });

  it('clamps adjustment settings to their supported ranges', () => {
    const source = image([32, 96, 180, 255]);
    const low = adjustImageData(source, { brightness: -500, contrast: -500, saturation: -50 });
    const min = adjustImageData(source, { brightness: -100, contrast: -100, saturation: 0 });
    expect([...low.data]).toEqual([...min.data]);
    const high = adjustImageData(source, { brightness: 500, contrast: 500, saturation: 500 });
    const max = adjustImageData(source, { brightness: 100, contrast: 100, saturation: 200 });
    expect([...high.data]).toEqual([...max.data]);
  });
});
