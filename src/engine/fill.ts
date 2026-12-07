export function floodFill(image:ImageData,x:number,y:number,color:string,tolerance=10):boolean{
  const {width:w,height:h,data}=image;x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=w||y>=h)return false;
  const hex=color.replace('#',''),fill=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16),255],start=(y*w+x)*4,target=[data[start],data[start+1],data[start+2],data[start+3]];
  if(target.every((v,i)=>v===fill[i]))return false;
  const visited=new Uint8Array(w*h),stack=[y*w+x];while(stack.length){const p=stack.pop()!;if(p<0||p>=w*h||visited[p])continue;visited[p]=1;const i=p*4;if(Math.abs(data[i]-target[0])>tolerance||Math.abs(data[i+1]-target[1])>tolerance||Math.abs(data[i+2]-target[2])>tolerance||Math.abs(data[i+3]-target[3])>tolerance)continue;
    data[i]=fill[0];data[i+1]=fill[1];data[i+2]=fill[2];data[i+3]=fill[3];const px=p%w,py=Math.floor(p/w);if(px>0)stack.push(p-1);if(px<w-1)stack.push(p+1);if(py>0)stack.push(p-w);if(py<h-1)stack.push(p+w);
  }return true;
}
