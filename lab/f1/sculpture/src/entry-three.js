// F1.2 · A · three.js. Misma geometría y cámara que B (common.js); aquí solo cambia el render.
import {
  WebGLRenderer, Scene, LinearToneMapping, OrthographicCamera, BufferGeometry, BufferAttribute, Mesh,
  MeshPhysicalMaterial, MeshBasicMaterial, DirectionalLight, PMREMGenerator,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { geometry, AXIS, run, barColors } from './common.js';

export const EXPOSURE = 0.53;
export function mount(canvas, opts = {}) {
  const GEOMETRY = geometry(opts.bevel);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default', preserveDrawingBuffer: !!opts.flat });
  renderer.setClearColor(0x000000, 0);
  // exposición calibrada para que la cara frontal reproduzca el violet de marca (#6B6AF4) con la luz por defecto
  if (!opts.flat) { renderer.toneMapping = LinearToneMapping; renderer.toneMappingExposure = opts.exposure ?? EXPOSURE; }
  const scene = new Scene();
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  const colors = barColors(opts.color);
  let pmrem, env;
  if (!opts.flat) {
    pmrem = new PMREMGenerator(renderer);
    env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
  }
  const meshes = GEOMETRY.map((g, i) => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(g.positions, 3));
    geo.setAttribute('normal', new BufferAttribute(g.normals, 3));
    geo.setIndex(new BufferAttribute(g.indices, 1));
    const mat = opts.flat
      ? new MeshBasicMaterial({ color: '#0F0F0F' })
      : new MeshPhysicalMaterial({ color: colors[i], roughness: 0.55, metalness: 0, clearcoat: 0.15, clearcoatRoughness: 0.5 });
    const m = new Mesh(geo, mat); scene.add(m); return m;
  });
  const key = new DirectionalLight(0xffffff, 2.4), fill = new DirectionalLight(0xffffff, 0.45);
  fill.position.set(-3, -1, 2); scene.add(key, fill);

  const api = {
    geo: GEOMETRY,
    gl: renderer.getContext(),
    resize(w, h, dpr, st) {
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      const { halfW, halfH, eye } = st.cam;
      Object.assign(cam, { left: -halfW, right: halfW, top: halfH, bottom: -halfH });
      cam.position.set(...eye); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    },
    render(st) {
      key.position.set(st.light[0] * 3, st.light[1] * 3 + 0.5, 4);
      for (let i = 0; i < 3; i++) meshes[i].position.set(AXIS[0] * st.off[i], AXIS[1] * st.off[i], 0);
      st.gpu?.begin(); renderer.render(scene, cam); st.gpu?.end();
    },
    dispose() {
      for (const m of meshes) { m.geometry.dispose(); m.material.dispose(); }
      env?.dispose(); pmrem?.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
  const ctl = run(canvas, api, opts);
  return { ...ctl, gl: api.gl, renderer: 'three' };
}
