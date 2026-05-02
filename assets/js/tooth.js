// Зміна слів (без змін)
const words = ["Інноваційні", "Комфортні", "Ефективні", "Безболісні"];
let wordIndex = 0;
const changingText = document.getElementById("changing-text");
function cycleWord() {
  changingText.classList.add("fade-out");
  setTimeout(() => {
    wordIndex = (wordIndex + 1) % words.length;
    changingText.textContent = words[wordIndex];
    changingText.classList.remove("fade-out");
  }, 600);
}
setInterval(cycleWord, 4000);

/* ── Налаштування Three.js ── */
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

// alpha: true робить фон canvas прозорим!
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.z = 10; // Підбери значення, щоб зуб був потрібного розміру

// Світло (щоб PBR матеріали працювали)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

/* ── Завантаження моделі та Прелоадер ── */
const preloader = document.getElementById('preloader');
const progressText = document.getElementById('progress-text');
const progressFill = document.getElementById('progress-fill');

let toothModel;
const loader = new THREE.GLTFLoader();

loader.load(
  'models/tooth.glb', // Твій шлях до моделі
  (gltf) => {
    toothModel = gltf.scene;
    
    // Налаштовуємо матеріали (як ти робив раніше)
    toothModel.traverse((child) => {
      if (child.isMesh) {
        child.material.color.setRGB(0.9, 0.9, 0.9);
        child.material.metalness = 0;
        child.material.roughness = 0.4;
      }
    });

    // Центруємо модель
    const box = new THREE.Box3().setFromObject(toothModel);
    const center = box.getCenter(new THREE.Vector3());
    toothModel.position.sub(center);

    scene.add(toothModel);

    // Ховаємо прелоадер
    progressText.innerText = '100%';
    progressFill.style.width = '100%';
    setTimeout(() => {
      preloader.style.opacity = '0';
      setTimeout(() => preloader.style.visibility = 'hidden', 600);
    }, 300);
  },
  (xhr) => {
    if (xhr.total > 0) {
      const percentComplete = (xhr.loaded / xhr.total * 100).toFixed(0);
      progressText.innerText = `${percentComplete}%`;
      progressFill.style.width = `${percentComplete}%`;
    }
  },
  (error) => console.error('Помилка завантаження:', error)
);

/* ── Інтерактив та Анімація ── */
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener("mousemove", (e) => {
  mouseX = (e.clientX - windowHalfX) / windowHalfX;
  mouseY = (e.clientY - windowHalfY) / windowHalfY;
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  if (toothModel) {
    const time = clock.getElapsedTime();

    // Плавний рух (lerp) від мишки. Налаштуй 0.5 для сили повороту
    targetX = mouseX * 0.5; 
    targetY = mouseY * 0.5;

    toothModel.rotation.y += 0.05 * (targetX - toothModel.rotation.y);
    toothModel.rotation.x += 0.05 * (targetY - toothModel.rotation.x);

    // Левітація (синус/косинус)
    toothModel.position.y = Math.sin(time * 2) * 0.2;
  }

  renderer.render(scene, camera);
}
animate();

// Ресайз вікна
window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});