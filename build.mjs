import fs from 'node:fs'
const read=f=>fs.readFileSync('dist/'+f,'utf8')
let s=read('index.html').replace('<link rel="stylesheet" href="notes.css">','<style>'+read('notes.css')+'</style>')
s=s.replace(/<script src="([^"]+)"><\/script>/g,(m,f)=>f.startsWith('http')?m:'<script>'+read(f).replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync('Apotheosis-Notes.html',s+'<!--'+read('ReactBits-LICENSE.txt')+'-->')
