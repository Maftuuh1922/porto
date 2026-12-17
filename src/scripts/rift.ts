type Brush=CanvasRenderingContext2D
const tau=2*Math.PI
const dust=Array.from({length:590},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
// Keep dust in hand coordinates. Sample the alpha silhouette once per pose.
const maps=new WeakMap<HTMLImageElement,Uint8ClampedArray>()
const mask=document.createElement('canvas');mask.width=140;mask.height=217
const pen=mask.getContext('2d',{willReadFrequently:true})!
// Emit glyphs along the actual skin boundary. Match samples across
// adjacent rendered poses to avoid popping while the fingers curl.
const contours=new WeakMap<HTMLImageElement,number[][]>()
function edge(img:HTMLImageElement){
 const cached=contours.get(img);if(cached)return cached
 pen.clearRect(0,0,140,217);pen.drawImage(img,0,0,140,217)
 const rgba=pen.getImageData(0,0,140,217).data
 const alpha=(x:number,y:number)=>rgba[(y*140+x)*4+3]
 const points:number[][]=[]
 for(let y=2;y<160;y++)for(let x=2;x<138;x++){
  if(alpha(x,y)<120)continue
  const nx=alpha(x-1,y)-alpha(x+1,y),ny=alpha(x,y-1)-alpha(x,y+1)
  if(Math.hypot(nx,ny)<105)continue
  const dx=alpha(x-2,y)-alpha(x+2,y),dy=alpha(x,y-2)-alpha(x,y+2)
  const length=Math.hypot(dx,dy)||1
  points.push([2*x-140,2*y-217,dx/length,dy/length])
 }
 contours.set(img,points);return points
}
export function aura(c:Brush,img:HTMLImageElement,t:number,strength:number){
 if(strength<=.01)return
 const points=edge(img);if(!points.length)return
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<points.length;i+=2){
  const [x,y,nx,ny]=points[i], [u,b,d,k]=dust[i%dust.length]
  const pulse=.5+.5*Math.sin(t*2.8+y*.06+x*.043)
  const life=(k+t*(.21+.16*d))%1
  const reach=2+life*(15+30*u)+4*pulse
  const wave=Math.sin(t*2+x*.05+y*.08)*life*8
  const X=x+nx*reach-ny*wave,Y=y+ny*reach+nx*wave-8*life
  const index=Math.floor((b*11+t*1.24)%11),size=6.3+4.1*d
  c.globalAlpha=Math.min(1,strength*1.65*(1-life)**1.08*(.7+.3*pulse))
  c.drawImage(strip,index*20,(d>.68?3:2)*28,20,28,X-size/2,Y-size*.7,size,size*1.4)
  if(i%4===0){
   c.globalAlpha=strength*(.42+.43*pulse)
   c.drawImage(strip,Math.floor((u*7+t*.9)%7)*20,56,20,28,x+nx*3-2,y+ny*3-3,5.6,7.8)
  }
 }
 c.restore()
}
export function fragments(c:Brush,img:HTMLImageElement,t:number,weight:number){
 let pixels=maps.get(img)
 if(!pixels){pen.clearRect(0,0,140,217);pen.drawImage(img,0,0,140,217);pixels=pen.getImageData(0,0,140,217).data;maps.set(img,pixels)}
 c.save();c.globalCompositeOperation='lighter'
 for(const [a,b,d,k] of dust){
  const u=Math.floor(a*140),v=Math.floor(b*217),idx=4*(v*140+u)
  if(pixels[idx+3]<70)continue
  const life=(k+t*(.31+.25*d))%1
  const r=.65+d*1.65
  c.globalAlpha=weight*Math.sin(life*Math.PI)*.94;c.fillStyle=d>.36?'#ffdfa2':'#fff8ee'
  c.drawImage(strip,Math.floor(d*10)*20,84,20,28,2*u-140+Math.sin(k*48+t)*life*17,2*v-217-life*life*39,3*r,4*r)
 }
 c.restore()
}
// A finite shock front, distinct from the steady orbiting sparks.
export function release(c:Brush,age:number,weight:number){
 if(age<=0||age>1.48)return
 c.save();c.translate(13,109);c.globalCompositeOperation='lighter'
 const flare=Math.exp(-age*6.8),radius=65+115*(1-Math.exp(-age*4))
 const bloom=c.createRadialGradient(0,0,0,0,0,180)
 bloom.addColorStop(0,'#ffebbd');bloom.addColorStop(.42,'#ff7a1b');bloom.addColorStop(1,'#ff3d0000')
 c.globalAlpha=weight*flare*.72;c.fillStyle=bloom;c.fillRect(-180,-180,360,360)
 c.strokeStyle='#ffbd71';c.lineWidth=1.4;c.globalAlpha=weight*Math.exp(-age*4);c.beginPath();c.ellipse(0,0,radius*.71,radius,-.34,0,tau);c.stroke()
 for(const [a,d,k,h] of dust){
  const life=(age-.073*h)/(.56+.84*k)
  if(life<0||life>1)continue
  const angle=tau*a+.18*life,dx=Math.cos(angle),dy=Math.sin(angle)
  const reach=(1-(1-life)**3)*(39+150*d*d),x=dx*(38+reach),y=dy*(79+reach)+life*life*26
  const len=(1-life)**4*(2+24*d)
  c.globalAlpha=weight*(1-life)**1.65
  if(h>.82){c.drawImage(strip,Math.floor(10*k)*20,56,20,28,x,y,6,8);continue}
  c.strokeStyle=h>.37?'#ffba57':'#fff3d4';c.lineWidth=.65+1.42*k
  c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*len,y+dy*len);c.stroke()
 }
 c.restore()
}
export function portal(c:Brush,t:number,weight:number,front:boolean){
 c.save();c.translate(13,109);c.rotate(-.23)
 const R=82+2*Math.cos(t*1.7)
 if(!front){
  c.scale(1,.55)
  const halo=c.createRadialGradient(0,0,0,0,0,161)
  for(const [stop,col] of [[0,'#05030c'],[.31,'#100913'],[.44,'#903617'],[.51,'#ffaf54'],[.55,'#ad4d1e99'],[.68,'#8a270f55'],[1,'#ba471000']] as const)halo.addColorStop(stop,col)
  c.fillStyle=halo;c.globalAlpha=weight;c.fillRect(-162,-162,324,324);c.scale(1,1/.55)
 }
 c.globalCompositeOperation='lighter'
 for(let j=0;j<12;j++){
  c.beginPath()
  for(let i=0;i<=96;i++){
   const a=Math.PI*(i/96+(front?0:1)),r=R+3*Math.sin(a*4-t*2+j*.62)+1.4*Math.sin(a*15+t+j)+j*.87
   c.lineTo(r*Math.cos(a),r*.48*Math.sin(a)+2*Math.sin(3*a+t+j*.38))
  }
  c.strokeStyle=j%3?'#ff8739':'#ffd795';c.lineWidth=j===4?1.45:.64;c.globalAlpha=weight*(j===4?.95:.48);c.stroke()
 }
 for(const [u,b,d,k] of dust){
  const a=tau*u+t*(.44+d*.66),sn=Math.sin(a)
  if((sn>0)!==front)continue
  const life=(b+t*(.25+k*.3))%1,r=R+5+life*life*80*d
  const x=r*Math.cos(a),y=.48*r*sn-life*life*(k-.33)*132
  c.globalAlpha=weight*(1-life)*(.55+.45*Math.cos(k*32+5*t));c.fillStyle=d>.7?'#ffedbf':'#ff9541'
  c.fillRect(x,y,1.2+d,1+3*k*life)
 }
 c.restore()
}
// Cache a glyph strip so the animation only blits the visible characters.
const ramp='.:;=+*ox%#@';export const strip=document.createElement('canvas')
strip.width=20*ramp.length;strip.height=28*4
const brush=strip.getContext('2d')!;brush.font='bold 26px monospace';brush.textAlign='center';brush.textBaseline='middle'
;['#b05730','#ffab57','#ffdc9a','#fff9e9'].forEach((col,row)=>{brush.fillStyle=col;[...ramp].forEach((s,i)=>brush.fillText(s,i*20+10,row*28+14))})
// Two images of the same accretion flow: a broad arch above the shadow
// and a compressed, inverted reflection below. Cache the bloom at 3x.
const bloom=document.createElement('canvas')
bloom.width=1470;bloom.height=660
const lens=bloom.getContext('2d')!,pixels=lens.createImageData(bloom.width,bloom.height)
const exp=Math.exp,abs=Math.abs
function arch(x:number){return Math.sqrt(Math.max(0,1-(x/87)**2))**2.4}
function line(x:number){return 4+13*exp(-x*x/6400)}
for(let j=0;j<bloom.height;j++)for(let i=0;i<bloom.width;i++){
 const x=i/3-245,y=j/3-110,r=Math.hypot(x,y),u=abs(x),k=4*(j*bloom.width+i)
 const side=1-.42*Math.tanh(x/56),curve=arch(x),belt=abs(y-line(x)),width=1.8+u*.018
 const arc=Math.abs(y+56*curve),echo=Math.abs(y-48*curve),edge=abs(r-44)
 const gas=exp(-u*u/17800)*(1.68*exp(-belt/width)+.45*exp(-belt/11)+.13*exp(-belt/24))
 const glow=(r<42?0:side*(1.32*exp(-edge/2.4)+.38*exp(-edge/11)+.16*exp(-edge/25)+(.92*exp(-arc/5)+.23*exp(-arc/14)+.44*exp(-echo/3))*curve))
 const v=(glow+gas*side)*Math.min(1,Math.max(0,(240-u)/45))*Math.min(1,(110-abs(y))/34)
 pixels.data[k]=v*257;pixels.data[k+1]=Math.pow(v,1.48)*130;pixels.data[k+2]=Math.pow(v,2)*60;pixels.data[k+3]=255
}
lens.putImageData(pixels,0,0)
const bands=Array.from({length:21},(_,j)=>{
 const path:number[]=[]
 for(let x=-239;x<=239;x++){
  const f=j<8?j-3:j<13?j-10:j-16
  const y=j<8?-(56+f*3.4)*arch(x)+f*1.7:j<13?(48+f*1.65)*arch(x)+f*1.4:line(x)+f*(2.14+.009*abs(x))
  path.push(y)
 }
 return path
})
import {stellar} from './stellar'
export function singularity(c:Brush,scale:number,t:number,tilt:number,star=0){
 c.save();c.scale(scale,scale);c.rotate(tilt);c.globalAlpha=1
 c.fillStyle='#000';c.beginPath();c.arc(0,0,43.8,0,tau);c.fill()
 c.globalCompositeOperation='lighter';c.globalAlpha=.84+.05*Math.sin(t*1.6);c.drawImage(bloom,-245,-110,490,220)
 if(star>0){c.save();c.rotate(-tilt*.83);stellar(c,t,star);c.restore()}
 // Continuous material flow, with slower speeds on the outer lanes.
 bands.forEach((path,j)=>{
  const front=j>=13,back=j<8,mid=back?3:front?16:10,f=abs(mid-j)
  const speed=(front?1:-1)*(39-f*5+j%3*2.1),spacing=4.25
  const offset=(t*speed+j*1.75)%spacing
  for(let n=-54;n<=54;n++){
   const x=n*spacing+offset,u=abs(x),idx=Math.floor(x+239),y=path[idx]+(path[idx+1]-path[idx])*(x+239-idx)
   if(!front&&(x*x+y*y<44*44||u>201))continue
   const w=(front?1:back?.93:.61)*Math.max(0,1-(u/234)**1.5)*(1-.16*f)*(1-.29*Math.tanh(x/52))
   const a=.78+.21*Math.cos(x*.063-t*speed*.063+j*1.4)+.12*Math.sin(x*.27-t*speed*.27+j)
   const intensity=w*a;if(intensity<.045)continue
   const glyph=Math.min(10,Math.floor(1+intensity*8+1.35*Math.cos(x*.7+j*9-t*speed*.7)))
   c.globalAlpha=Math.min(.98,intensity*1.48)
   c.drawImage(strip,Math.max(0,glyph)*20,Math.min(3,Math.floor(intensity*4))*28,20,28,x-2.5,y-3.35,5,6.7)
  }
 })
 for(let j=0;j<3;j++){
  const radius=44+j*3
  for(let i=0;i<64;i++){
   const theta=i*tau/64+t*(.68-j*.12),x=Math.cos(theta)*radius,y=Math.sin(theta)*radius
   c.globalAlpha=(.95-j*.26)*(.77+.23*Math.sin(theta*4-4*t))
   c.drawImage(strip,(i*7%8+3)*20,(3-j)*28,20,28,x-2.25,y-3,4.5,6)
  }
 }
 c.globalAlpha=.8;c.strokeStyle='#fff4cc';c.lineWidth=1.05;c.beginPath();c.arc(0,0,43.1,0,tau);c.stroke()
 c.restore()
}