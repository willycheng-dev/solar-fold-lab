import {build} from 'vite';
import fs from 'node:fs';

const builds=await build({
  configFile:false,
  build:{
    write:false,
    lib:{entry:'lab/main.js',name:'SolarFold',formats:['iife']},
    minify:'esbuild'
  }
});
const {output}=Array.isArray(builds)?builds[0]:builds;
const [bundle]=output.filter(item=>item.type==='chunk');
if(!bundle||bundle.imports.length||bundle.dynamicImports.length)throw Error('Incomplete offline bundle');
const read=path=>fs.readFileSync(path,'utf8');
const icon='data:image/svg+xml;base64,'+Buffer.from(read('public/mark.svg')).toString('base64');
const html=read('index.html')
  .replaceAll('./mark.svg',icon)
  .replace('<link rel="stylesheet" href="./lab/lab.css">',()=>'<style>'+read('lab/lab.css')+'</style>')
  .replace('<script type="module" src="./lab/main.js"></script>',()=>'<script>'+bundle.code.replaceAll('</script','<\\/script')+'</script>')
  .replace('</head>',()=> '<!--\nThree.js\n'+read('public/licenses/three-LICENSE.txt')+'\n-->\n</head>');
if(html.includes('src="./lab') || !html.includes('<script>'))throw Error('Entry URL changed');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Solar-Fold-Lab.html',html);
console.log('Offline lab ready',Buffer.byteLength(html),'bytes');
