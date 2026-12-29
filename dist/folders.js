// Folders use stable IDs. Names and display order can change independently.
let folders=[],chosen='',expanded=new Set(),drag=null
const folder=id=>folders.find(x=>x.id===id)
const children=id=>folders.filter(f=>f.parent===id)
const route=id=>{
 const chain=[]
 for(let f=folder(id);f&&!chain.includes(f);f=folder(f.parent))chain.unshift(f)
 return chain
}
const pathOf=id=>route(id).map(f=>f.name)
const labelOf=id=>pathOf(id).join(' / ')||'Library'
const key=s=>s.trim().toLowerCase()
const here=id=>all.filter(n=>!n.trashed&&n.folder===id).sort((a,b)=>a.order-b.order)
function ensurePath(parts){
 let parent=''
 for(const name of parts){
  let f=children(parent).find(x=>key(x.name)===key(name))
  if(!f){f={id:uid(),parent,name:name.trim()};folders.push(f)}
  parent=f.id
 }
 return parent
}
function assign(n,id,order=here(id).length?Math.max(...here(id).map(x=>x.order||0))+1:0){
 n.folder=id;n.order=order
 const a=pathOf(id)
 n.subject=a[0]||'Library';n.book=a.slice(1).join(' / ')||''
 return n
}
function expandTo(id){
 chosen=id
 for(const f of route(id))expanded.add(f.id)
}
function chapter(){
 const [first,...rest]=samples
 return {...first,id:'chapter-tut',html:first.html+rest.map(s=>'<h2>'+esc(s.title)+'</h2>'+s.html.replaceAll('<h2>','<h3>').replaceAll('</h2>','</h3>')).join('')}
}
function seed(legacy=[]){
 for(const p of [['English','Hornbill','Prose'],['English','Hornbill','Poetry'],['English','Snapshots'],['English','Grammar'],['English','Writing skills'],['Physics'],['Chemistry'],['Mathematics']])ensurePath(p)
 const book=ensurePath(['English','Hornbill','Prose'])
 all=[]
 for(const n of [...englishNotes,...pcmNotes])all.push(assign({id:'eng-'+n.title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),title:n.title,html:n.html,cover:n.cover||'',favorite:!!n.favorite},ensurePath(n.path),n.order||0))
 for(const n of legacy){
  const orig=samples.find(x=>x.id===n.id)
  if(orig&&orig.title===n.title&&orig.html===n.html&&orig.favorite===n.favorite&&!n.trashed&&orig.cover===n.cover&&n.subject===orig.subject&&n.book===orig.book)continue
  const dest=orig?['English','Earlier Tut notes']:[n.subject,n.book].filter(Boolean)
  all.push(assign({...n},ensurePath(dest)))
 }
}
async function legacyNotes(){
 if(!indexedDB.databases||!(await indexedDB.databases()).some(x=>x.name==='ApotheosisNotes'))return []
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('ApotheosisNotes')
  open.onerror=reject
  open.onsuccess=()=>{
   const old=open.result
   if(!old.objectStoreNames.contains('notes')){old.close();resolve([]);return}
   const req=old.transaction('notes').objectStore('notes').getAll()
   req.onsuccess=()=>{old.close();resolve(req.result)};req.onerror=reject
  }
 })
}
function refresh(...changed){
 persist(...changed);trail();if(D.open)entries()
}
function options(current,exclude){
 const result=['<option value="">Library (top level)</option>']
 function walk(id){for(const f of children(id)){
  if(f===exclude)continue
  result.push('<option value="'+f.id+'" '+(f.id===current?'selected':'')+'>'+esc(labelOf(f.id))+'</option>');walk(f.id)
 }}
 walk('');return result.join('')
}
function controls(item,siblings){
 const i=siblings.indexOf(item)
 return '<div class="row arrange"><button type="button" id="earlier" '+(i<=0?'disabled':'')+'>Move up</button><button type="button" id="later" '+(i===siblings.length-1?'disabled':'')+'>Move down</button></div>'
}
function shifts(item,siblings,isFolder){
 for(const [id,d] of [['#earlier',-1],['#later',1]])$(id).onclick=()=>{
  const i=siblings.indexOf(item),other=siblings[i+d]
  if(!other)return
  const list=isFolder?folders:siblings,a=list.indexOf(item),b=list.indexOf(other)
  ;[list[a],list[b]]=[list[b],list[a]]
  if(!isFolder)list.forEach((n,j)=>n.order=j)
  M.close();refresh(...(isFolder?[]:list))
 }
}
function changeFolder(f,name,parent){
 if(!name.trim()||children(parent).some(x=>x!==f&&key(x.name)===key(name)))return false
 if(f&&route(parent).includes(f))return false
 const changed=[]
 if(f){
  f.name=name.trim();f.parent=parent
  for(const n of all)if(route(n.folder).includes(f)){assign(n,n.folder,n.order);changed.push(n)}
 }else f=folder(ensurePath([...pathOf(parent),name.trim()]))
 expandTo(f.id);refresh(...changed);return true
}
function manage(f=null,parent=chosen){
 const sib=f?children(f.parent):[]
 const empty=f&&!children(f.id).length&&!all.some(n=>n.folder===f.id)
 modal(f?'Edit folder':'New folder','<form><label>Folder name<input id="folderName" required maxlength="100" placeholder="e.g. Grammar" value="'+esc(f?.name||'')+'"></label><label>Inside<select id="destination">'+options(f?f.parent:parent,f)+'</select></label>'+(f?controls(f,sib):'')+'<p role="alert" id="bad"></p><div class="row formEnd">'+(empty?'<button type="button" id="removeFolder">Remove empty folder</button>':'')+'<button class="primary">'+(f?'Save':'Create folder')+'</button></div></form>')
 if(f)shifts(f,sib,true)
 if(empty)$('#removeFolder').onclick=()=>{folders.splice(folders.indexOf(f),1);chosen=f.parent;M.close();refresh()}
 inside.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  if(changeFolder(f,$('#folderName').value,$('#destination').value)){M.close();tab='Folders';$('#query').value='';entries()}
  else $('#bad').textContent='Choose a unique name and a parent outside this folder.'
 }
 $('#folderName').select()
}
function organize(n=note){
 flush()
 const sib=here(n.folder)
 modal('Move note','<form><label>'+esc(nameOf(n))+'<select id="destination">'+options(n.folder)+'</select></label>'+controls(n,sib)+'<div class="row formEnd"><button type="button" id="newDest">New folder</button><button class="primary">Move here</button></div></form>')
 shifts(n,sib,false)
 $('#newDest').onclick=()=>{
  const dest=$('#destination').value
  $('#newDest').hidden=true
  const l=document.createElement('label');l.innerHTML='New subfolder<input id="subName" maxlength="100" required>';$('#destination').parentElement.after(l);$('#subName').focus()
 }
 inside.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  let id=$('#destination').value
  const sub=$('#subName')?.value.trim()
  if(sub)id=ensurePath([...pathOf(id),sub])
  if(n.folder!==id)assign(n,id)
  expandTo(id);M.close();refresh(n)
 }
}
function library(){
 stopRecall();flush();P.hidden=true;tab='Folders';$('#query').value=''
 expandTo(note.folder);entries();D.showModal();$('#query').focus()
}
function tree(box){
 function action(title,k,handler){
  const b=document.createElement('button')
  b.type='button';b.title=title;b.setAttribute('aria-label',title);b.innerHTML=icon(k);b.onclick=handler
  return b
 }
 function drop(row,id){
  row.ondragover=e=>{if(drag){e.preventDefault();row.classList.add('target')}}
  row.ondragleave=()=>row.classList.remove('target')
  row.ondrop=e=>{
   e.preventDefault();row.classList.remove('target')
   if(!drag)return
   if(drag.parent!==undefined){
    if(!changeFolder(drag,drag.name,id))toastInDrawer('Cannot move a folder into itself or a duplicate.')
   }else{assign(drag,id);expandTo(id);refresh(drag)}
   drag=null
  }
 }
 function draggable(row,item){
  row.draggable=true
  row.ondragstart=e=>{drag=item;e.dataTransfer.setData('text/plain',item.id);e.dataTransfer.effectAllowed='move'}
  row.ondragend=()=>{drag=null;box.querySelectorAll('.target').forEach(x=>x.classList.remove('target'))}
 }
 function branch(id,depth){
  for(const f of children(id)){
   const open=expanded.has(f.id),row=document.createElement('div')
   row.className='treeRow'+(chosen===f.id?' chosen':'')
   row.style.setProperty('--depth',Math.min(depth,6))
   const b=action(f.name,'folder',()=>{
    chosen=f.id;if(open)expanded.delete(f.id);else expanded.add(f.id);entries()
   })
   b.innerHTML='<i class="'+(open?'opened':'')+'">'+icon('next')+'</i>'+icon('folder')+'<span>'+esc(f.name)+'</span><small>'+all.filter(n=>!n.trashed&&route(n.folder).includes(f)).length+'</small>'
   row.append(b,action('Add inside '+f.name,'plus',()=>insideMenu(f)),action('Edit '+f.name,'more',()=>manage(f)))
   draggable(row,f);drop(row,f.id);box.append(row)
   if(open)branch(f.id,depth+1)
  }
  for(const n of here(id)){
   const row=document.createElement('div')
   row.className='treeRow leaf'+(n===note?' current':'');row.style.setProperty('--depth',Math.min(depth,6))
   const b=action(nameOf(n),'list',()=>show(n));b.innerHTML+= '<span>'+esc(nameOf(n))+'</span>'+(n.favorite?icon('star'):'')
   row.append(b,action('Move '+nameOf(n),'more',()=>organize(n)));draggable(row,n);box.append(row)
  }
 }
 function insideMenu(f){
  modal('Add to '+f.name,'<button id="nested" class="jump">New subfolder</button><button id="nestedNote" class="jump">New note</button>')
  $('#nested').onclick=()=>{M.close();manage(null,f.id)}
  $('#nestedNote').onclick=()=>make({folder:f.id})
 }
 const top=document.createElement('div');top.className='treeRow top'
 const home=action('Library root','folder',()=>{chosen='';entries()})
 home.innerHTML='Library root';top.append(home,action('Create top-level folder','plus',()=>manage(null,'')))
 drop(top,'');box.append(top);branch('',0)
}
function toastInDrawer(message){$('#location').textContent=message}
function directory(){
 const query=$('#query').value.trim()
 const box=$('#entries')
 $('#location').hidden=tab!=='Folders'||!!query
 $('#newFolder').hidden=tab!=='Folders'||!!query
 $('#location').textContent='Create in  ·  '+labelOf(chosen)
 $('#addNote').title='Add to '+labelOf(chosen)
 if(tab==='Folders'&&!query){
  const scroll=box.scrollTop
  box.replaceChildren();tree(box);box.scrollTop=scroll;return true
 }
 return false
}
function readPath(parts){
 if(!Array.isArray(parts)||parts.length>100||parts.some(x=>typeof x!=='string'||!x.trim()||x.length>250))throw Error('Invalid folder path')
 return parts.map(x=>x.trim())
}
function backup(){
 flush()
 const notes=all.map(n=>({...n,path:pathOf(n.folder)}))
 download('Apotheosis-Notes.json',JSON.stringify({format:'apotheosis-notes-v2',folders:folders.map(f=>pathOf(f.id)),notes}))
}
function chapterIndex(){
 const heads=[...E.querySelectorAll('h2,h3')]
 modal('Chapter outline',heads.length?heads.map((x,i)=>'<button class="jump '+x.localName+'" data-i="'+i+'">'+esc(x.textContent)+'</button>').join(''):'<small>Use headings to create an outline.</small>')
 inside.querySelectorAll('.jump').forEach(b=>b.onclick=()=>{M.close();jump(heads[b.dataset.i])})
}
let pagesForStudy=[],pageIndex=0,editorScroll=0
function startReader(){
 stopRecall();flush()
 pagesForStudy=[]
 let block=null,total=0
 for(const node of E.childNodes){
  if(node.nodeType===3&&!node.textContent.trim())continue
  const head=node.nodeName==='H2'||node.nodeName==='H3'
  const size=node.textContent.trim().split(/\s+/).length
  if(!block||head||(total>140&&total+size>310)){
   const label=head?node.textContent:(block?'Continued · '+block.label.replace(/^Continued · /,''):nameOf(note))
   block={label,nodes:[]};total=0;pagesForStudy.push(block)
  }
  block.nodes.push(node);total+=size
 }
 if(!pagesForStudy.length)return toast('Write a little first, then study by section.')
 // Keep a brief introduction with the first heading and avoid heading-only cards.
 for(let i=pagesForStudy.length-2;i>=0;i--){
  const section=pagesForStudy[i]
  if(section.nodes.length===1&&section.nodes[0].textContent.length<130){
   pagesForStudy[i+1].nodes.unshift(...section.nodes)
   pagesForStudy.splice(i,1)
  }
 }
 editorScroll=scrollY
 pageIndex=0
 try{pageIndex=Math.min(pagesForStudy.length-1,Math.max(0,Number(localStorage.getItem('notes-section-'+note.id))||0))}catch{}
 $('#reader').hidden=false;document.body.classList.add('studying');turn(0)
}
function turn(by){
 pageIndex=Math.max(0,Math.min(pagesForStudy.length-1,pageIndex+by))
 const section=pagesForStudy[pageIndex],page=$('#readingPage')
 page.innerHTML='<small>'+esc(labelOf(note.folder))+' · '+esc(nameOf(note))+'</small><article></article>'
 for(const node of section.nodes)page.lastElementChild.append(node.cloneNode(true))
 $('#position').textContent=(pageIndex+1)+' / '+pagesForStudy.length
 $('#position').title='Choose section'
 $('#previousChunk').disabled=pageIndex===0
 $('#nextChunk').disabled=pageIndex===pagesForStudy.length-1
 window.scrollTo(0,0)
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)page.animate([{opacity:.2,transform:'translateY(8px)'},{}],{duration:250})
 try{localStorage.setItem('notes-section-'+note.id,pageIndex)}catch{}
}
function exitReader(go=true){
 if($('#reader').hidden)return
 $('#reader').hidden=true;document.body.classList.remove('studying')
 $('#readingPage').replaceChildren();resize()
 if(go){
  const first=pagesForStudy[pageIndex].nodes[0]
  if(first?.nodeType===1)first.scrollIntoView({block:'start'})
  else window.scrollTo(0,editorScroll)
 }
}
document.addEventListener('DOMContentLoaded',()=>{
$('#previousChunk').onclick=()=>turn(-1)
$('#nextChunk').onclick=()=>turn(1)
$('#closeReader').onclick=()=>exitReader()
$('#position').onclick=()=>{
 modal('Jump to section',pagesForStudy.map((p,i)=>'<button class="jump" data-i="'+i+'">'+(i+1)+' · '+esc(p.label)+'</button>').join(''))
 inside.querySelectorAll('.jump').forEach(b=>b.onclick=()=>{M.close();turn(Number(b.dataset.i)-pageIndex)})
}

})
function mergeSeed(){
 const added=[]
 for(const n of [...englishNotes,...pcmNotes]){
  const id='eng-'+n.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')
  const existing=all.find(x=>x.id===id)
  if(existing){if(existing.html!==n.html&&!existing.userEdited){existing.html=n.html;existing.title=n.title;added.push(existing)}continue}
  const note=assign({id,title:n.title,html:n.html,cover:n.cover||'',favorite:!!n.favorite},ensurePath(n.path),n.order||0)
  all.push(note);added.push(note)
 }
 return added
}
