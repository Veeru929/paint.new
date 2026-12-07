declare module 'gifenc' {
  export function GIFEncoder(options?: Record<string, unknown>): { writeFrame(indexed: Uint8Array, width: number, height: number, options?: Record<string, unknown>): void; finish(): void; bytes(): Uint8Array };
  export function quantize(rgba: Uint8Array | Uint8ClampedArray, maxColors: number, options?: Record<string, unknown>): number[][];
  export function applyPalette(rgba: Uint8Array | Uint8ClampedArray, palette: number[][], format?: string): Uint8Array;
}
declare module 'utif' {
  const UTIF: { encodeImage(rgba: ArrayBuffer, width: number, height: number, metadata?: Record<string, unknown>): ArrayBuffer; decode(buffer:ArrayBuffer): any[]; decodeImage(buffer:ArrayBuffer,ifd:any):void; toRGBA8(ifd:any):Uint8Array };
  export default UTIF;
}
