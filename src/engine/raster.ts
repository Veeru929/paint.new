export type Snapshot = { width: number; height: number; pixels: ImageData };

export function makeSnapshot(canvas: HTMLCanvasElement): Snapshot {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas is unavailable');
  return { width: canvas.width, height: canvas.height, pixels: ctx.getImageData(0, 0, canvas.width, canvas.height) };
}

export function restoreSnapshot(canvas: HTMLCanvasElement, snapshot: Snapshot) {
  canvas.width = snapshot.width; canvas.height = snapshot.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.putImageData(snapshot.pixels, 0, 0);
}

export function cropSnapshot(snapshot: Snapshot, x: number, y: number, width: number, height: number): Snapshot {
  const left = Math.max(0, Math.floor(x)), top = Math.max(0, Math.floor(y));
  const right = Math.min(snapshot.width, Math.ceil(x + width)), bottom = Math.min(snapshot.height, Math.ceil(y + height));
  if (right <= left || bottom <= top) throw new Error('The crop area is empty.');
  const pixels = new ImageData(right - left, bottom - top);
  for (let row = 0; row < pixels.height; row++) {
    const from = ((top + row) * snapshot.width + left) * 4;
    pixels.data.set(snapshot.pixels.data.subarray(from, from + pixels.width * 4), row * pixels.width * 4);
  }
  return { width: pixels.width, height: pixels.height, pixels };
}

export function transformSnapshot(snapshot: Snapshot, mode: 'rotate-right' | 'rotate-left' | 'rotate-180' | 'flip-h' | 'flip-v'): Snapshot {
  const quarter = mode === 'rotate-right' || mode === 'rotate-left';
  const width = quarter ? snapshot.height : snapshot.width;
  const height = quarter ? snapshot.width : snapshot.height;
  const out = new ImageData(width, height);
  for (let y = 0; y < snapshot.height; y++) for (let x = 0; x < snapshot.width; x++) {
    let dx = x, dy = y;
    if (mode === 'rotate-right') { dx = snapshot.height - 1 - y; dy = x; }
    if (mode === 'rotate-left') { dx = y; dy = snapshot.width - 1 - x; }
    if (mode === 'rotate-180') { dx = snapshot.width - 1 - x; dy = snapshot.height - 1 - y; }
    if (mode === 'flip-h') dx = snapshot.width - 1 - x;
    if (mode === 'flip-v') dy = snapshot.height - 1 - y;
    const si = (y * snapshot.width + x) * 4, di = (dy * width + dx) * 4;
    out.data.set(snapshot.pixels.data.subarray(si, si + 4), di);
  }
  return { width, height, pixels: out };
}

export class History {
  private undoStack: Snapshot[] = [];
  private redoStack: Snapshot[] = [];
  constructor(private limit = 20) {}
  push(snapshot: Snapshot) {
    this.undoStack.push(snapshot);
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack = [];
  }
  undo(current: Snapshot): Snapshot | undefined {
    const prev = this.undoStack.pop();
    if (!prev) return;
    this.redoStack.push(current);
    return prev;
  }
  redo(current: Snapshot): Snapshot | undefined {
    const next = this.redoStack.pop();
    if (!next) return;
    this.undoStack.push(current);
    return next;
  }
  get canUndo() { return this.undoStack.length > 0; }
  get canRedo() { return this.redoStack.length > 0; }
  clear() { this.undoStack = []; this.redoStack = []; }
}

export function downloadCanvas(canvas: HTMLCanvasElement, type: string, filename: string, quality = 0.92) {
  return new Promise<void>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) { reject(new Error(`Could not encode ${type}.`)); return; }
      if (blob.type !== type) { reject(new Error(`This browser could not produce a valid ${type} file.`)); return; }
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = filename; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, type, quality);
  });
}
