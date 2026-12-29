// KaTeX rendering for $...$ and $$...$$ in notes. Source tex kept in data-tex, restored on save.
function renderMath(root){
 if(!window.katex||!root)return
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.includes('$')&&!n.parentElement.closest('.math,.katex,script,style')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT})
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode)
 for(const node of nodes){
  const parts=node.nodeValue.split(/(\$\$[^$]+\$\$|\$[^$\n]+\$)/g)
  if(parts.length<2)continue
  const frag=document.createDocumentFragment()
  for(const part of parts){
   const m=part.match(/^\$\$([^$]+)\$\$$/)||part.match(/^\$([^$\n]+)\$$/)
   if(m){const s=document.createElement('span');s.className='math';s.dataset.tex=m[1];s.dataset.display=part.startsWith('$$')?'1':'';try{katex.render(m[1],s,{displayMode:!!s.dataset.display,throwOnError:false,trust:false})}catch{s.textContent=part}frag.append(s)}
   else if(part)frag.append(document.createTextNode(part))
  }
  node.replaceWith(frag)
 }
}
function unrenderMath(html){
 const d=document.createElement('div');d.innerHTML=html
 for(const s of d.querySelectorAll('.math[data-tex]'))s.replaceWith(document.createTextNode((s.dataset.display?'$$':'$')+s.dataset.tex+(s.dataset.display?'$$':'$')))
 return d.innerHTML
}
