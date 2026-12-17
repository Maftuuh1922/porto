import {release,portal,fragments,aura} from './rift'
// Prerendered directly from the approved Atlas hand. No WebGL required here.
const frames:HTMLImageElement[][]=[[],[]]
async function load(index:number){
 await Promise.all(frames.map(async (row,side)=>{
  const image=new Image(); image.src=`/art/hero/${side}-${index}.webp`
  await image.decode();row[index]=image
 }))
}
export async function prepare(){
 await load(16)
 void (async()=>{for(let i=0;i<9;i++)await Promise.all([i,i+9,i+18,i+27].filter(j=>j!==16).map(load))})().catch(()=>{})
}
// Only retain recent print plates. Their alpha channel matches the rig.
const cache=new Map<string,HTMLImageElement>()
function plate(mode:string,side:number,index:number){
 const key=`${mode}-${side}-${index}`
 let image=cache.get(key)
 if(!image){
  image=new Image();image.src=`/art/hero/${key}.webp`
  if(cache.size>=26)cache.delete(cache.keys().next().value!)
  cache.set(key,image)
 }
 return image.complete&&image.naturalWidth?image:null
}
export function drawPalms(ctx:CanvasRenderingContext2D,size:number,t:number,grip:number,away:number,still=false,code=0){
 for(let side=0;side<2;side++){
  const phase=t*1.26+.96*side
  const u=still?1:Math.min(1,Math.max(0,(t-2.62)/1.4)),hold=u*u*(3-2*u)
  const pose=Math.min(34,6+hold*((side?20:17)+(side?6:7)*Math.sin(phase)+grip*2))
  const i=Math.floor(pose),row=frames[side],a=row[i]||row[16],b=row[i+1]||a
  ctx.save();ctx.scale(size/600,size/600);ctx.rotate(side*Math.PI)
  ctx.translate(12+hold*(side?(-13):4),-174-hold*(side?(-4+1.8*(pose-28)):(25+.6*(pose-26)))+Math.sin(phase)*1.4-away*115)
  ctx.rotate(-1.4+hold*(side?.02:-.20)+.026*Math.sin(phase-.45))
  ctx.scale(.88,.88)
  const clock=t+side*2.3
  const age=still?8:Math.max(0,t-.12-side*.14)
  const slit=Math.min(1,age/.62), stretch=1-(1-slit)**3
  const widening=Math.min(1,Math.max(0,(age-.29)/.91))
  const radius=widening*widening*(3-2*widening)
  const drawGate=(front:boolean)=>{
   if(age<=0)return
   ctx.save();ctx.translate(13,109);ctx.rotate(-.23)
   ctx.scale(.01+.99*stretch+.056*Math.sin(Math.PI*radius),.03+.97*radius)
   ctx.rotate(.23);ctx.translate(-13,-109)
   portal(ctx,clock,Math.min(1,age*7)*(1-away),front)
   ctx.restore()
  }
  drawGate(false)
  release(ctx,age-1.01,1-away)
  const progress=still?1:Math.min(1,Math.max(0,(t-1.63-side*.24)/1.82))
  if(!progress){drawGate(true);ctx.restore();continue}
  const emerge=progress*progress*(3-2*progress)

  ctx.save()
  ctx.beginPath();ctx.translate(13,109);ctx.rotate(-.23)
  ctx.moveTo(-83,0);ctx.lineTo(-83,-16);ctx.lineTo(-240,-55);ctx.lineTo(-240,-390);ctx.lineTo(240,-390);ctx.lineTo(240,-55);ctx.lineTo(83,-16);ctx.lineTo(83,0);ctx.ellipse(0,0,83,41,0,0,Math.PI);ctx.closePath();ctx.clip()
  ctx.rotate(.23);ctx.translate(-13,-109+385*(1-emerge))
  const fade=(1-away)*Math.min(1,emerge*2.4)
  aura(ctx,a,clock,fade*(1-pose+i))
  aura(ctx,b,clock,fade*(pose-i))
  ctx.globalAlpha=(1-away)*(1-code*.49);ctx.drawImage(a,-140,-217,280,434)
  if(a!==b){ctx.globalAlpha=(1-away)*(pose-i)*(1-code*.49);ctx.drawImage(b,-140,-217,280,434)}
  const index=Math.round(pose)
  if(!still&&code>.01){plate('code',side,Math.min(35,index+1));plate('code',side,Math.max(10,index-1))}
  if(!still){
   const dust=plate('dust',side,index),glyphs=code>.01?plate('code',side,Math.max(10,index)):null
   if(dust){ctx.globalAlpha=(1-away)*(.93-.64*code);ctx.drawImage(dust,-140,-217,280,434)}
   if(glyphs){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=code*(1-away);ctx.drawImage(glyphs,-140,-217,280,434)}
  }
  fragments(ctx,a,clock,(1-away)*emerge)
  ctx.restore()
  drawGate(true)
  ctx.restore()
 }
}