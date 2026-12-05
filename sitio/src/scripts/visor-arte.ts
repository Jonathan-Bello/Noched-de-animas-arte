import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
let limpiar: (()=>void)|undefined;
export async function abrirModelo(src:string,nombre:string){
 const dialog=document.querySelector<HTMLDialogElement>('#visor-arte')!,host=document.querySelector<HTMLElement>('#visor-lienzo')!,estado=document.querySelector<HTMLElement>('#visor-estado')!;
 limpiar?.();document.querySelector('#visor-titulo')!.textContent=nombre;estado.textContent='Cargando modelo…';if(!dialog.open)dialog.showModal();
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));host.replaceChildren(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#333035');const camera=new THREE.PerspectiveCamera(38,1,.01,1000);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;
 scene.add(new THREE.HemisphereLight(0xffffff,0x777080,2.2));const luz=new THREE.DirectionalLight(0xffffff,2);luz.position.set(3,6,4);scene.add(luz);
 let cerrado=false;const render=()=>{if(!cerrado)renderer.render(scene,camera);};const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render();};const observer=new ResizeObserver(resize);observer.observe(host);controls.addEventListener('change',render);
 const disposeObject=(o:THREE.Object3D)=>o.traverse((n:any)=>{n.geometry?.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])m?.dispose();});
 const dispose=()=>{if(cerrado)return;cerrado=true;observer.disconnect();controls.dispose();scene.traverse((n:any)=>{n.geometry?.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])m?.dispose();});renderer.dispose();renderer.forceContextLoss();host.replaceChildren();dialog.removeEventListener('close',dispose);};limpiar=dispose;dialog.addEventListener('close',dispose,{once:true});resize();
 try{const gltf=await new GLTFLoader().loadAsync(src);if(cerrado){disposeObject(gltf.scene);return;}scene.add(gltf.scene);const box=new THREE.Box3().setFromObject(gltf.scene),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());const radius=Math.max(size.x,size.y,size.z,1);gltf.scene.position.sub(center);const distance=radius/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.12;camera.position.set(distance*.35,radius*.15,distance);camera.near=radius/1000;camera.far=distance*20;camera.updateProjectionMatrix();controls.target.set(0,0,0);controls.minDistance=radius*.35;controls.maxDistance=distance*4;controls.update();estado.textContent='';resize();}catch(error){if(!cerrado)estado.textContent='No se pudo cargar el modelo. Descarga el GLB desde su ficha para consultarlo.';}
}
