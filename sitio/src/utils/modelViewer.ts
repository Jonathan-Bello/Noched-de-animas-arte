// Visor de modelos GLB en pose estática, con Three.js.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/** Libera la memoria de vídeo de una escena; WebGL no la recupera solo. */
function disposeObject(root: THREE.Object3D) {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.geometry.dispose();
    [node.material].flat().forEach((material: THREE.Material) => material.dispose());
  });
}

/** Coloca la cámara para que el modelo entero quepa en la vista. */
function frameModel(
  model: THREE.Object3D,
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const radius = Math.max(size.x, size.y, size.z, 1);
  const distance = (radius / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.12;

  model.position.sub(box.getCenter(new THREE.Vector3()));
  camera.position.set(distance * 0.35, radius * 0.15, distance);
  camera.near = radius / 1000;
  camera.far = distance * 20;
  camera.updateProjectionMatrix();
  controls.target.set(0, 0, 0);
  controls.minDistance = radius * 0.35;
  controls.maxDistance = distance * 4;
  controls.update();
}

/**
 * Muestra el modelo dentro de `host`. `ready` se resuelve al cargarlo y `close`
 * detiene el visor y libera sus recursos.
 */
export function openModel(host: HTMLElement, src: string) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  host.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#333035");
  scene.add(new THREE.HemisphereLight(0xffffff, 0x777080, 2.2));
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(3, 6, 4);
  scene.add(light);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
  let closed = false;

  const render = () => {
    if (!closed) renderer.render(scene, camera);
  };
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  controls.addEventListener("change", render);
  resize();

  const close = () => {
    if (closed) return;
    closed = true;
    observer.disconnect();
    controls.dispose();
    disposeObject(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    host.replaceChildren();
  };

  const load = async () => {
    const { scene: model } = await new GLTFLoader().loadAsync(src);
    if (closed) {
      disposeObject(model);
      return;
    }
    scene.add(model);
    frameModel(model, camera, controls);
    render();
  };

  return { close, ready: load() };
}
