import {cpSync,existsSync,mkdirSync,readdirSync,rmSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const sitio=resolve(dirname(fileURLToPath(import.meta.url)),'..'),repo=resolve(sitio,'..'),out=resolve(sitio,'publicacion');
if(out!==join(sitio,'publicacion'))throw Error('Destino de publicación inesperado');
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
if(process.env.SITIO_ASTRO==='true'){cpSync(join(sitio,'dist'),out,{recursive:true});}
else{cpSync(join(sitio,'public'),out,{recursive:true});for(const e of readdirSync(repo,{withFileTypes:true})){if(e.isFile()&&/\.(html|css|js)$/.test(e.name))cpSync(join(repo,e.name),join(out,e.name));}for(const rel of ['archivo-3d.html','_astro']){const src=join(sitio,'dist',rel);if(!existsSync(src))throw Error('Falta compilación: '+rel);cpSync(src,join(out,rel),{recursive:true});}}
console.log('Publicación lista: '+(process.env.SITIO_ASTRO==='true'?'Astro completo':'sitio actual + archivo 3D Astro'));
