import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ESPESSURA_PLACA, resolveRoom, type FurnitureConfig, type RoomType } from '../types/furniture';

const E = ESPESSURA_PLACA; // espessura padrão das placas (cm)

/** Menor medida aceita para qualquer lado de uma peça — evita geometria com tamanho zero/negativo. */
const MIN_LADO = 0.5;
const lado = (v: number) => Math.max(MIN_LADO, v);

const ANIM_FRAMES = 40; // nº de frames para completar a animação de abrir/fechar, ~0.65s a 60fps

interface RoomPalette {
  floor: number;
  wall: number;
  baseboard: number;
  window: number;
  decor: number;
  decorClaro: number;
}

/** Paletas de cor por ambiente — dão o tom do cenário fictício sem precisar de texturas/fotos. */
const ROOM_PALETTES: Record<RoomType, RoomPalette> = {
  quarto: { floor: 0x5c3d28, wall: 0x8a97ab, baseboard: 0xf3f1ec, window: 0xfff2cf, decor: 0x39485c, decorClaro: 0xeceff3 },
  cozinha: { floor: 0xd8cfc0, wall: 0xf1ece2, baseboard: 0xffffff, window: 0xfff8e6, decor: 0xb6b6b6, decorClaro: 0xffffff },
  sala: { floor: 0x6b4226, wall: 0xcdb59c, baseboard: 0xf3f1ec, window: 0xfff2cf, decor: 0x8a5a3c, decorClaro: 0xd8c9b0 },
};

interface DoorAnimation {
  current: number;
  max: number;
  speed: number;
  dir: number;
  running: boolean;
  apply: (value: number) => void;
}

function darker(hex: string, factor: number): string {
  const c = new THREE.Color(hex);
  c.multiplyScalar(factor);
  return '#' + c.getHexString();
}

function boxMat(cor: string): THREE.MeshPhongMaterial {
  return new THREE.MeshPhongMaterial({
    color: new THREE.Color(cor),
    specular: new THREE.Color(0.15, 0.1, 0.05),
    shininess: 40,
  });
}

function knobMat(): THREE.MeshPhongMaterial {
  return new THREE.MeshPhongMaterial({ color: 0xb8860b, shininess: 120 });
}

/** Libera da GPU as geometrias e materiais de um grupo (materiais compartilhados são liberados uma vez só). */
function disposeObject(root: THREE.Object3D) {
  const materiais = new Set<THREE.Material>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m: THREE.Material) => materiais.add(m));
    }
  });
  materiais.forEach((m) => m.dispose());
}

function makeMesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

/** Encapsula toda a cena Three.js do configurador — construção procedural do móvel, câmera e loop de render. */
export class FurnitureEngine {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private canvas: HTMLCanvasElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;

  private movelGroup: THREE.Group | null = null;
  private envGroup: THREE.Group | null = null;
  private floorBase: THREE.Mesh | null = null;
  private gridBase: THREE.GridHelper | null = null;
  private animPortas: DoorAnimation[] = [];
  private wireframe = false;
  private portasAbertas = false;

  mount(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x121110);
    // Alcance generoso o bastante para cobrir todo o zoom (maxDistance) sem escurecer a cena antes
    // de gerar um móvel; depois de "Gerar", buildEnvironment() recalcula isso para caber no ambiente.
    this.scene.fog = new THREE.Fog(0x121110, 650, 950);

    const w = canvas.clientWidth || canvas.offsetWidth || 1;
    const h = canvas.clientHeight || canvas.offsetHeight || 1;
    this.camera = new THREE.PerspectiveCamera(40, w / h, 1, 2000);
    this.camera.position.set(100, 120, 350);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, precision: 'highp' });
    // Acima de 2× o ganho visual é imperceptível e o custo em celulares é alto.
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 40;
    this.controls.maxDistance = 700;
    this.controls.maxPolarAngle = Math.PI * 0.9;

    const ambient = new THREE.AmbientLight(0xfff5e6, 0.7);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    dirLight.position.set(150, 250, 200);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 800;
    dirLight.shadow.camera.left = dirLight.shadow.camera.bottom = -300;
    dirLight.shadow.camera.right = dirLight.shadow.camera.top = 300;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xc8a46e, 0.35);
    fillLight.position.set(-100, 80, -100);
    this.scene.add(fillLight);

    this.floorBase = new THREE.Mesh(
      new THREE.PlaneGeometry(2000, 2000),
      new THREE.MeshLambertMaterial({ color: 0x161513 }),
    );
    this.floorBase.rotation.x = -Math.PI / 2;
    this.floorBase.receiveShadow = true;
    this.scene.add(this.floorBase);

    this.gridBase = new THREE.GridHelper(600, 30, 0x2b2824, 0x1f1d1a);
    this.gridBase.position.y = 0.1;
    this.scene.add(this.gridBase);

    if (canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(canvas.parentElement);
    }

    this.animate();
  }

  dispose() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    this.clearMovel();
    this.clearEnvironment();
    if (this.floorBase) disposeObject(this.floorBase);
    if (this.gridBase) disposeObject(this.gridBase);
    this.floorBase = null;
    this.gridBase = null;
    this.controls?.dispose();
    this.renderer?.dispose();
  }

  private onResize() {
    if (!this.canvas?.parentElement) return;
    const w = this.canvas.parentElement.clientWidth;
    const h = this.canvas.parentElement.clientHeight - 60;
    if (w === 0 || h === 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private animate = () => {
    this.rafId = requestAnimationFrame(this.animate);

    this.animPortas.forEach((anim) => {
      if (anim.running) {
        anim.current += anim.dir * anim.speed;
        if (anim.current >= anim.max) { anim.current = anim.max; anim.running = false; }
        if (anim.current <= 0) { anim.current = 0; anim.running = false; }
        anim.apply(anim.current);
      }
    });

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  private clearMovel() {
    if (this.movelGroup) {
      this.scene.remove(this.movelGroup);
      disposeObject(this.movelGroup);
      this.movelGroup = null;
    }
    this.animPortas = [];
    this.portasAbertas = false;
  }

  private clearEnvironment() {
    if (this.envGroup) {
      this.scene.remove(this.envGroup);
      disposeObject(this.envGroup);
      this.envGroup = null;
    }
  }

  /** Monta um cenário fictício (piso, paredes, janela e um objeto de decoração) de acordo com o ambiente do móvel. */
  private buildEnvironment(room: RoomType, L: number, H: number, P: number) {
    this.clearEnvironment();
    if (this.floorBase) this.floorBase.visible = false;
    if (this.gridBase) this.gridBase.visible = false;

    const palette = ROOM_PALETTES[room];
    const group = new THREE.Group();
    this.envGroup = group;
    this.scene.add(group);

    const sideGap = 60;
    const backGap = 60;
    const minX = -L / 2 - sideGap;
    const maxX = L / 2 + 260;
    const minZ = -P / 2 - backGap;
    const maxZ = P / 2 + 260;
    const roomWidth = maxX - minX;
    const roomDepth = maxZ - minZ;
    const wallH = H + 130;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;

    // Fog adaptativo: alcança sempre além do canto mais distante do ambiente, visto de qualquer
    // ângulo dentro do zoom máximo da câmera — assim o quarto nunca escurece, só o vazio depois dele.
    const targetY = H / 2;
    const corners = [
      [minX, 0, minZ], [minX, 0, maxZ], [maxX, 0, minZ], [maxX, 0, maxZ],
      [minX, wallH, minZ], [minX, wallH, maxZ], [maxX, wallH, minZ], [maxX, wallH, maxZ],
    ];
    const maxCornerDist = corners.reduce((max, [x, y, z]) => {
      const d = Math.sqrt(x * x + (y - targetY) * (y - targetY) + z * z);
      return Math.max(max, d);
    }, 0);
    const fogFar = this.controls.maxDistance + maxCornerDist + 40;
    const fogNear = Math.max(150, fogFar - 300);
    this.scene.fog = new THREE.Fog(0x121110, fogNear, fogFar);

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(roomWidth, roomDepth),
      new THREE.MeshLambertMaterial({ color: palette.floor }),
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(cx, 0.12, cz);
    floorMesh.receiveShadow = true;
    group.add(floorMesh);

    const wallMat = new THREE.MeshLambertMaterial({ color: palette.wall, side: THREE.DoubleSide });

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(roomWidth, wallH), wallMat);
    backWall.position.set(cx, wallH / 2, minZ);
    backWall.receiveShadow = true;
    group.add(backWall);

    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(roomDepth, wallH), wallMat.clone());
    sideWall.rotation.y = Math.PI / 2;
    sideWall.position.set(minX, wallH / 2, cz);
    sideWall.receiveShadow = true;
    group.add(sideWall);

    const baseboardMat = new THREE.MeshPhongMaterial({ color: palette.baseboard });
    group.add(makeMesh(new THREE.BoxGeometry(roomWidth, 9, 3), baseboardMat, cx, 4.5, minZ + 1.5, false));
    group.add(makeMesh(new THREE.BoxGeometry(3, 9, roomDepth), baseboardMat, minX + 1.5, 4.5, cz, false));

    const winW = Math.min(roomWidth * 0.3, 130);
    const winH = Math.min(wallH * 0.4, 110);
    const winX = cx + roomWidth * 0.12;
    const winY = wallH * 0.58;
    group.add(makeMesh(new THREE.BoxGeometry(winW + 10, winH + 10, 2), new THREE.MeshPhongMaterial({ color: 0x2a2016 }), winX, winY, minZ + 0.5, false));
    group.add(makeMesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ color: palette.window }), winX, winY, minZ + 1.6, false));

    const decorX = maxX - 90;
    const decorZ = minZ + 110;
    switch (room) {
      case 'quarto': this.addBedDecor(group, decorX, decorZ, palette); break;
      case 'cozinha': this.addKitchenDecor(group, decorX, decorZ, palette); break;
      case 'sala': this.addSofaDecor(group, decorX, decorZ, palette); break;
    }
  }

  private addBedDecor(group: THREE.Group, x: number, z: number, palette: RoomPalette) {
    const baseMat = new THREE.MeshPhongMaterial({ color: palette.decor });
    const mattressMat = new THREE.MeshPhongMaterial({ color: palette.decorClaro });
    group.add(makeMesh(new THREE.BoxGeometry(110, 22, 190), baseMat, x, 11, z));
    group.add(makeMesh(new THREE.BoxGeometry(104, 14, 184), mattressMat, x, 29, z));
    group.add(makeMesh(new THREE.BoxGeometry(110, 55, 8), baseMat, x, 38.5, z - 99));
    group.add(makeMesh(new THREE.BoxGeometry(85, 9, 26), new THREE.MeshPhongMaterial({ color: 0xffffff }), x, 40.5, z - 65));
  }

  private addKitchenDecor(group: THREE.Group, x: number, z: number, palette: RoomPalette) {
    const counterMat = new THREE.MeshPhongMaterial({ color: palette.decorClaro });
    const cabinetMat = new THREE.MeshPhongMaterial({ color: palette.decor });
    group.add(makeMesh(new THREE.BoxGeometry(70, 85, 210), counterMat, x, 42.5, z + 20));
    group.add(makeMesh(new THREE.BoxGeometry(72, 3, 212), new THREE.MeshPhongMaterial({ color: 0x2c2c2c }), x, 86.5, z + 20));
    group.add(makeMesh(new THREE.BoxGeometry(66, 55, 200), cabinetMat, x, 147.5, z + 20));
  }

  private addSofaDecor(group: THREE.Group, x: number, z: number, palette: RoomPalette) {
    const sofaMat = new THREE.MeshPhongMaterial({ color: palette.decor });
    group.add(makeMesh(new THREE.BoxGeometry(170, 38, 78), sofaMat, x, 19, z + 40));
    group.add(makeMesh(new THREE.BoxGeometry(170, 55, 16), sofaMat, x, 55.5, z - 7));
    group.add(makeMesh(new THREE.BoxGeometry(190, 2, 130), new THREE.MeshPhongMaterial({ color: palette.decorClaro }), x, 1, z + 90));
  }

  /**
   * Reconstrói o móvel a partir da configuração atual. Por padrão recentra a câmera; com
   * `manterCamera` (atualização automática ao mexer nas opções) só ajusta o ponto de foco,
   * para não "pular" a visão a cada alteração.
   */
  build(config: FurnitureConfig, { manterCamera = false }: { manterCamera?: boolean } = {}) {
    this.clearMovel();
    this.movelGroup = new THREE.Group();
    this.scene.add(this.movelGroup);

    const { largura: L, altura: H, profundidade: P, corHex: cor } = config;

    switch (config.tipo) {
      case 'guarda-roupa': this.buildGuardaRoupa(L, H, P, cor, config); break;
      case 'armario': this.buildArmario(L, H, P, cor, config); break;
      case 'estante': this.buildEstante(L, H, P, cor, config); break;
    }

    this.movelGroup.position.y = H / 2;
    this.applyWireframe();
    this.buildEnvironment(resolveRoom(config), L, H, P);

    if (manterCamera) {
      this.controls.target.set(0, H / 2, 0);
      this.controls.update();
    } else {
      this.resetCamera(config);
    }
  }

  resetCamera(config: FurnitureConfig) {
    const { largura: L, altura: H, profundidade: P } = config;
    const diag = Math.sqrt(L * L + H * H + P * P);
    this.camera.position.set(diag * 0.6, H * 0.75, diag * 0.85);
    this.controls.target.set(0, H / 2, 0);
    this.controls.update();
  }

  toggleWireframe(): boolean {
    this.wireframe = !this.wireframe;
    this.applyWireframe();
    return this.wireframe;
  }

  /** Aplica o estado atual de wireframe ao móvel (mantido entre reconstruções). */
  private applyWireframe() {
    this.movelGroup?.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((mat) => {
          if ('wireframe' in mat) (mat as THREE.MeshPhongMaterial).wireframe = this.wireframe;
        });
      }
    });
  }

  toggleDoors(): boolean {
    if (this.animPortas.length === 0) return this.portasAbertas;
    this.portasAbertas = !this.portasAbertas;
    this.animPortas.forEach((anim) => {
      anim.dir = this.portasAbertas ? 1 : -1;
      anim.running = true;
    });
    return this.portasAbertas;
  }

  // ── Construção: Guarda-Roupa ─────────────────────────────
  private buildGuardaRoupa(L: number, H: number, P: number, cor: string, config: FurnitureConfig) {
    const group = this.movelGroup!;
    const mat = boxMat(cor);
    const nPor = config.portas;
    const nGav = config.gavetas;

    this.addCaixote(mat, L, H, P);

    const secW = (L - E * 2) / nPor;
    for (let i = 1; i < nPor; i++) {
      const x = -L / 2 + E + secW * i;
      group.add(makeMesh(new THREE.BoxGeometry(E, H - E * 2, P - E), mat, x, 0, 0));
    }

    const barMat = new THREE.MeshPhongMaterial({ color: 0xaaaaaa, shininess: 180 });
    const barraY = (H / 2 - E) * 0.35;
    for (let i = 0; i < nPor; i++) {
      const cx = -L / 2 + E + secW * i + secW / 2;
      const barra = makeMesh(new THREE.CylinderGeometry(1, 1, lado(secW - 2), 16), barMat, cx, barraY, 0);
      barra.rotation.z = Math.PI / 2;
      group.add(barra);
    }

    if (nGav > 0) {
      const gavH = Math.min(20, ((H - E * 3) * 0.3) / nGav);
      const gavMat = boxMat(darker(cor, 0.85));
      for (let i = 0; i < nGav; i++) {
        const gy = -(H / 2 - E) + i * (gavH + 1) + gavH / 2;
        group.add(makeMesh(new THREE.BoxGeometry(L - E * 2 - 1, lado(gavH - 1), P - E - 2), gavMat, 0, gy, 0));
        group.add(makeMesh(new THREE.BoxGeometry(30, 2.5, 2), knobMat(), 0, gy, P / 2 - 2));
      }
    }

    if (config.tipoPortaGuarda === 'abrir') this.addPortasAbrir(mat, cor, L, H, P, nPor);
    else this.addPortasDeslizar(mat, cor, L, H, P, nPor);
  }

  // ── Construção: Armário ──────────────────────────────────
  private buildArmario(L: number, H: number, P: number, cor: string, config: FurnitureConfig) {
    const group = this.movelGroup!;
    const mat = boxMat(cor);
    const cozinha = config.armarioCozinha;

    this.addCaixote(mat, L, H, P);

    const nPrat = cozinha ? 4 : 3;
    const pratH = (H - E * 2) / (nPrat + 1);
    for (let i = 1; i <= nPrat; i++) {
      const py = -(H / 2 - E) + pratH * i;
      group.add(makeMesh(new THREE.BoxGeometry(L - E * 2, E, P - E), mat, 0, py, 0));
    }

    if (cozinha) {
      const railMat = new THREE.MeshPhongMaterial({ color: 0xcccccc, shininess: 200 });
      group.add(makeMesh(new THREE.BoxGeometry(L - E * 2, 1.5, 2), railMat, 0, H / 2 - E - 3, P / 2 - 3));
    }

    this.addPortasAbrir(mat, cor, L, H, P, config.portas);
  }

  // ── Construção: Estante ──────────────────────────────────
  private buildEstante(L: number, H: number, P: number, cor: string, config: FurnitureConfig) {
    const group = this.movelGroup!;
    const mat = boxMat(cor);
    const nPrat = config.prateleiras;

    group.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat, -L / 2 + E / 2, 0, 0));
    group.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat, L / 2 - E / 2, 0, 0));
    group.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0, H / 2 - E / 2, 0));
    group.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0, -H / 2 + E / 2, 0));
    group.add(makeMesh(
      new THREE.BoxGeometry(L - E * 2, H - E * 2, E * 0.5),
      boxMat(darker(cor, 0.7)),
      0, 0, -(P / 2 - E * 0.25),
    ));

    const pratH = (H - E * 2) / (nPrat + 1);
    for (let i = 1; i <= nPrat; i++) {
      const py = -(H / 2 - E) + pratH * i;
      group.add(makeMesh(new THREE.BoxGeometry(L - E * 2, E, P - E * 0.5), mat, 0, py, 0));
    }

    if (config.estanteComPorta) this.addPortasAbrir(mat, cor, L, H, P, 2);
  }

  // ── Helpers de construção ────────────────────────────────
  private addCaixote(mat: THREE.Material, L: number, H: number, P: number) {
    const group = this.movelGroup!;
    group.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat, -L / 2 + E / 2, 0, 0));
    group.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat, L / 2 - E / 2, 0, 0));
    group.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0, H / 2 - E / 2, 0));
    group.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0, -H / 2 + E / 2, 0));
    group.add(makeMesh(new THREE.BoxGeometry(L - E * 2, H - E * 2, E), mat, 0, 0, -(P / 2 - E / 2)));
  }

  private addPortasAbrir(mat: THREE.Material, cor: string, L: number, H: number, P: number, nPor: number) {
    const group = this.movelGroup!;
    const portaW = (L - E * 2) / nPor;
    const portaH = H - E * 2;
    const portaD = E;

    for (let i = 0; i < nPor; i++) {
      const cx = -L / 2 + E + portaW * i + portaW / 2;

      const isEven = i % 2 === 0;
      // physDir controla o sentido do giro para que a porta abra para FORA (sala), não para dentro do móvel
      const physDir = isEven ? -1 : 1;
      const pivotX = isEven ? cx - portaW / 2 : cx + portaW / 2;
      const meshOffX = isEven ? portaW / 2 : -portaW / 2;

      const pivot = new THREE.Group();
      pivot.position.set(pivotX, 0, P / 2);
      group.add(pivot);

      const portaMesh = new THREE.Mesh(
        new THREE.BoxGeometry(lado(portaW - 0.8), portaH, portaD),
        (mat as THREE.MeshPhongMaterial).clone(),
      );
      portaMesh.position.set(meshOffX, 0, 0);
      portaMesh.castShadow = true;
      pivot.add(portaMesh);

      const rebaixo = new THREE.Mesh(
        new THREE.BoxGeometry(lado(portaW - 8), lado(portaH - 10), 0.5),
        new THREE.MeshPhongMaterial({ color: darker(cor, 0.92) }),
      );
      rebaixo.position.set(meshOffX, 0, portaD / 2 + 0.3);
      pivot.add(rebaixo);

      const puxX = isEven ? portaW - 2.5 : -(portaW - 2.5);
      pivot.add(makeMesh(new THREE.BoxGeometry(2, 14, 2.5), knobMat(), puxX, 0, portaD / 2 + 1.5));

      const maxAbrir = Math.PI / 2;
      this.animPortas.push({
        current: 0,
        max: maxAbrir,
        speed: maxAbrir / ANIM_FRAMES,
        dir: 1,
        running: false,
        apply(angle) {
          pivot.rotation.y = angle * physDir;
        },
      });
    }
  }

  private addPortasDeslizar(mat: THREE.Material, cor: string, L: number, H: number, P: number, nPor: number) {
    const group = this.movelGroup!;
    const portaW = ((L - E * 2) / nPor) * 1.05;
    const portaH = H - E * 2 - 2;
    const portaD = E;
    const zFront = P / 2 + portaD / 2;
    const zBack = P / 2 - portaD / 2 - 1;

    const trilhoMat = new THREE.MeshPhongMaterial({ color: 0x999999, shininess: 200 });
    group.add(makeMesh(new THREE.BoxGeometry(L, 1.5, 2.5), trilhoMat, 0, H / 2 - E - 1, zFront));
    group.add(makeMesh(new THREE.BoxGeometry(L, 1.5, 2.5), trilhoMat, 0, -H / 2 + E + 1, zFront));

    for (let i = 0; i < nPor; i++) {
      const cx = -L / 2 + E + ((L - E * 2) / nPor) * i + portaW / 2 - E;
      const z = i % 2 === 0 ? zFront : zBack;

      const portaGrp = new THREE.Group();
      portaGrp.position.set(cx, 0, z);
      group.add(portaGrp);

      const portaMesh = new THREE.Mesh(
        new THREE.BoxGeometry(lado(portaW - 1), portaH, portaD),
        (mat as THREE.MeshPhongMaterial).clone(),
      );
      portaGrp.add(portaMesh);

      const rebaixo = new THREE.Mesh(
        new THREE.BoxGeometry(lado(portaW - 9), lado(portaH - 10), 0.5),
        new THREE.MeshPhongMaterial({ color: darker(cor, 0.92) }),
      );
      rebaixo.position.z = portaD / 2 + 0.3;
      portaGrp.add(rebaixo);

      const puxX = i % 2 === 0 ? portaW / 2 - 3 : -portaW / 2 + 3;
      portaGrp.add(makeMesh(new THREE.BoxGeometry(2, 16, 2.5), knobMat(), puxX, 0, portaD / 2 + 1.3));

      // Porta de correr "bypass": cada porta desliza em direção à outra (a da esquerda vai para a
      // direita, a da direita vai para a esquerda) até se sobrepor no centro — como um armário de
      // correr real, usando os dois trilhos (zFront/zBack) para não colidir. Nunca passa da lateral.
      const slideRange = Math.abs(cx);
      const slideDir = cx < 0 ? 1 : -1;
      this.animPortas.push({
        current: 0,
        max: slideRange,
        speed: slideRange / ANIM_FRAMES,
        dir: 1,
        running: false,
        apply(v) {
          portaGrp.position.x = cx + v * slideDir;
        },
      });
    }
  }
}
