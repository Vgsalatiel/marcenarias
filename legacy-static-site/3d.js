/* =====================================================
   3D.JS — Configurador 3D com Three.js
   Marcenaria Artesanal
===================================================== */

// ── Estado da aplicação
const state = {
  tipo: null,
  portas: 2,
  tipoPDoorGuarda: 'abrir',   // 'abrir' | 'deslizar'
  gavetas: 2,
  armarCozinha: false,
  prateleiras: 4,
  estantePorTa: false,
  largura: 200,
  altura: 220,
  profundidade: 60,
  corHex: '#c8a46e',
  corNome: 'Carvalho Claro',
};

// ── Three.js globals
let scene, camera, renderer, controls;
let movelGroup = null;
let wireframe  = false;
let portasAbertas = false;
let animPortas = [];
let rafId      = null;

// ── Refs DOM
const step1  = document.getElementById('step1');
const step2  = document.getElementById('step2');
const step3  = document.getElementById('step3');
const step4  = document.getElementById('step4');
const btnGerar = document.getElementById('btnGerar');
const resumoCard = document.getElementById('resumoCard');
const resumoLista = document.getElementById('resumoLista');
const viewerPlaceholder = document.getElementById('viewerPlaceholder');
const viewerLegenda = document.getElementById('viewerLegenda');
const legendaTipo = document.getElementById('legendaTipo');
const legendaDim  = document.getElementById('legendaDim');
const canvas = document.getElementById('canvas3d');

// ======================================================
// INICIALIZAÇÃO THREE.JS
// ======================================================
function initThree() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0905);
  scene.fog = new THREE.Fog(0x0d0905, 300, 600);

  // Camera
  const w = canvas.clientWidth || canvas.offsetWidth;
  const h = canvas.clientHeight || canvas.offsetHeight;
  camera = new THREE.PerspectiveCamera(40, w / h, 1, 2000);
  camera.position.set(100, 120, 350);

  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, precision: 'highp' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 3));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.physicallyCorrectLights = true;
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);

  // Orbit Controls
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance  = 40;
  controls.maxDistance  = 700;
  controls.maxPolarAngle = Math.PI * 0.9;

  // Luzes
  const ambient = new THREE.AmbientLight(0xfff5e6, 0.7);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
  dirLight.position.set(150, 250, 200);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(4096, 4096);
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far  = 800;
  dirLight.shadow.camera.left = dirLight.shadow.camera.bottom = -300;
  dirLight.shadow.camera.right = dirLight.shadow.camera.top  =  300;
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0xc8a46e, 0.35);
  fillLight.position.set(-100, 80, -100);
  scene.add(fillLight);

  // Chão
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(2000, 2000),
    new THREE.MeshLambertMaterial({ color: 0x111008 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Grid sutil
  const grid = new THREE.GridHelper(600, 30, 0x2a1a08, 0x1a1007);
  grid.position.y = 0.1;
  scene.add(grid);

  // Resize observer
  new ResizeObserver(onResize).observe(canvas.parentElement);

  animate();
}

function onResize() {
  const w = canvas.parentElement.clientWidth;
  const h = canvas.parentElement.clientHeight - 60;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

function animate() {
  rafId = requestAnimationFrame(animate);

  // Animação de abertura de portas
  animPortas.forEach(anim => {
    if (anim.running) {
      anim.current += anim.dir * 0.04;
      if (anim.current >= anim.max) { anim.current = anim.max; anim.running = false; }
      if (anim.current <= 0)        { anim.current = 0;        anim.running = false; }
      anim.apply(anim.current);
    }
  });

  controls.update();
  renderer.render(scene, camera);
}

// ======================================================
// UTILITÁRIOS DE GEOMETRIA
// ======================================================
const CM = 1; // 1 unidade = 1cm

function makeMesh(geo, mat, x, y, z, castShadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

function boxMat(cor) {
  const c = new THREE.Color(cor);
  return new THREE.MeshPhongMaterial({
    color: c,
    specular: new THREE.Color(0.15, 0.1, 0.05),
    shininess: 40,
  });
}

function doorGlassMat() {
  return new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, shininess: 100 });
}

function knobMat() {
  return new THREE.MeshPhongMaterial({ color: 0xb8860b, shininess: 120 });
}

// Cria uma parede/painel retangular
function painel(w, h, d, mat) {
  return new THREE.BoxGeometry(w * CM, h * CM, d * CM);
}

// Espessura padrão das placas (cm)
const E = 2.4;

// ======================================================
// LIMPAR CENA DE MÓVEL ANTERIOR
// ======================================================
function clearMovel() {
  if (movelGroup) {
    scene.remove(movelGroup);
    movelGroup.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
    });
    movelGroup = null;
  }
  animPortas = [];
  portasAbertas = false;
  wireframe = false;
}

// ======================================================
// FUNÇÃO PRINCIPAL — CONSTRUIR MÓVEL
// ======================================================
function buildMovel() {
  clearMovel();
  movelGroup = new THREE.Group();
  scene.add(movelGroup);

  const L  = state.largura;
  const H  = state.altura;
  const P  = state.profundidade;
  const cor = state.corHex;

  switch (state.tipo) {
    case 'guarda-roupa': buildGuardaRoupa(L, H, P, cor); break;
    case 'armario':      buildArmario(L, H, P, cor);     break;
    case 'estante':      buildEstante(L, H, P, cor);     break;
  }

  // Centraliza verticalmente
  movelGroup.position.y = H / 2;

  // Ajusta câmera
  const diag = Math.sqrt(L * L + H * H + P * P);
  camera.position.set(diag * 0.6, H * 0.75, diag * 0.85);
  controls.target.set(0, H / 2, 0);
  controls.update();

  // Legenda
  const tipoLabel = { 'guarda-roupa': 'Guarda-Roupa', 'armario': 'Armário', 'estante': 'Estante' };
  legendaTipo.textContent = tipoLabel[state.tipo];
  legendaDim.textContent  = `${L} × ${H} × ${P} cm`;
  viewerLegenda.style.display = 'flex';
}

// ======================================================
// GUARDA-ROUPA
// ======================================================
function buildGuardaRoupa(L, H, P, cor) {
  const mat  = boxMat(cor);
  const nPor = state.portas;
  const tipo = state.tipoPDoorGuarda; // 'abrir' | 'deslizar'
  const nGav = state.gavetas;

  // Caixote (paredes, teto, fundo)
  addCaixote(mat, L, H, P);

  // Divisórias internas verticais
  const secW = (L - E * 2) / nPor;
  for (let i = 1; i < nPor; i++) {
    const x = -L / 2 + E + secW * i;
    movelGroup.add(makeMesh(new THREE.BoxGeometry(E, (H - E * 2), P - E), mat, x, 0, 0));
  }

  // Barra de pendurar (no 1/3 superior) — apenas nas seções sem gavetas
  const barMat = new THREE.MeshPhongMaterial({ color: 0xaaaaaa, shininess: 180 });
  const barraY = (H / 2 - E) * 0.35;
  for (let i = 0; i < nPor; i++) {
    const cx = -L / 2 + E + secW * i + secW / 2;
    movelGroup.add(makeMesh(new THREE.CylinderGeometry(1, 1, secW - 2, 16), barMat, cx, barraY, 0));
    // Gira cilindro no eixo Z para ficar horizontal no X
    movelGroup.children[movelGroup.children.length - 1].rotation.z = Math.PI / 2;
  }

  // Gavetas na parte inferior
  if (nGav > 0) {
    const gavH  = Math.min(20, (H - E * 3) * 0.3 / nGav);
    const gavMat = darker(cor, 0.85);
    for (let i = 0; i < nGav; i++) {
      const gy = -(H / 2 - E) + i * (gavH + 1) + gavH / 2;
      const g  = makeMesh(new THREE.BoxGeometry(L - E * 2 - 1, gavH - 1, P - E - 2), boxMat(gavMat), 0, gy, 0);
      movelGroup.add(g);
      // Puxador da gaveta
      movelGroup.add(makeMesh(new THREE.BoxGeometry(30, 2.5, 2), knobMat(), 0, gy, P / 2 - 2));
    }
  }

  // PORTAS
  if (tipo === 'abrir') addPortasAbrir(mat, cor, L, H, P, nPor);
  else                  addPortasDeslizar(mat, cor, L, H, P, nPor);
}

// ======================================================
// ARMÁRIO
// ======================================================
function buildArmario(L, H, P, cor) {
  const mat   = boxMat(cor);
  const nPor  = state.portas;
  const cozinha = state.armarCozinha;

  addCaixote(mat, L, H, P);

  // Prateleiras internas
  const nPrat = cozinha ? 4 : 3;
  const pratH = (H - E * 2) / (nPrat + 1);
  for (let i = 1; i <= nPrat; i++) {
    const py = -(H / 2 - E) + pratH * i;
    movelGroup.add(makeMesh(new THREE.BoxGeometry(L - E * 2, E, P - E), mat, 0, py, 0));
  }

  if (cozinha) {
    // Trilho metálico superior
    const railMat = new THREE.MeshPhongMaterial({ color: 0xcccccc, shininess: 200 });
    movelGroup.add(makeMesh(new THREE.BoxGeometry(L - E * 2, 1.5, 2), railMat, 0, H / 2 - E - 3, P / 2 - 3));
  }

  // Portas
  addPortasAbrir(mat, cor, L, H, P, nPor);
}

// ======================================================
// ESTANTE
// ======================================================
function buildEstante(L, H, P, cor) {
  const mat   = boxMat(cor);
  const nPrat = state.prateleiras;
  const temPorTa = state.estantePorTa;

  // Laterais
  movelGroup.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat, -L / 2 + E / 2, 0, 0));
  movelGroup.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat,  L / 2 - E / 2, 0, 0));
  // Teto e base
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0,  H / 2 - E / 2, 0));
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0, -H / 2 + E / 2, 0));
  // Fundo (opcional — leve)
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L - E * 2, H - E * 2, E * 0.5), boxMat(darker(cor, 0.7)), 0, 0, -(P / 2 - E * 0.25)));

  // Prateleiras
  const pratH = (H - E * 2) / (nPrat + 1);
  for (let i = 1; i <= nPrat; i++) {
    const py = -(H / 2 - E) + pratH * i;
    movelGroup.add(makeMesh(new THREE.BoxGeometry(L - E * 2, E, P - E * 0.5), mat, 0, py, 0));
  }

  if (temPorTa) {
    addPortasAbrir(mat, cor, L, H, P, 2);
  }
}

// ======================================================
// HELPERS DE CONSTRUÇÃO
// ======================================================
function addCaixote(mat, L, H, P) {
  // Lateral esquerda
  movelGroup.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat, -L / 2 + E / 2, 0, 0));
  // Lateral direita
  movelGroup.add(makeMesh(new THREE.BoxGeometry(E, H, P), mat,  L / 2 - E / 2, 0, 0));
  // Teto
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0,  H / 2 - E / 2, 0));
  // Base
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L, E, P), mat, 0, -H / 2 + E / 2, 0));
  // Fundo
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L - E * 2, H - E * 2, E), mat, 0, 0, -(P / 2 - E / 2)));
}

// Portas de ABRIR
function addPortasAbrir(mat, cor, L, H, P, nPor) {
  const portaW = (L - E * 2) / nPor;
  const portaH = H - E * 2;
  const portaD = E;

  for (let i = 0; i < nPor; i++) {
    const cx = -L / 2 + E + portaW * i + portaW / 2;

    // Portas pares: dobradiça à ESQUERDA, abre para a direita (+y)
    // Portas ímpares: dobradiça à DIREITA, abre para a esquerda (-y)
    const isEven   = i % 2 === 0;
    const physDir  = isEven ? 1 : -1;
    const pivotX   = isEven ? cx - portaW / 2 : cx + portaW / 2;
    const meshOffX = isEven ? portaW / 2 : -portaW / 2;

    const pivot = new THREE.Group();
    pivot.position.set(pivotX, 0, P / 2);
    movelGroup.add(pivot);

    // Painel da porta
    const portaGeo = new THREE.BoxGeometry(portaW - 0.8, portaH, portaD);
    const portaMesh = new THREE.Mesh(portaGeo, mat.clone());
    portaMesh.position.set(meshOffX, 0, 0);
    portaMesh.castShadow = true;
    pivot.add(portaMesh);

    // Rebaixo decorativo
    const rebaixoGeo = new THREE.BoxGeometry(portaW - 8, portaH - 10, 0.5);
    const rebaixoMat = new THREE.MeshPhongMaterial({ color: darker(cor, 0.92) });
    const rebaixo = new THREE.Mesh(rebaixoGeo, rebaixoMat);
    rebaixo.position.set(meshOffX, 0, portaD / 2 + 0.3);
    pivot.add(rebaixo);

    // Puxador no lado livre da porta (oposto à dobradiça)
    const puxX = isEven ? portaW - 2.5 : -(portaW - 2.5);
    const pux = makeMesh(new THREE.BoxGeometry(2, 14, 2.5), knobMat(),
      puxX, 0, portaD / 2 + 1.5);
    pivot.add(pux);

    // Animação
    const anim = {
      pivot,
      current: 0,
      max: Math.PI / 2,
      dir: 1,
      physDir,
      running: false,
      apply(angle) {
        pivot.rotation.y = angle * this.physDir;
      }
    };
    animPortas.push(anim);
  }
}

// Portas DESLIZANTES
function addPortasDeslizar(mat, cor, L, H, P, nPor) {
  const portaW = (L - E * 2) / nPor * 1.05;
  const portaH = H - E * 2 - 2;
  const portaD = E;
  const zFront = P / 2 + portaD / 2;
  const zBack  = P / 2 - portaD / 2 - 1;

  // Trilho superior e inferior
  const trilhoMat = new THREE.MeshPhongMaterial({ color: 0x999999, shininess: 200 });
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L, 1.5, 2.5), trilhoMat, 0,  H / 2 - E - 1, zFront));
  movelGroup.add(makeMesh(new THREE.BoxGeometry(L, 1.5, 2.5), trilhoMat, 0, -H / 2 + E + 1, zFront));

  for (let i = 0; i < nPor; i++) {
    const cx = -L / 2 + E + (L - E * 2) / nPor * i + portaW / 2 - E;
    const z  = i % 2 === 0 ? zFront : zBack;

    const portaGrp = new THREE.Group();
    portaGrp.position.set(cx, 0, z);
    movelGroup.add(portaGrp);

    const portaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(portaW - 1, portaH, portaD),
      mat.clone()
    );
    portaGrp.add(portaMesh);

    // Rebaixo
    const rebaixo = new THREE.Mesh(
      new THREE.BoxGeometry(portaW - 9, portaH - 10, 0.5),
      new THREE.MeshPhongMaterial({ color: darker(cor, 0.92) })
    );
    rebaixo.position.z = portaD / 2 + 0.3;
    portaGrp.add(rebaixo);

    // Puxador vertical
    portaGrp.add(makeMesh(new THREE.BoxGeometry(2, 16, 2.5), knobMat(), i % 2 === 0 ? portaW / 2 - 3 : -portaW / 2 + 3, 0, portaD / 2 + 1.3));

    // Animação deslizante
    const slimRange = portaW * 0.85;
    const deslDir   = i % 2 === 0 ? -1 : 1;
    const anim = {
      pivot: portaGrp,
      current: 0,
      max: slimRange,
      dir: 1,
      slideDir: deslDir,
      running: false,
      apply(v) {
        this.pivot.position.x = cx + v * this.slideDir;
      }
    };
    animPortas.push(anim);
  }
}

// Tom mais escuro de uma cor hex
function darker(hex, factor) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(factor);
  return '#' + c.getHexString();
}

// ======================================================
// CONTROLES DA INTERFACE
// ======================================================

// Hamburger
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger?.addEventListener('click', () => navLinks.classList.toggle('aberto'));

// Tipo de móvel
document.querySelectorAll('.tipo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tipo-btn').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    state.tipo = btn.dataset.tipo;
    renderOpcoesEspecificas();
    showStep(step2);
    showStep(step3);
    showStep(step4);
    btnGerar.classList.remove('oculto');
  });
});

function renderOpcoesEspecificas() {
  const container = document.getElementById('opcoesEspecificas');
  container.innerHTML = '';

  const form = document.createElement('div');
  form.className = 'opcoes-form';

  if (state.tipo === 'guarda-roupa') {
    form.appendChild(makeSelectField('Número de Portas', 'optPortas', [2,3,4,5,6], state.portas, v => { state.portas = +v; }));
    form.appendChild(makeSelectField('Tipo de Porta', 'optTipoPor', [
      { value: 'abrir',    label: 'Portas de Abrir' },
      { value: 'deslizar', label: 'Portas Deslizantes' },
    ], state.tipoPDoorGuarda, v => { state.tipoPDoorGuarda = v; }));
    form.appendChild(makeSelectField('Número de Gavetas', 'optGavetas', [0,1,2,3,4,5,6], state.gavetas, v => { state.gavetas = +v; }));

  } else if (state.tipo === 'armario') {
    form.appendChild(makeSelectField('Número de Portas', 'optPortasArm', [1,2,3,4], state.portas, v => { state.portas = +v; }));
    form.appendChild(makeToggleField('Armário de Cozinha?', 'optCozinha', state.armarCozinha, v => { state.armarCozinha = v; }));

  } else if (state.tipo === 'estante') {
    form.appendChild(makeSelectField('Número de Prateleiras', 'optPrateleiras', [2,3,4,5,6,7,8], state.prateleiras, v => { state.prateleiras = +v; }));
    form.appendChild(makeToggleField('Terá Porta?', 'optEstantePor', state.estantePorTa, v => { state.estantePorTa = v; }));
  }

  container.appendChild(form);
}

function makeSelectField(label, id, options, currentVal, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'opcao-field';

  const lbl = document.createElement('label');
  lbl.setAttribute('for', id);
  lbl.textContent = label;
  wrap.appendChild(lbl);

  const sel = document.createElement('select');
  sel.id = id;
  options.forEach(opt => {
    const o = document.createElement('option');
    if (typeof opt === 'object') {
      o.value = opt.value;
      o.textContent = opt.label;
      if (opt.value === currentVal) o.selected = true;
    } else {
      o.value = opt;
      o.textContent = opt;
      if (opt == currentVal) o.selected = true;
    }
    sel.appendChild(o);
  });
  sel.addEventListener('change', e => onChange(e.target.value));
  wrap.appendChild(sel);
  return wrap;
}

function makeToggleField(label, id, currentVal, onChange) {
  const wrap = document.createElement('div');
  wrap.className = 'opcao-field';

  const tog = document.createElement('label');
  tog.className = 'toggle-wrap';

  const inp = document.createElement('input');
  inp.type = 'checkbox';
  inp.id = id;
  inp.checked = currentVal;
  inp.addEventListener('change', e => onChange(e.target.checked));

  const track = document.createElement('span');
  track.className = 'toggle-track';

  const lbl = document.createElement('span');
  lbl.className = 'toggle-label';
  lbl.textContent = label;

  tog.appendChild(inp);
  tog.appendChild(track);
  tog.appendChild(lbl);
  wrap.appendChild(tog);
  return wrap;
}

function showStep(el) {
  el.classList.remove('oculto');
}

// ── Dimensões com sincronização number ↔ range
function syncDim(inputId, slId, stateKey, min, max) {
  const inp = document.getElementById(inputId);
  const sl  = document.getElementById(slId);

  function update(val) {
    const v = Math.min(max, Math.max(min, +val));
    inp.value = v;
    sl.value  = v;
    state[stateKey] = v;
    updateSliderFill(sl, min, max);
  }

  inp.addEventListener('input', () => update(inp.value));
  sl.addEventListener('input',  () => update(sl.value));
  updateSliderFill(sl, min, max);
}

function updateSliderFill(sl, min, max) {
  const pct = ((sl.value - min) / (max - min)) * 100;
  sl.style.background = `linear-gradient(to right, #c08552 ${pct}%, rgba(255,255,255,.15) ${pct}%)`;
}

syncDim('dimLargura',     'slLargura',     'largura',     40,  600);
syncDim('dimAltura',      'slAltura',      'altura',      40,  350);
syncDim('dimProfundidade','slProfundidade','profundidade', 20, 120);

// ── Material
document.querySelectorAll('.mat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mat-btn').forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    state.corHex  = btn.dataset.cor;
    state.corNome = btn.dataset.nome;
  });
});

// ── Botão Gerar
btnGerar.addEventListener('click', () => {
  buildMovel();
  viewerPlaceholder.style.display = 'none';
  buildResumo();
  resumoCard.classList.remove('oculto');
});

// ── Resumo
function buildResumo() {
  resumoLista.innerHTML = '';
  const tipoLabel = { 'guarda-roupa': 'Guarda-Roupa', 'armario': 'Armário', 'estante': 'Estante' };

  const items = [
    ['Tipo', tipoLabel[state.tipo]],
    ['Dimensões', `${state.largura} × ${state.altura} × ${state.profundidade} cm`],
    ['Material', state.corNome],
  ];

  if (state.tipo === 'guarda-roupa') {
    items.push(['Portas', state.portas]);
    items.push(['Tipo de porta', state.tipoPDoorGuarda === 'abrir' ? 'De Abrir' : 'Deslizante']);
    items.push(['Gavetas', state.gavetas]);
  } else if (state.tipo === 'armario') {
    items.push(['Portas', state.portas]);
    items.push(['Armário de cozinha', state.armarCozinha ? 'Sim' : 'Não']);
  } else if (state.tipo === 'estante') {
    items.push(['Prateleiras', state.prateleiras]);
    items.push(['Com porta', state.estantePorTa ? 'Sim' : 'Não']);
  }

  items.forEach(([k, v]) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${k}</span><strong>${v}</strong>`;
    resumoLista.appendChild(li);
  });
}

// ── Toolbar botões
document.getElementById('btnReset').addEventListener('click', () => {
  const L = state.largura, H = state.altura, P = state.profundidade;
  const diag = Math.sqrt(L * L + H * H + P * P);
  camera.position.set(diag * 0.6, H * 0.75, diag * 0.85);
  controls.target.set(0, H / 2, 0);
  controls.update();
});

document.getElementById('btnToggleWire').addEventListener('click', () => {
  wireframe = !wireframe;
  if (!movelGroup) return;
  movelGroup.traverse(obj => {
    if (obj.isMesh && obj.material) {
      obj.material.wireframe = wireframe;
    }
  });
});

document.getElementById('btnAbrirPorta').addEventListener('click', () => {
  if (animPortas.length === 0) return;
  portasAbertas = !portasAbertas;
  animPortas.forEach(anim => {
    anim.dir     = portasAbertas ? 1 : -1;
    anim.running = true;
  });
});

// ======================================================
// BOOTSTRAP
// ======================================================
window.addEventListener('DOMContentLoaded', () => {
  initThree();
  // Ajuste inicial do size
  setTimeout(onResize, 100);
});
