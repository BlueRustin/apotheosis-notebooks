const $=s=>document.querySelector(s),E=$('#editor'),T=$('#title'),D=$('#drawer'),M=$('#modal'),P=$('#panel'),inside=$('#inside')
const paths={
 folder:'M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z',x:'M6 6l12 12M6 18L18 6',plus:'M4 12h16M12 4v16',more:'M4 12h.1M12 12h.1M20 12h.1',next:'M9 6l6 6-6 6',down:'M7 10l5 5 5-5',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',focus:'M9 4H4v5 M15 4h5v5 M4 15v5h5 M15 20h5v-5',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',photo:'M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6M11 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 pen:'M3 21h12M4 18l3-3m-1-2 11-11 5 5-11 11z',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',import:'M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5',
 bold:'M6 4h8a4 4 0 0 1 0 8H6zm0 8h9a4 4 0 0 1 0 8H6z',italic:'M10 4h9M5 20h9M14 4l-5 16',underline:'M6 4v7a6 6 0 0 0 12 0V4M4 21h16',bullet:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 number:'M10 5h11M10 12h11M10 19h11M3 5l2-1v5M3 15q3-3 3 0l-3 4h4',quote:'M4 6h6v7l-5 5 2-6H4zM14 6h6v7l-5 5 2-6h-3z',
 undo:'M8 4l-5 5 5 5M3 9h11a6 6 0 0 1 0 12h-4',redo:'M16 4l5 5-5 5M21 9H10a6 6 0 0 0 0 12h4',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',print:'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6z',copy:'M8 8h12v13H8zM4 16V3h11',
 link:'M9 15l6-6M8 10l-3 3a4.24 4.24 0 0 0 6 6l3-3M10 8l3-3a4.24 4.24 0 1 1 6 6l-3 3',list:'M4 5h16M4 12h11M4 19h14'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
for(const b of document.querySelectorAll('[data-icon]')){b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));if(b.title)b.setAttribute('aria-label',b.title)}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const uid=()=>crypto.randomUUID(),nameOf=n=>n.title.trim()||'Untitled',plain=s=>{const d=document.createElement('div');d.innerHTML=s;return d.textContent}
let db,all=[],note,range,tab='All',timer,flash,writing=Promise.resolve(),version=0
function toast(msg){$('#toast').textContent=msg;$('#toast').hidden=false;clearTimeout(flash);flash=setTimeout(()=>$('#toast').hidden=true,3100)}
function persist(...rows){
 const structure=structuredClone(folders),changes=structuredClone(rows),v=++version
 $('#status').textContent='Saving…'
 writing=writing.then(()=>new Promise((ok,fail)=>{
  const tx=db.transaction(['notes','library'],'readwrite');tx.objectStore('library').put(structure,'folders')
  tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)
  for(let r of changes)tx.objectStore('notes').put(r)
 })).then(()=>{if(v===version)$('#status').textContent='Saved'}).catch(()=>{$('#status').textContent='Save failed';toast('Storage unavailable. Export a backup before closing.')})
 return writing
}
function sync(){
 if(!note||document.body.classList.contains('recalling'))return
 clearTimeout(timer)
 note.html=E.innerHTML;note.title=T.value;note.updated=Date.now()
 persist(note)
}
function schedule(){
 $('#status').textContent='Saving…';clearTimeout(timer);timer=setTimeout(sync,240);metrics()
}
function flush(){if(note&&(E.innerHTML!==note.html||note.title!==T.value))sync()}
window.addEventListener('pagehide',flush)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
function resize(){T.style.height='0';T.style.height=T.scrollHeight+2+'px'}
window.addEventListener('resize',resize)
const marks=root=>[...root.querySelectorAll('mark,b,strong,span[style*="background-color"]')].filter(x=>x.textContent.trim()&&!x.parentElement.closest('mark,b,strong,span[style*="background-color"]')&&x.style.backgroundColor!=='transparent')
function metrics(){
 const text=E.innerText.trim(),words=text?text.split(/\s+/).length:0
 $('#words').textContent=words+' words · '+Math.max(1,Math.ceil(words/200))+' min read'
 $('#review').innerHTML=icon('pen')+marks(E).length+(marks(E).length===1?' keyword':' keywords')
}
function cover(){
 $('#cover').hidden=!note.cover
 if(note.cover==='Egypt')desert();else if(note.cover)landscape(note.cover)
}
function neighbors(){
 const box=$('#neighbors')
 box.replaceChildren()
 const pages=here(note.folder)
 const i=pages.indexOf(note)
 for(const [neighbor,label] of [[pages[i-1],'Previous'],[pages[i+1],'Next']]){
  const b=document.createElement('button');b.hidden=!neighbor
  if(neighbor){
   b.innerHTML='<small>'+label+'</small>'+esc(nameOf(neighbor))
   b.onclick=()=>show(neighbor)
  }
  box.append(b)
 }
}
function trail(){
 neighbors()
 $('#move').innerHTML=icon('book')+(pathOf(note.folder).map(esc).join(icon('next'))||'Library')
 $('#star').classList.toggle('on',!!note.favorite)
}
function show(n){
 stopRecall();exitReader(false);
 flush();D.close();M.close();P.hidden=true;range=null;note=n
 $('main').hidden=false;T.value=n.title;E.innerHTML=n.html
 trail();cover();metrics();resize();window.scrollTo(0,0)
 try{localStorage.setItem('apotheosis-folders-current',n.id)}catch{}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('main').animate([{opacity:.35,transform:'translateY(5px)'},{}],{duration:260})
}
function make(data={}){
 const n={title:'',html:'',subject:note?.subject||'English',book:note?.book||'Class notes',...data,id:uid(),updated:Date.now(),trashed:false}
 assign(n,data.folder??note?.folder??'');all.unshift(n);persist(n);show(n);T.focus();T.select()
}
async function init(){
 try{
 db=await new Promise((ok,no)=>{
  let req=indexedDB.open('ApotheosisNotesFolders',1)
  req.onupgradeneeded=()=>{req.result.createObjectStore('notes',{keyPath:'id'});req.result.createObjectStore('library')}
  req.onsuccess=()=>ok(req.result);req.onerror=no
 })
 all=await new Promise((ok,no)=>{let r=db.transaction('notes').objectStore('notes').getAll();r.onsuccess=()=>ok(r.result);r.onerror=no})
 folders=await new Promise((ok,no)=>{let r=db.transaction('library').objectStore('library').get('folders');r.onsuccess=()=>ok(r.result||[]);r.onerror=no})
 if(!all.length){let old=[];try{old=await legacyNotes()}catch{}seed(old);await persist(...all)}
 let last=localStorage.getItem('apotheosis-folders-current')
 let n=all.find(x=>x.id===last&&!x.trashed)||all.find(x=>!x.trashed)
 if(n)show(n);else make()
 }catch{if(!all.length)seed();show(all[0]);$('#status').textContent='Backup required';toast('Browser storage unavailable. Export before closing.')}
}
function modal(title,html){
 P.hidden=true;$('#heading').textContent=title;inside.innerHTML=html;M.showModal()
}
function jumps(elements,title){
 modal(title,elements.length?elements.map((el,i)=>'<button class="jump" data-index="'+i+'"><small>'+esc(el.closest('li,p,blockquote')?.textContent.slice(0,92)||'Section '+(i+1))+'</small>'+esc(el.textContent)+'</button>').join(''):'<small>Bold or highlight text to collect keywords. Add headings for an outline.</small>')
 for(const b of inside.querySelectorAll('.jump'))b.onclick=()=>{M.close();jump(elements[b.dataset.index])}
}
function jump(el){
 el.scrollIntoView({block:'center'});el.animate([{backgroundColor:'#977330'},{}],{duration:1300})
}
function entries(){
 const query=$('#query').value.toLowerCase(),box=$('#entries')
 box.replaceChildren()
 for(const b of document.querySelectorAll('[data-tab]'))b.classList.toggle('on',b.dataset.tab===tab)
 if(directory())return
 const sorted=all.filter(n=>!!n.trashed===(tab==='Trash')&&(tab!=='Favorites'||n.favorite)).sort((a,b)=>(b.updated||0)-(a.updated||0)||a.book.localeCompare(b.book))
 if(query)sorted.sort((a,b)=>Number(nameOf(b).toLowerCase().includes(query))-Number(nameOf(a).toLowerCase().includes(query)))
 for(const n of sorted){
  const doc=document.createElement('div');doc.innerHTML=n.html
  const pieces=tab==='Highlights'?marks(doc):[doc]
  pieces.forEach((part,index)=>{
   const text=part.textContent.replace(/\s+/g,' ').trim()
   if(![text,n.title,n.subject,n.book].join(' ').toLowerCase().includes(query))return
   const item=document.createElement('div');item.className='entry'
   item.innerHTML='<button><small>'+esc(labelOf(n.folder))+'</small>'+esc(nameOf(n))+'<span class="excerpt">'+esc(text.slice(0,130))+'</span></button><button title="'+(n.trashed?'Restore':'Favorite')+'" class="'+(n.favorite&&!n.trashed?'on':'')+'">'+icon(n.trashed?'undo':'star')+'</button>'
   item.firstChild.onclick=()=>{if(n.trashed){n.trashed=false;persist(n)}show(n);if(tab==='Highlights')jump(marks(E)[index])}
   item.lastChild.onclick=()=>{if(n.trashed)n.trashed=false;else n.favorite=!n.favorite;persist(n);trail();entries()}
   box.append(item)
  })
 }
 if(!box.childElementCount)box.innerHTML='<small>No matching notes.</small>'
}
$('#query').oninput=entries;$('#newFolder').onclick=()=>manage()
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;if(tab==='Folders')$('#query').value='';entries()}
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close()
$('#brand').onclick=$('#library').onclick=library
$('#addNote').onclick=()=>make({folder:chosen})
$('#new').onclick=()=>make()
$('#outline').onclick=chapterIndex
$('#study').onclick=startReader
$('#move').onclick=()=>organize()
$('#star').onclick=()=>{note.favorite=!note.favorite;trail();persist(note)}
$('#focus').onclick=()=>document.body.classList.toggle('focus')
$('#review').onclick=()=>jumps(marks(E),'Keywords')
T.oninput=()=>{resize();schedule()};T.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();E.focus()}}
function keepCaretVisible(){
 requestAnimationFrame(()=>{
  const sel=getSelection()
  if(!sel.rangeCount||!sel.isCollapsed||!E.contains(sel.anchorNode))return
  const rect=sel.getRangeAt(0).getBoundingClientRect()
  if(!rect.height)return
  const ceiling=$('header').getBoundingClientRect().bottom+14
  const floor=(document.body.classList.contains('focus')?innerHeight:dock.getBoundingClientRect().top)-24
  if(rect.bottom>floor)window.scrollBy(0,rect.bottom-floor+18)
  else if(rect.top<ceiling)window.scrollBy(0,rect.top-ceiling-18)
 })
}
E.oninput=()=>{schedule();keepCaretVisible()}
E.onkeyup=e=>{if(['ArrowUp','ArrowDown','End','Home'].includes(e.key))keepCaretVisible()}
const toolsList=[['format','down','Text'],['bold','bold','Bold · Ctrl+B'],['italic','italic','Italic · Ctrl+I'],['underline','underline','Underline · Ctrl+U'],['highlight','pen','Highlight'],['insertUnorderedList','bullet','Bullet list'],['insertOrderedList','number','Numbered list'],['quote','quote','Quotation'],['photo','photo','Insert picture'],['undo','undo','Undo'],['redo','redo','Redo']]
const dock=$('#dock')
dock.innerHTML=toolsList.map(([tool,k,title],i)=>([1,5,9].includes(i)?'<hr>':'')+'<button data-tool="'+tool+'" title="'+title+'" aria-label="'+title+'">'+(i?'':'Text')+icon(k)+'</button>').join('')
dockMotion(dock)
document.addEventListener('selectionchange',()=>{
 let s=getSelection()
 if(!s.rangeCount||!E.contains(s.anchorNode)||!E.contains(s.focusNode))return
 range=s.getRangeAt(0).cloneRange()
 for(const key of ['bold','italic','underline','insertUnorderedList','insertOrderedList'])$('[data-tool='+key+']').classList.toggle('on',document.queryCommandState(key))
})
function restore(r=range){
 E.focus({preventScroll:true})
 let s=getSelection()
 if(r&&E.contains(r.commonAncestorContainer)){s.removeAllRanges();s.addRange(r)}
 else{s.selectAllChildren(E);s.collapseToEnd()}
}
function cmd(op,value=null,r=range){
 if(E.contentEditable==='false')return
 P.hidden=true;restore(r);document.execCommand(op,false,value);schedule()
}
for(const el of [P,dock])el.onmousedown=e=>e.preventDefault()
function pop(anchor,options){
 P.replaceChildren()
 for(const [title,k,action] of options){
  const b=document.createElement('button')
  b.innerHTML=(k?.startsWith('#')?'<span class="swatch" style="background:'+k+'"></span>':k?icon(k):'')+esc(title)
  b.onclick=()=>{P.hidden=true;action()}
  P.append(b)
 }
 P.hidden=false
 const r=anchor.getBoundingClientRect()
 P.style.left=Math.max(8,Math.min(innerWidth-P.offsetWidth-8,r.left+r.width/2-P.offsetWidth/2))+'px'
 P.style.top=Math.max(8,Math.min(innerHeight-P.offsetHeight-10,r.bottom+P.offsetHeight+12<innerHeight?r.bottom+6:r.top-P.offsetHeight-7))+'px'
}
document.addEventListener('pointerdown',e=>{if(!P.contains(e.target))P.hidden=true})
function format(b){
 pop(b,[['Paragraph','list',()=>cmd('formatBlock','p')],['Heading','list',()=>cmd('formatBlock','h2')],['Subheading','list',()=>cmd('formatBlock','h3')],['Quotation','quote',()=>cmd('formatBlock','blockquote')],['Clear formatting','x',()=>cmd('removeFormat')]])
}
function highlight(b){
 pop(b,[['Gold','#735823'],['Sage','#245844'],['Blue','#274f77'],['Rose','#743e54'],['Remove','transparent']].map(([label,color])=>[label,color==='transparent'?'x':color,()=>cmd('hiliteColor',color)]))
}
dock.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const op=b.dataset.tool
 if(op==='format')return format(b)
 if(op==='highlight')return highlight(b)
 if(op==='photo'){insertRange=range?.cloneRange();return $('#picture').click()}
 if(op==='quote')return cmd('formatBlock','blockquote')
 cmd(op)
}
function coverMenu(b){
 pop(b,['Egypt','Mist','Coast','Dusk','No cover'].map(n=>[n,'photo',()=>{note.cover=n==='No cover'?'':n;cover();sync()}]))
}
$('#changeCover').onclick=e=>coverMenu(e.currentTarget)
$('#more').onclick=e=>pop(e.currentTarget,[
 ['Study sections','book',startReader],['Recall keywords','pen',recall],['Outline','list',chapterIndex],
 ['Keywords','pen',()=>$('#review').click()],['Organize','folder',organize],['Page cover','photo',()=>coverMenu($('#more'))],
 ['Duplicate','copy',()=>{flush();make({...note,title:nameOf(note)+' · Copy'})}],
 ['Import file','import',()=>$('#file').click()],
 ['Export note','download',()=>{flush();download(nameOf(note)+'.html',pageHTML(),'text/html')}],
 ['Print / PDF','print',()=>window.print()],
 ['Move to trash','trash',()=>{flush();note.trashed=true;persist(note);let n=all.find(x=>!x.trashed);if(n)show(n);else make();toast('Moved to Library → Trash')}]
])
let insertRange
async function addPicture(file,r){
 try{
  if(!file||!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw Error()
  const bitmap=await createImageBitmap(file)
  const c=document.createElement('canvas'),scale=Math.min(1,2000/Math.max(bitmap.width,bitmap.height))
  c.width=bitmap.width*scale;c.height=bitmap.height*scale;c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
  if(!E.contains(r?.commonAncestorContainer||null)&&r)return toast('Select where to insert the picture again.')
  cmd('insertHTML','<img alt="Class illustration" src="'+c.toDataURL('image/webp',.91)+'"><br>',r)
 }catch{toast('Use a PNG, JPEG, GIF or WebP picture.')}
}
$('#picture').onchange=e=>{addPicture(e.target.files[0],insertRange);e.target.value=''}
E.ondrop=e=>{
 e.preventDefault()
 let r=document.caretRangeFromPoint?.(e.clientX,e.clientY)
 if(e.dataTransfer.files.length)addPicture(e.dataTransfer.files[0],r)
 else cmd('insertText',e.dataTransfer.getData('text/plain'),r)
}
E.onclick=e=>{
 if(e.target.tagName!=='IMG'||E.contentEditable==='false')return
 const img=e.target
 pop(img,[...['50%','75%','100%'].map(w=>[w+' width','photo',()=>{img.style.width=w;sync()}]),['Remove picture','trash',()=>{const r=new Range();r.selectNode(img);cmd('delete',null,r)}]])
}
function safe(html){
 const root=document.createElement('template');root.innerHTML=html
 function walk(node){
  if(node.nodeType===3)return esc(node.data)
  if(node.nodeType!==1)return ''
  let tag=node.localName
  if(['svg','script','style','iframe','object','noscript','template'].includes(tag))return ''
  if(tag==='br')return '<br>'
  if(tag==='img'){
   const src=node.getAttribute('src')||''
   return /^data:image\/(?:webp|png|jpeg|gif);base64,[a-z0-9+/=]+$/i.test(src)?'<img alt="Class illustration" style="width:'+(['50%','75%','100%'].includes(node.style.width)?node.style.width:'100%')+'" src="'+src+'">':''
  }
  let text=Array.from(node.childNodes,walk).join('')
  if(tag==='h1')tag='h2'
  if(!['b','i','strong','em','mark','u','ul','ol','li','blockquote','p','div','span','h2','h3','sub','sup','s'].includes(tag))return text
  const bg=node.style.backgroundColor
  return '<'+tag+(bg&&/^rgb[a]?\([0-9., %]+\)$/.test(bg)?' style="background-color:'+bg+'"':'')+'>'+text+'</'+tag+'>'
 }
 return Array.from(root.content.childNodes,walk).join('')
}
E.onpaste=e=>{
 e.preventDefault();const data=e.clipboardData,photo=[...data.files].find(f=>f.type.startsWith('image/'))
 if(photo)return addPicture(photo,range?.cloneRange())
 if(data.getData('text/html'))cmd('insertHTML',safe(data.getData('text/html')))
 else cmd('insertText',data.getData('text/plain'))
}
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]'))return
 if(!$('#reader').hidden){
  if(e.key==='Escape')exitReader()
  if(e.key==='ArrowRight')turn(1)
  if(e.key==='ArrowLeft')turn(-1)
  return
 }
 if(document.body.classList.contains('recalling')&&e.key!=='Escape')return
 if(e.key==='Escape'){stopRecall();P.hidden=true;document.body.classList.remove('focus')}
 if(e.target===E&&e.key===' '&&!e.isComposing){
  const sel=getSelection(),node=sel.anchorNode
  const op={'#':'h2','##':'h3','>':'blockquote','-':'ul','1.':'ol'}[node?.textContent]
  if(op&&node.nodeType===3&&sel.isCollapsed&&sel.anchorOffset===node.length&&node.parentNode.firstChild===node){
   e.preventDefault()
   const r=new Range();r.selectNodeContents(node);cmd('delete',null,r)
   if(op==='ul'||op==='ol')document.execCommand(op==='ul'?'insertUnorderedList':'insertOrderedList')
   else document.execCommand('formatBlock',false,op)
   return
  }
 }
 if(e.target===E&&e.key==='/'&&getSelection().isCollapsed&&!getSelection().anchorNode?.textContent.trim()){
  e.preventDefault();format($('[data-tool=format]'))
 }
 if(e.metaKey||e.ctrlKey){
  switch(e.key.toLowerCase()){
   case 's':e.preventDefault();sync();break
   case 'k':e.preventDefault();library();break
   case 'h':if(e.shiftKey){e.preventDefault();cmd('hiliteColor','#735823')}break
   case '2':case '3':if(e.altKey){e.preventDefault();cmd('formatBlock','h'+e.key)}break
  }
 }
}
function stopRecall(){
 if(!document.body.classList.contains('recalling'))return
 document.body.classList.remove('recalling');E.contentEditable='true';T.readOnly=false
 E.innerHTML=note.html;range=null
}
function recall(){
 stopRecall();flush()
 const words=marks(E)
 if(!words.length)return toast('Bold or highlight a phrase first.')
 E.contentEditable='false';T.readOnly=true;document.body.classList.add('recalling')
 let remaining=words.length
 const update=()=>$('#recallCount').textContent=remaining?remaining+' hidden':'All revealed'
 for(let word of words){
  word.classList.add('masked');word.tabIndex=0
  word.onclick=()=>{if(word.tabIndex===0){word.classList.remove('masked');word.tabIndex=-1;remaining--;update()}}
  word.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();word.click()}}
 }
 update();words[0].scrollIntoView({block:'center'})
 $('#revealAll').onclick=()=>words.filter(w=>w.tabIndex===0).forEach(w=>w.click())
}
$('#exitRecall').onclick=stopRecall
function download(name,content,type='application/json'){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([content],{type}))
 link.download=name.replace(/[\\/:*?"<>|]/g,'-');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function pageHTML(){
 return '<!doctype html><meta charset="utf-8"><title>'+esc(nameOf(note))+'</title><style>body{max-width:740px;margin:50px auto;padding:0 5%;font:18px/1.75 "Segoe UI",sans-serif;background:#090a0b;color:#eee}img{display:block;max-width:100%;margin:auto}blockquote{border-left:2px solid gray;padding-left:20px}mark{background:#594721;color:white}</style><h1>'+esc(nameOf(note))+'</h1>'+(note.cover?'<img src="'+$('canvas').toDataURL()+'">':'')+'<article>'+safe(note.html)+'</article>'
}
$('#backup').onclick=backup
$('#importBtn').onclick=()=>$('#file').click()
function markdown(s){
 return s.split(/\r?\n/).map(line=>{
  const tag=line.startsWith('### ')?'h3':line.startsWith('#')?'h2':line.startsWith('> ')?'blockquote':'p'
  const body=esc(line.replace(/^(#{1,3}|>) /,'')).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/==(.+?)==/g,'<mark>$1</mark>')
  return '<'+tag+'>'+body+'</'+tag+'>'
 }).join('')
}
$('#file').onchange=async e=>{
 const files=[...e.target.files];e.target.value=''
 try{
  const batch=[],pathsToAdd=[]
  for(const f of files){
   const data=await f.text()
   if(/\.json$/i.test(f.name)){
    const obj=JSON.parse(data)
    if(!['apotheosis-notes-v1','apotheosis-notes-v2'].includes(obj.format)||!Array.isArray(obj.notes))throw Error()
    if(obj.folders)for(const path of obj.folders)pathsToAdd.push(readPath(path))
    for(const n of obj.notes){
     if(!['title','html'].every(k=>typeof n[k]==='string'))throw Error()
     batch.push({order:Number.isFinite(n.order)?n.order:0,title:n.title,path:readPath(n.path??[n.subject,n.book].filter(Boolean)),html:safe(n.html),cover:['Egypt','Mist','Coast','Dusk'].includes(n.cover)?n.cover:'',favorite:!!n.favorite,trashed:!!n.trashed})
    }
   }else{
    if(!/\.(txt|md|html?)$/i.test(f.name))throw Error()
    const html=/\.html?$/i.test(f.name)?safe(data.match(/<article>([\s\S]+)<\/article>/i)?.[1]||data):/\.md$/i.test(f.name)?markdown(data):'<p>'+esc(data).replaceAll('\n','<br>')+'</p>'
    batch.push({title:f.name.replace(/\.[^.]+$/,''),path:pathOf(D.open?chosen:note.folder),html})
   }
  }
  if(!batch.length&&!pathsToAdd.length)return
  flush()
  const incoming=[...new Set(pathsToAdd.map(ensurePath))]
  if(incoming.length){
   const matched=incoming.map(folder)
   folders=folders.map(f=>incoming.includes(f.id)?matched.shift():f)
  }
  for(const n of batch.sort((a,b)=>(a.order||0)-(b.order||0))){assign(n,ensurePath(n.path));delete n.path;n.id=uid();n.updated=Date.now();all.push(n)}
  await persist(...batch)
  show(batch.find(n=>!n.trashed)||note);toast('Imported '+batch.length+' as new notes')
 }catch{alert('Choose text, Markdown, HTML or an Apotheosis Notes JSON backup.')}
}
init()
