// Starter: Three.js scene with staged click-through narrative
let renderer, scene, camera, clock;
let earth, ozoneShell, ozoneHoleMask, spaceGroup, groundGroup, dnaGroup;
let uvBeams = [];
let stage = 0;
let stages = [];
let captions = [];
let o3Molecules = []; // small spheres added during quiz
let quizIndex = 0;
let quizData = [
  {
    q: "Which kind of UV is most responsible for DNA damage when the ozone layer thins?",
    choices: ["UV-A", "UV-B", "UV-C at ground level"],
    correct: 1
  },
  {
    q: "What is a common DNA lesion caused by UV in skin cells?",
    choices: ["Thymine dimers", "Double helix widening", "Extra chromosomes"],
    correct: 0
  },
  {
    q: "Which disease is most directly associated with UV-induced DNA mutations in skin?",
    choices: ["Diabetes", "Basal cell carcinoma", "Tuberculosis"],
    correct: 1
  },
  {
    q: "Excess UV can cloud the eye’s lens. What’s this condition called?",
    choices: ["Glaucoma", "Cataract", "Astigmatism"],
    correct: 1
  },
  {
    q: "In plants like soybean, elevated UV-B can cause mutations and often leads to…",
    choices: ["Higher chlorophyll", "Reduced yield", "More oxygen release"],
    correct: 1
  }
];

const CAPTION_TEXTS = [
  "We start in space. Earth is wrapped by a golden ozone shield that blocks most harmful UV radiation.",
  "A weakened spot appears — the ozone hole. UV rays slip through and race toward the surface.",
  "On the ground, we meet a human. We dive into a single cell… then into the nucleus… and onto the DNA.",
  "UV strikes the DNA. Bonds snap; ‘ladder rungs’ break. Mutations can form if damage isn’t repaired.",
  "Real-world impact (human): mutations can lead to skin cancers (e.g., basal cell carcinoma, squamous cell carcinoma, melanoma) and increase cataract risk.",
  "Plants (e.g., soybean) also suffer under higher UV-B: chloroplast/DNA damage and reduced yield.",
  "Aquatic life (e.g., fish larvae) can be harmed by UV, affecting development and survival.",
  "Quiz time! Answer correctly to restore O₃ molecules and mend the ozone shield."
];

function setCaption(i) {
  const caption = document.getElementById('caption');
  caption.textContent = CAPTION_TEXTS[i] || "";
}

function $(id) { return document.getElementById(id); }

function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 2000);
  camera.position.set(0, 0, 28);
  clock = new THREE.Clock();

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xffffff, 1.0);
  dir.position.set(8, 10, 12);
  scene.add(dir);

  // Space group with Earth + ozone shell
  spaceGroup = new THREE.Group();
  scene.add(spaceGroup);

  // Earth (simple blue sphere)
  const earthGeo = new THREE.SphereGeometry(6, 64, 64);
  const earthMat = new THREE.MeshPhongMaterial({ color: 0x2e7bd6, shininess: 20 });
  earth = new THREE.Mesh(earthGeo, earthMat);
  earth.castShadow = false; earth.receiveShadow = false;
  spaceGroup.add(earth);

  // Ozone shell (golden translucent)
  const shellGeo = new THREE.SphereGeometry(6.6, 64, 64);
  const shellMat = new THREE.MeshPhongMaterial({
    color: 0xffd166, emissive: 0x2b1900, emissiveIntensity: 0.2,
    transparent: true, opacity: 0.35, shininess: 80
  });
  ozoneShell = new THREE.Mesh(shellGeo, shellMat);
  spaceGroup.add(ozoneShell);

  // Ground group (hidden initially)
  groundGroup = new THREE.Group();
  groundGroup.visible = false;
  scene.add(groundGroup);

  // Simple ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 30),
    new THREE.MeshPhongMaterial({ color: 0x1c4b2f, side: THREE.DoubleSide })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -6;
  groundGroup.add(ground);

  // Human placeholder (capsule-like)
  const humanBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(1, 2.2, 8, 16),
    new THREE.MeshPhongMaterial({ color: 0xd1a280 })
  );
  humanBody.position.set(-8, -3.8, 0);
  groundGroup.add(humanBody);

  // Label helper
  function makeLabel(text, color=0xffffff) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 512; canvas.height = 128;
    ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.fillRect(0,0,512,128);
    ctx.font = 'bold 56px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 64);
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(8, 2, 1);
    return spr;
  }

  const humanLabel = makeLabel('Human');
  humanLabel.position.set(-8, -1.2, 0);
  groundGroup.add(humanLabel);

  // Cell (big translucent sphere)
  const cell = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 48, 48),
    new THREE.MeshPhongMaterial({ color: 0x78c6a3, transparent: true, opacity: 0.35 })
  );
  cell.position.set(-1, -3.0, 0.4);
  groundGroup.add(cell);
  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 48),
    new THREE.MeshPhongMaterial({ color: 0x9b6ef3, transparent: true, opacity: 0.6 })
  );
  nucleus.position.set(-1, -3.0, 0.4);
  groundGroup.add(nucleus);

  // DNA group
  dnaGroup = new THREE.Group();
  dnaGroup.visible = false;
  scene.add(dnaGroup);
  buildDNA(dnaGroup);

  // Plant placeholder
  const plant = new THREE.Group();
  plant.visible = false;
  scene.add(plant);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.25, 4, 16),
    new THREE.MeshPhongMaterial({ color: 0x2f7a3e })
  );
  stem.position.set(8, -4, 0);
  plant.add(stem);

  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 24, 24, 0, Math.PI),
    new THREE.MeshPhongMaterial({ color: 0x3fbf76 })
  );
  leaf.scale.set(1.6, 0.6, 1.2);
  leaf.position.set(8.8, -2.4, 0.2);
  plant.add(leaf);

  const plantLabel = makeLabel('Soybean (plant)');
  plantLabel.position.set(8, -0.8, 0);
  plant.add(plantLabel);

  scene.userData.plant = plant;

  // Fish placeholder (as a cute capsule + fin)
  const fish = new THREE.Group();
  fish.visible = false;
  scene.add(fish);

  const fishBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.2, 1.8, 8, 16),
    new THREE.MeshPhongMaterial({ color: 0x57a0ff })
  );
  fishBody.position.set(0, -1.5, -6);
  fish.add(fishBody);

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.8, 1.2, 16),
    new THREE.MeshPhongMaterial({ color: 0x3b7be0 })
  );
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-1.6, -1.5, -6);
  fish.add(tail);

  const fishLabel = makeLabel('Fish (aquatic life)');
  fishLabel.position.set(0, 0.2, -6);
  fish.add(fishLabel);

  scene.userData.fish = fish;

  // UV beams placeholder (created later near ozone hole stage)
  // Stages setup
  setupStages();

  window.addEventListener('resize', onResize);
  renderer.domElement.addEventListener('click', onClick);
  onResize();
  setCaption(0);
  animate();
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // gentle rotations
  if (earth) earth.rotation.y += 0.0015;
  if (ozoneShell) ozoneShell.rotation.y -= 0.001;

  // pulse O3 molecules a bit
  for (const s of o3Molecules) {
    s.scale.setScalar(0.85 + 0.15 * Math.sin(t * 2 + s.userData.phase));
  }

  // UV beams flicker
  uvBeams.forEach((b, i) => {
    b.material.opacity = 0.5 + 0.5 * Math.sin(t * 4 + i);
  });

  renderer.render(scene, camera);
}

function onClick() {
  // advance to next stage unless we're in quiz
  if (stage < stages.length - 1) {
    stage++;
    stages[stage]();
    setCaption(stage);
    if (stage === stages.length - 1) {
      document.getElementById('hint').textContent = "";
    }
  }
}

function setupStages() {
  // 0: Space view (already set)
  stages[0] = () => {
    // reset camera
    camera.position.set(0, 0, 28);
    gsap.to(camera.position, { z: 28, duration: 0.8, ease: "power2.out" });
  };

  // 1: Zoom to ozone hole + UV beams
  stages[1] = () => {
    // create "hole" illusion by hiding a slice (rotate shell and add beams)
    createUVBeams();
    gsap.to(camera.position, { z: 16, duration: 1.4, ease: "power2.out" });
    gsap.to(ozoneShell.material, { opacity: 0.28, duration: 1 });
  };

  // 2: Ground + human + cell
  stages[2] = () => {
    groundGroup.visible = true;
    gsap.to(camera.position, { x: -6, y: -1.5, z: 10, duration: 1.4, ease: "power2.out" });
  };

  // 3: DNA zoom + damage
  stages[3] = () => {
    dnaGroup.visible = true;
    gsap.to(camera.position, { x: -1, y: -3.0, z: 5.5, duration: 1.4, ease: "power2.out" });
    triggerDNADamage();
  };

  // 4: Human impact overlay (stay similar camera)
  stages[4] = () => {
    gsap.fromTo('#caption', { opacity: 0 }, { opacity: 1, duration: 0.6 });
  };

  // 5: Plant stage
  stages[5] = () => {
    const plant = scene.userData.plant;
    plant.visible = true;
    gsap.to(camera.position, { x: 8, y: -1.8, z: 9, duration: 1.3, ease: "power2.out" });
  };

  // 6: Fish stage
  stages[6] = () => {
    const fish = scene.userData.fish;
    fish.visible = true;
    gsap.to(camera.position, { x: 0, y: -0.8, z: 8, duration: 1.3, ease: "power2.out" });
  };

  // 7: Quiz
  stages[7] = () => {
    showQuiz();
  };
}

function createUVBeams() {
  // clear previous if any
  uvBeams.forEach(b => scene.remove(b));
  uvBeams = [];

  const beamMat = new THREE.MeshPhongMaterial({
    color: 0xcea9ff, transparent: true, opacity: 0.5, emissive: 0x6a30ff, emissiveIntensity: 0.4
  });

  for (let i = 0; i < 10; i++) {
    const g = new THREE.CylinderGeometry(0.06, 0.06, 16, 16);
    const m = new THREE.Mesh(g, beamMat.clone());
    m.position.set((Math.random()-0.5)*2, 5 + Math.random()*2, (Math.random()-0.5)*2);
    m.rotation.x = Math.PI/2 + (Math.random()-0.5)*0.2;
    m.rotation.z = (Math.random()-0.5)*0.2;
    spaceGroup.add(m);
    uvBeams.push(m);
  }
}

function buildDNA(group) {
  group.clear();
  const helixRadius = 0.9;
  const helixHeight = 6;
  const turns = 3;
  const steps = 120;

  // backbones
  const matA = new THREE.MeshPhongMaterial({ color: 0xff5e5e, shininess: 80 });
  const matB = new THREE.MeshPhongMaterial({ color: 0x5eb6ff, shininess: 80 });

  const backboneGeo = new THREE.CylinderGeometry(0.06, 0.06, helixHeight, 16);
  const left = new THREE.Mesh(backboneGeo, matA);
  const right = new THREE.Mesh(backboneGeo, matB);
  left.position.set(-helixRadius, 0, 0);
  right.position.set(helixRadius, 0, 0);
  group.add(left, right);

  // rungs
  const rungMat = new THREE.MeshPhongMaterial({ color: 0xfff39a, shininess: 60 });
  for (let i = 0; i <= steps; i += 10) {
    const y = -helixHeight/2 + (i/steps)*helixHeight;
    const rung = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.1), rungMat.clone());
    rung.position.set(0, y, 0);
    rung.userData.breakable = true;
    group.add(rung);
  }

  group.position.set(-1, -3.0, 0.4);
}

function triggerDNADamage() {
  // break some rungs visually
  const rungs = dnaGroup.children.filter(c => c.userData.breakable);
  rungs.forEach((r,i) => {
    if (i % 3 === 0) {
      gsap.to(r.scale, { x: 0, duration: 1.0, delay: 0.15 * (i%5), ease: "back.in(1.4)" });
      gsap.to(r.material, { opacity: 0.3, duration: 1.0 });
    }
  });

  // flash effect
  gsap.fromTo('#hud', { filter: 'brightness(1)' }, { filter: 'brightness(1.5)', duration: 0.15, yoyo: true, repeat: 3 });
}

function showQuiz() {
  const quiz = $('quiz');
  quiz.classList.remove('hidden');
  $('hint').textContent = "";

  quizIndex = 0;
  renderQuizQ();
}

function renderQuizQ() {
  const q = quizData[quizIndex];
  $('question').textContent = q.q;
  const choices = $('choices');
  choices.innerHTML = "";
  q.choices.forEach((c, idx) => {
    const div = document.createElement('div');
    div.className = 'choice';
    div.textContent = c;
    div.onclick = () => handleChoice(idx);
    choices.appendChild(div);
  });
  $('progress').textContent = `Question ${quizIndex+1} of ${quizData.length}`;
}

function handleChoice(idx) {
  const q = quizData[quizIndex];
  const choiceDivs = Array.from($('choices').children);
  choiceDivs.forEach((div, i) => {
    if (i === q.correct) div.classList.add('correct');
    if (i === idx && i !== q.correct) div.classList.add('wrong');
    div.onclick = null;
  });

  const correct = (idx === q.correct);
  if (correct) {
    addO3Molecule();
  } else {
    gsap.fromTo('#quiz-card', { x: 0 }, { x: -6, yoyo: true, repeat: 3, duration: 0.05 });
  }

  setTimeout(() => {
    quizIndex++;
    if (quizIndex < quizData.length) {
      renderQuizQ();
    } else {
      endQuiz();
    }
  }, 600);
}

function addO3Molecule() {
  // add small blue spheres in a triangle cluster randomly around ozone shell surface
  const cluster = new THREE.Group();
  const mat = new THREE.MeshPhongMaterial({ color: 0x78b7ff, emissive: 0x1b3c7a, emissiveIntensity: 0.4 });
  for (let i=0;i<3;i++){
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), mat.clone());
    s.position.set(Math.random()*0.4 - 0.2, Math.random()*0.4 - 0.2, Math.random()*0.4 - 0.2);
    cluster.add(s);
    s.userData.phase = Math.random()*Math.PI*2;
    o3Molecules.push(s);
  }

  // random position on sphere surface
  const R = 6.6;
  const u = Math.random(); const v = Math.random();
  const theta = 2*Math.PI * u;   // around Y
  const phi = Math.acos(2*v - 1); // from top
  const x = R * Math.sin(phi) * Math.cos(theta);
  const y = R * Math.cos(phi);
  const z = R * Math.sin(phi) * Math.sin(theta);
  cluster.position.set(x, y, z);
  ozoneShell.add(cluster);

  // slight pop-in animation
  cluster.scale.set(0.01, 0.01, 0.01);
  gsap.to(cluster.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: "back.out(1.6)" });
}

function endQuiz() {
  $('quiz').classList.add('hidden');
  $('caption').textContent = "Great job! Your answers helped restore O₃ molecules — the shield strengthens. Replay and expand with more scenes, facts, and questions!";
  gsap.to(ozoneShell.material, { opacity: 0.5, duration: 1.2 });
  // Reposition camera to space view again
  gsap.to(camera.position, { x: 0, y: 0, z: 26, duration: 1.6, ease: "power2.inOut" });
}

window.addEventListener('DOMContentLoaded', init);
