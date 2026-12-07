import { describe, expect, it } from 'vitest';
import { moveTextBox, wrapText } from './textLayout';

const measure=(value:string)=>value.length*10;

describe('movable text boxes',()=>{
  it('moves by the drag delta without changing the box size',()=>{
    expect(moveTextBox({x:20,y:30,w:100,h:40},15,-8,200,100)).toEqual({x:35,y:22,w:100,h:40});
  });
  it('clamps the box to the document bounds',()=>{
    expect(moveTextBox({x:10,y:10,w:60,h:30},200,200,100,80)).toEqual({x:40,y:50,w:60,h:30});
    expect(moveTextBox({x:10,y:10,w:60,h:30},-200,-200,100,80)).toEqual({x:0,y:0,w:60,h:30});
  });
});

describe('bounded text layout',()=>{
  it('wraps at word boundaries and preserves explicit blank lines',()=>{
    expect(wrapText('red blue\n\ngreen',50,measure)).toEqual(['red','blue','','green']);
  });
  it('breaks a single long word into measured chunks rather than overflowing',()=>{
    expect(wrapText('abcdefghijkl',40,measure)).toEqual(['abcd','efgh','ijkl']);
  });
});
