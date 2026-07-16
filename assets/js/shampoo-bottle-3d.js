import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Shampoo Bottle 3D Scene
 *
 * Production goals:
 * - Lazy load only when needed
 * - Responsive canvas with pixel-ratio caps
 * - Mouse and touch orbit interaction
 * - Soft studio lighting
 * - Optional environment map support
 * - Explicit cleanup to avoid memory leaks
 */

const DEFAULT_OPTIONS = {
  backgroundColor: 0xf7f4ef,
  bottleColor: 0x122133,
  capColor: 0xe7d7c8,
  labelColor: 0xf8f3eb,
  accentColor: 0xb77f47,
  rotationSpeed: 0.35,
  autoRotate: false,
  maxPixelRatio: 2,
  fov: 42,
  near: 0.1,
  far: 100,
  cameraZ: 6.2,
  enableDamping: true,
  dampingFactor: 0.08,
  minPolarAngle: Math.PI * 0.18,
  maxPolarAngle: Math.PI * 0.82,
  minDistance: 4.6,
  maxDistance: 9,
  lazyThreshold: 0.15,
  useEnvironmentMap: true,
  environmentMapUrls: null,
  onReady: null,
  onError: null,
};

/**
 * Create a reusable 3D shampoo bottle controller.
 *
 * @param {HTMLElement} mountElement - DOM node that owns the canvas.
 * @param {Partial<typeof DEFAULT_OPTIONS>} userOptions - Optional overrides.
 * @returns {{
 *   ready: Promise<void>,
 *   destroy: () => void,
 *   resize: () => void,
 *   scene: THREE.Scene,
 *   camera: THREE.PerspectiveCamera,
 *   renderer: THREE.WebGLRenderer
 * }}
 */
export function createShampooBottleExperience(mountElement, userOptions = {}) {
  if (!(mountElement instanceof HTMLElement)) {
    throw new TypeError('createShampooBottleExperience expects a valid HTMLElement mount point.');
  }

  const options = { ...DEFAULT_OPTIONS, ...userOptions };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    options.fov,
    1,
    options.near,
    options.far,
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });

  renderer.setClearColor(options.backgroundColor, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  mountElement.innerHTML = '';
  mountElement.appendChild(renderer.domElement);

  const root = new THREE.Group();
  scene.add(root);

  const stage = new THREE.Group();
  root.add(stage);

  camera.position.set(0, 0.65, options.cameraZ);
  camera.lookAt(0, 0.35, 0);

  // Studio lighting: soft, layered, and flattering for glossy packaging.
  const ambient = new THREE.AmbientLight(0xffffff, 1.4);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
  keyLight.position.set(2.5, 4.5, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 18;
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xbdd7ff, 0.8);
  fillLight.position.set(-3.5, 1.8, 2.8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xfff1df, 1.1);
  rimLight.position.set(-2.5, 3.4, -4);
  scene.add(rimLight);

  const floor = createFloor();
  scene.add(floor);

  const bottle = createBottleModel(options);
  bottle.position.y = 0.15;
  stage.add(bottle);

  const bottleShadowProxy = createShadowProxy();
  bottleShadowProxy.position.y = -0.92;
  stage.add(bottleShadowProxy);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = options.enableDamping;
  controls.dampingFactor = options.dampingFactor;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.minPolarAngle = options.minPolarAngle;
  controls.maxPolarAngle = options.maxPolarAngle;
  controls.minDistance = options.minDistance;
  controls.maxDistance = options.maxDistance;
  controls.target.set(0, 0.35, 0);
  controls.update();

  const clock = new THREE.Clock();
  let rafId = 0;
  let destroyed = false;
  let isActive = true;
  let environmentTexture = null;
  let observers = [];

  const ready = options.useEnvironmentMap
    ? loadEnvironmentMap(options.environmentMapUrls).then((texture) => {
        if (destroyed) {
          disposeTexture(texture);
          return;
        }

        environmentTexture = texture;
        scene.environment = texture;
        scene.background = null;

        if (typeof options.onReady === 'function') {
          options.onReady({ scene, camera, renderer, controls, bottle });
        }
      }).catch((error) => {
        if (typeof options.onError === 'function') {
          options.onError(error);
          return;
        }
        console.warn('Three.js environment map failed to load.', error);
      })
    : Promise.resolve();

  function animate() {
    if (destroyed) {
      return;
    }

    if (!isActive) {
      rafId = 0;
      return;
    }

    rafId = window.requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();
    const delta = clock.getDelta();

    if (options.autoRotate) {
      bottle.rotation.y += delta * options.rotationSpeed;
    } else {
      bottle.rotation.y = Math.sin(elapsed * 0.22) * 0.12;
      bottle.rotation.x = Math.sin(elapsed * 0.17) * 0.03;
    }

    bottle.rotation.z = Math.sin(elapsed * 0.14) * 0.02;
    bottleShadowProxy.scale.setScalar(1 + Math.sin(elapsed * 0.25) * 0.015);

    controls.update();
    renderer.render(scene, camera);
  }

  function resize() {
    if (destroyed) {
      return;
    }

    const width = mountElement.clientWidth || 1;
    const height = mountElement.clientHeight || Math.max(420, Math.round(width * 1.2));
    const pixelRatio = Math.min(window.devicePixelRatio || 1, options.maxPixelRatio);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
  }

  function destroy() {
    if (destroyed) {
      return;
    }

    destroyed = true;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);

    for (const observer of observers) {
      observer.disconnect();
    }
    observers = [];

    controls.dispose();

    scene.traverse((object) => {
      if (!object.isMesh) {
        return;
      }

      object.geometry?.dispose?.();

      if (Array.isArray(object.material)) {
        for (const material of object.material) {
          disposeMaterial(material);
        }
      } else {
        disposeMaterial(object.material);
      }
    });
    scene.environment = null;
    scene.background = null;
    if (environmentTexture) {
      disposeTexture(environmentTexture);
      environmentTexture = null;
    }

    renderer.dispose();
    renderer.forceContextLoss?.();

    if (renderer.domElement.parentNode === mountElement) {
      mountElement.removeChild(renderer.domElement);
    }

    mountElement.innerHTML = '';
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  animate();

  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isActive = entry.isIntersecting;
          if (entry.isIntersecting && rafId === 0) {
            animate();
            resize();
          }
        }
      },
      { threshold: options.lazyThreshold },
    );

    observer.observe(mountElement);
    observers.push(observer);
  }

  return {
    ready,
    destroy,
    resize,
    scene,
    camera,
    renderer,
  };
}

/**
 * Lazy load the module and create the experience only when the target is visible.
 * This keeps initial page load light and avoids unnecessary WebGL work.
 *
 * @param {string | HTMLElement} target - CSS selector or mount element.
 * @param {Partial<typeof DEFAULT_OPTIONS>} userOptions - Optional overrides.
 * @returns {Promise<null | { destroy: () => void; resize: () => void; ready: Promise<void> }>}
 */
export async function lazyLoadShampooBottleExperience(target, userOptions = {}) {
  const mountElement = typeof target === 'string' ? document.querySelector(target) : target;

  if (!(mountElement instanceof HTMLElement)) {
    throw new TypeError('lazyLoadShampooBottleExperience expects a selector or HTMLElement that exists in the document.');
  }

  const createExperience = () => createShampooBottleExperience(mountElement, userOptions);

  if (typeof IntersectionObserver === 'undefined') {
    return createExperience();
  }

  return new Promise((resolve) => {
    const observer = new IntersectionObserver(
      async (entries, io) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting) {
          return;
        }

        io.disconnect();
        const experience = createExperience();
        await experience.ready;
        resolve(experience);
      },
      { root: null, rootMargin: '200px 0px', threshold: 0.12 },
    );

    observer.observe(mountElement);
  });
}

function createBottleModel(options) {
  const bottle = new THREE.Group();

  const glassGeometry = new THREE.CylinderGeometry(0.88, 0.98, 2.95, 96, 1, false);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: options.bottleColor,
    metalness: 0.1,
    roughness: 0.18,
    transmission: 0.7,
    thickness: 0.8,
    transparent: true,
    opacity: 0.96,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    ior: 1.42,
  });

  const bottleBody = new THREE.Mesh(glassGeometry, glassMaterial);
  bottleBody.castShadow = true;
  bottleBody.receiveShadow = true;
  bottle.add(bottleBody);

  const liquidGeometry = new THREE.CylinderGeometry(0.82, 0.9, 2.55, 96, 1, false);
  const liquidMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x183248,
    roughness: 0.26,
    metalness: 0.02,
    transparent: true,
    opacity: 0.78,
  });

  const liquid = new THREE.Mesh(liquidGeometry, liquidMaterial);
  liquid.position.y = -0.1;
  bottle.add(liquid);

  const labelGeometry = new THREE.BoxGeometry(1.42, 1.5, 0.08);
  const labelMaterial = new THREE.MeshStandardMaterial({
    color: options.labelColor,
    roughness: 0.92,
    metalness: 0.02,
  });

  const label = new THREE.Mesh(labelGeometry, labelMaterial);
  label.position.set(0, -0.08, 0.9);
  bottle.add(label);

  const accentBandGeometry = new THREE.CylinderGeometry(0.83, 0.91, 0.14, 96, 1, false);
  const accentBandMaterial = new THREE.MeshStandardMaterial({
    color: options.accentColor,
    roughness: 0.45,
    metalness: 0.08,
  });

  const accentBand = new THREE.Mesh(accentBandGeometry, accentBandMaterial);
  accentBand.position.y = -1.0;
  bottle.add(accentBand);

  const shoulderGeometry = new THREE.SphereGeometry(0.96, 96, 48, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const shoulder = new THREE.Mesh(shoulderGeometry, glassMaterial.clone());
  shoulder.scale.y = 0.55;
  shoulder.position.y = 1.24;
  bottle.add(shoulder);

  const neckGeometry = new THREE.CylinderGeometry(0.48, 0.56, 0.72, 72, 1, false);
  const neck = new THREE.Mesh(neckGeometry, glassMaterial.clone());
  neck.position.y = 1.82;
  bottle.add(neck);

  const capGeometry = new THREE.CylinderGeometry(0.57, 0.66, 0.72, 72, 1, false);
  const capMaterial = new THREE.MeshPhysicalMaterial({
    color: options.capColor,
    roughness: 0.35,
    metalness: 0.18,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
  });

  const cap = new THREE.Mesh(capGeometry, capMaterial);
  cap.position.y = 2.38;
  cap.castShadow = true;
  bottle.add(cap);

  const pumpGeometry = new THREE.BoxGeometry(0.52, 0.16, 0.82);
  const pumpMaterial = new THREE.MeshStandardMaterial({
    color: 0x74808e,
    roughness: 0.5,
    metalness: 0.22,
  });

  const pump = new THREE.Mesh(pumpGeometry, pumpMaterial);
  pump.position.set(0.16, 2.82, 0.06);
  pump.rotation.z = -0.08;
  bottle.add(pump);

  const spoutGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.88, 24);
  const spout = new THREE.Mesh(spoutGeometry, pumpMaterial.clone());
  spout.position.set(0.58, 3.08, 0.18);
  spout.rotation.z = Math.PI * 0.42;
  bottle.add(spout);

  const highlight = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 2.2),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  highlight.position.set(-0.42, 0.1, 0.86);
  bottle.add(highlight);

  bottle.rotation.set(-0.04, -0.35, 0.04);
  return bottle;
}

function createFloor() {
  const geometry = new THREE.CircleGeometry(3.8, 96);
  const material = new THREE.MeshStandardMaterial({
    color: 0xefe6db,
    roughness: 1,
    metalness: 0,
  });

  const floor = new THREE.Mesh(geometry, material);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.position.y = -1.58;
  return floor;
}

function createShadowProxy() {
  const geometry = new THREE.CircleGeometry(1.45, 64);
  const material = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });

  const shadow = new THREE.Mesh(geometry, material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.2, 0.45, 1.2);
  return shadow;
}

function loadEnvironmentMap(environmentMapUrls) {
  if (Array.isArray(environmentMapUrls) && environmentMapUrls.length === 6) {
    return new Promise((resolve, reject) => {
      const loader = new THREE.CubeTextureLoader();
      loader.load(
        environmentMapUrls,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          resolve(texture);
        },
        undefined,
        reject,
      );
    });
  }

  // Lightweight fallback environment map generated from a neutral cube texture-like scene.
  // In production, replace this with an HDR or six-face studio environment.
  return Promise.resolve(createFallbackEnvironmentMap());
}

function createFallbackEnvironmentMap() {
  const faces = [
    createEnvFace('#fbf7f1', '#e8ddd0'),
    createEnvFace('#f7f2ea', '#dbd0c3'),
    createEnvFace('#f2ece4', '#d8cec1'),
    createEnvFace('#f8f3ec', '#e7ded1'),
    createEnvFace('#f0e8df', '#d7cabd'),
    createEnvFace('#f6f0e8', '#e4d9cb'),
  ];

  const texture = new THREE.CubeTexture(faces);
  texture.needsUpdate = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createEnvFace(startColor, endColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;

  const context = canvas.getContext('2d');
  if (!context) {
    return canvas;
  }

  const gradient = context.createLinearGradient(0, 0, 32, 32);
  gradient.addColorStop(0, startColor);
  gradient.addColorStop(1, endColor);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);

  return canvas;
}

function disposeMaterial(material) {
  if (!material) {
    return;
  }

  for (const value of Object.values(material)) {
    if (value && value.isTexture && value !== material.envMap) {
      value.dispose();
    }
  }

  material.dispose?.();
}

function disposeTexture(texture) {
  texture?.dispose?.();
}
