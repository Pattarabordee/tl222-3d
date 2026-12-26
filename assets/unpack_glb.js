function b64(t){const s=atob(t),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a}
function column(u,x,m,n,W,A,a,S,g){ // แยกฟังก์ชันและใช้เลขจำนวนเต็มล้วน ให้ JIT ทำงานเร็ว
const b=x+m,c=W>2?b+m:-1,d=W>3?c+m:-1;let s=0;for(let e=0,t=a;e<n;e++,t+=S){let z=u[x+e]|u[b+e]<<8;if(c>=0)z|=u[c+e]<<16;if(d>=0)z|=u[d+e]<<24;s=s+(z>>>1^-(z&1))|0;A[t]=s*g}}
function unpack(ab){ // คู่กับ slim.py: คืน GLB จากข้อมูลที่ถอด base64 แล้ว
const u=new Uint8Array(ab),d=new DataView(ab),h=d.getUint32(0,true),jn=d.getUint32(4,true),tx=new TextDecoder(),F=JSON.parse(tx.decode(u.subarray(8,8+h))),js=u.subarray(8+h,8+h+jn),V=JSON.parse(tx.decode(js)).bufferViews;let p=8+h+jn;
const L=V.length?V[V.length-1].byteOffset+V[V.length-1].byteLength:0,B=L+3&~3,o=new ArrayBuffer(28+jn+B),w=new DataView(o),q=new Uint8Array(o),b0=28+jn;[0x46546c67,2,28+jn+B,jn,0x4e4f534a].forEach((v,i)=>w.setUint32(i*4,v,true));q.set(js,20);w.setUint32(20+jn,B,true);w.setUint32(24+jn,0x4e4942,true);
V.forEach((v,i)=>{const at=b0+v.byteOffset,f=F[i];if(!f){q.set(u.subarray(p,p+v.byteLength),at);p+=v.byteLength;return}
const[k,c,W]=f,S=k==='N'?4:c,A=new({N:Int8Array,H:Uint16Array,I:Uint32Array,F:Float32Array})[k](o,at,v.byteLength/({N:1,H:2,I:4,F:4})[k]),n=A.length/S,m=n*c,g=k==='F'?1/4096:1;
for(let a=0;a<c;a++)column(u,p+a*n,m,n,W,A,a,S,g);p+=m*W});return o}
