// Original procedural notebook covers, drawn at pixel resolution.
function landscape(mode){
 const el=document.querySelector('canvas'),ctx=el.getContext('2d'),w=el.width=960,h=el.height=212
 const sea=mode==='Coast',dusk=mode==='Dusk'
 let seed=sea?67:101
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const lut=Array.from({length:4096},random)
 function smooth(x){const i=Math.floor(x),t=x-i;return lut[i&4095]*(1-t)+lut[(i+1)&4095]*t}
 const terrain=x=>smooth(x)*.52+smooth(x*2.1)*.28+smooth(x*4.3)*.11+smooth(x*9)*.055+smooth(x*22)*.035
 const img=ctx.createImageData(w,h),p=img.data
 const ordered=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
 const sx=dusk?365:633,sy=sea?78:63
 for(let x=0;x<w;x++){
  const u=x/w,edge=Math.abs(u-.55)*2
  let layers=Array.from({length:5},(_,i)=>100+19*i-52*edge+(terrain(u*9+i*83)-.5)*86+Math.sin(10*u+i*2)*16)
  for(let y=0;y<h;y++){
   const v=y/h,t=(ordered[(y%4)*4+x%4]+.5)/16
   const r=Math.hypot(x-sx,y-sy)
   const cloud=terrain(u*6+v*2)*.25+terrain(v*10-u*4+smooth(x/48)*.3)*.48
   let a=.06+v*.78+cloud-.3+.45*Math.exp(-r/110)
   if(r<31)a=1
   if(!sea||edge>.64)for(let j=0;j<5;j++)if(y>layers[j])a=.47-j*.114+(y-layers[j])*.003
   if(y>153){
    const ripple=smooth(x/14+60*y)*.43+smooth(y)*.57
    a=.17+.18*ripple+.6*Math.exp(-Math.abs(x-sx)/(32+(y-153)*1.2))*ripple-.23*edge
    if(sea)a+=.09
   }
   const shade=Math.max(0,Math.min(1,Math.floor(a*4+t*.73+random()*.27)/4))
   const k=(y*w+x)*4
   p[k]=12+shade*(dusk?243:sea?168:208)
   p[k+1]=16+shade*(dusk?179:sea?222:218)
   p[k+2]=21+shade*(dusk?125:sea?230:225)
   p[k+3]=255
  }
 }
 ctx.putImageData(img,0,0)
 ctx.fillStyle='#0b0e11'
 for(let x=0;x<w;x++){
  const edge=Math.abs(x/w-.55)*2
  let y=230-94*edge**3+terrain(x/80)*44
  if(sea)y+=40
  const height=(8+random()**5*83)*edge**2
  ctx.fillRect(x,y,1,230)
  if(!sea&&random()<.43){
   ctx.fillRect(x,y-height,1,height+3)
   for(let j=2;j<height;j++){let r=j*(.03+random()*.15);ctx.fillRect(Math.round(x-r),Math.floor(y-height+j),Math.round(r*2),1)}
  }
 }
 ctx.strokeStyle='#13181e';ctx.lineWidth=1.6
 for(const [x,y,s] of [[452,39,9],[473,53,7],[494,46,5],[433,51,5],[516,37,4]]){
  ctx.beginPath();ctx.moveTo(x-s,y-3);ctx.quadraticCurveTo(x-2,y-3,x,y+1);ctx.quadraticCurveTo(x+3,y-4,x+s,y-4);ctx.stroke()
 }
}
// Subtle Dock magnification adapted from the existing Apotheosis interface.
function dockMotion(dock){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 dock.onpointermove=e=>{
  for(const b of dock.querySelectorAll('button')){
   const r=b.getBoundingClientRect(),distance=Math.min(1,Math.abs(e.clientX-r.left-r.width/2)/64)
   b.style.setProperty('--lift',Math.cos(distance*Math.PI/2)**2)
  }
 }
 dock.onpointerleave=()=>dock.querySelectorAll('button').forEach(b=>b.style.removeProperty('--lift'))
}
function desert(){
 const canvas=document.querySelector('canvas'),w=canvas.width=960,h=canvas.height=218,ctx=canvas.getContext('2d')
 let seed=233
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const b=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],img=ctx.createImageData(w,h)
 const colors=[[15,15,16],[42,33,28],[81,57,39],[139,91,51],[202,143,82],[247,195,127],[255,231,182]]
 for(let x=0;x<w;x++)for(let y=0;y<h;y++){
  const r=Math.hypot(x-683,y-76),v=y/h
  let a=.04+v*.82+.32*Math.exp(-r/215)+.028*Math.sin(y/5+x/75)+.024*Math.cos(y/3-x/66)
  if(r<44)a=1
  if(y>145+6*Math.sin(x/50)+3*Math.sin(x/15)+rnd()*2)a=.37
  for(let [px,py,size,tone] of [[810,99,64,.38],[550,75,95,.22],[352,27,148,.08],[166,112,64,.15]]){
   const dx=(x-px)/(size*1.27),dy=(y-py)/size
   if(Math.abs(dx)<dy&&dy<1.2)a=tone+(dx>dy*.32?.31:0)+.09*dy+.018*Math.cos(y*1.4)
  }
  if(y>159+7*Math.cos(x/70)+6*Math.sin(x/102))a=.41+.045*Math.cos(x/60+y/4)
  if(y>176+9*Math.sin(x/110)+14*Math.cos(x/60))a=.19
  if(y>194+8*Math.cos(x/55)-28*Math.pow(Math.abs(x-480)/480,3))a=.013
  const k=4*(y*w+x),shade=Math.min(6,Math.floor(a*6+(b[x%4+4*(y%4)]+.5)/20+rnd()*.2))
  img.data.set([...colors[shade],255],k)
 }
 ctx.putImageData(img,0,0)
 ctx.strokeStyle='#181412';ctx.fillStyle='#181412'
 for(const [x,y,s] of [[53,194,1.2],[84,191,.8],[122,195,.54],[904,183,1.1],[937,182,.77],[850,175,.47]]){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s)
 ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(-2,-40,10,-87);ctx.quadraticCurveTo(1,-44,4,0);ctx.fill()
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8,len=21+rnd()*26;ctx.beginPath();ctx.moveTo(10,-85)
 ctx.quadraticCurveTo(10+len*.7*Math.cos(a),-108+len*.7*Math.sin(a),10+len*Math.cos(a),-84+len*.62*Math.sin(a))
 ctx.quadraticCurveTo(10+len*.7*Math.cos(a),-97+len*.7*Math.sin(a),10,-85);ctx.fill()
 }
 ctx.restore()
 }
 for(let x of [487,506,514,540,435]){
 const y=40+rnd()*28;ctx.beginPath();ctx.moveTo(x-6,y-3);ctx.lineTo(x,y);ctx.lineTo(x+6,y-4);ctx.stroke()
 }
}
