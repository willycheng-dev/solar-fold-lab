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
if(output.filter(item=>item.type==='chunk').length!==1)throw Error('Expected exactly one inline module');
if(!bundle||bundle.imports.length||bundle.dynamicImports.length)throw Error('Incomplete offline bundle');
const read=path=>fs.readFileSync(path,'utf8');
const icon='data:image/svg+xml;base64,'+Buffer.from(read('public/mark.svg')).toString('base64');
const licenses=['three','qrcode-generator'].map(id=>read('public/licenses/'+id+'-LICENSE.txt')).concat(read('LICENSE')).join('\n');
const html=read('index.html')
  .replaceAll('./mark.svg',icon)
  .replace('./social/grid.jpg','data:image/jpeg;base64,'+fs.readFileSync('public/social/grid.jpg').toString('base64'))
  .replace('<link rel="stylesheet" href="./lab/lab.css">',()=>'<style>'+read('lab/lab.css')+'</style>')
  .replace('<script type="module" src="./lab/main.js"></script>',()=>'<script>document.addEventListener("DOMContentLoaded",()=>{'+bundle.code.replace(/<\/script/gi,match=>'<\\/'+match.slice(2))+'},{once:true})</script>')
  .replace('</head>',()=> '<!--\n'+licenses+'\n-->\n</head>');
if(/<(?:script|img|link)\b[^>]*\s(?:src|href)=['"](?:\.|https?:|\/)/i.test(html.replace(/<link rel="alternate"[^>]+>/g,''))||html.includes('src="./lab') || !html.includes('<script>'))throw Error('Entry URL changed');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Solar-Fold-Lab.html',html);
console.log('Offline lab ready',Buffer.byteLength(html),'bytes');
