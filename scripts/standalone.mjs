// Cria uma demonstração autônoma que pode ser aberta sem instalar Node.js.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const dist=resolve('dist');
let html=await readFile(resolve(dist,'index.html'),'utf8');
const js=html.match(/<script[^>]*src="([^"]+)"[^>]*><\/script>/);
const css=html.match(/<link[^>]*href="([^"]+)"[^>]*>/);
if(!js||!css)throw new Error('Execute npm run build antes de exportar.');
const jsCode=await readFile(resolve(dist,js[1].replace(/^\//,'')),'utf8');
const cssCode=await readFile(resolve(dist,css[1].replace(/^\//,'')),'utf8');
html=html.replace(js[0],()=>'<script type="module">'+jsCode.replace(/<\/script/gi,'<\\/script')+'</script>');
html=html.replace(css[0],()=>'<style>'+cssCode+'</style>');
await writeFile('jogar.html',html);
console.log('jogar.html gerado');
