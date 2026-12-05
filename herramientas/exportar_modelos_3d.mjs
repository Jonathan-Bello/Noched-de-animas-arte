// Export static reference snapshots from the approved game factories, not from old proposal GLBs.
import * as THREE from '../sitio/node_modules/three/build/three.module.js';
import {GLTFExporter} from '../sitio/node_modules/three/examples/jsm/exporters/GLTFExporter.js';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),game=join(root,'..','Integracion_Arte_Alex');
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(result=>{this.result=result;this.onloadend?.({target:this});}).catch(e=>this.onerror?.(e));}};
const names=['chars3d.js','alex-art.js','character-qc.js','elenco-art.js','anima-art.js'];
const sources=names.map(n=>readFileSync(join(game,'src',n),'utf8'));
const api=new Function('THREE',sources.join('\n')+';return{makeCharacter,makeGhostRig,animateCharacter};')(THREE);
const catalog=JSON.parse(readFileSync(join(root,'catalogo/archivo-3d.json'),'utf8'));
const files=names.map((name,k)=>({archivo:'src/'+name,sha256:createHash('sha256').update(sources[k]).digest('hex')}));
const out=join(root,'web/3d/modelos');mkdirSync(out,{recursive:true});
for(const[type,list,make]of[['personaje',catalog.personajes,id=>api.makeCharacter(id)],['apariencia',catalog.apariencias,id=>api.makeGhostRig(id,null)]]){
 for(const item of list){
  const rig=make(item.id),g=rig.g;g.updateMatrixWorld(true);let vertices=0;
  g.traverse(o=>{if(o.geometry){for(const x of o.geometry.attributes.position.array)if(!Number.isFinite(x))throw Error('Geometría no finita: '+item.id);vertices+=o.geometry.attributes.position.count;}o.userData={};});
  const bytes=new Uint8Array(await new GLTFExporter().parseAsync(g,{binary:true,onlyVisible:true}));
  const file=type+'-'+item.id+'.glb';writeFileSync(join(out,file),bytes);
  item.modelo={archivo:'web/3d/modelos/'+file,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),vertices,estado:'Instantánea estática de la construcción integrada; no es un nuevo diseño ni una exportación de animaciones.',exportado:'2026-12-05',fuentes:files};
  console.log(type,item.id,bytes.length);
 }
}
writeFileSync(join(root,'catalogo/archivo-3d.json'),JSON.stringify(catalog,null,2)+'\n');
