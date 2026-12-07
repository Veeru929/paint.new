import UTIF from 'utif';

export async function decodeTiff(file:File):Promise<ImageData>{
  const buffer=await file.arrayBuffer(),ifds=UTIF.decode(buffer);if(!ifds.length)throw new Error('TIFF contains no image pages.');const ifd=ifds[0];UTIF.decodeImage(buffer,ifd);const rgba=UTIF.toRGBA8(ifd),w=Number(ifd.width),h=Number(ifd.height);if(!w||!h||w*h>48_000_000)throw new Error('TIFF dimensions are invalid or exceed the 48 megapixel limit.');return new ImageData(new Uint8ClampedArray(rgba),w,h);
}
