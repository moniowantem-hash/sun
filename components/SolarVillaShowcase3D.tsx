'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  CloudSun,
  Home,
  Move3d,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { AppView, Language, SystemSizingResult } from '@/lib/types';
import { Translations } from '@/lib/i18n';

export type LifecyclePillarId = 'studio' | 'optimizer' | 'monitor';

interface SolarVillaShowcase3DProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  onNavigate: (view: AppView) => void;
}

interface PillarCameraPreset {
  camPos: [number, number, number];
  target: [number, number, number];
  anchor: [number, number, number];
}

const PILLAR_PRESETS: Record<LifecyclePillarId, PillarCameraPreset> = {
  studio: {
    camPos: [7.6, 5.2, 8.6],
    target: [0.15, 1.55, 0.1],
    anchor: [0.45, 3.05, 0.25],
  },
  optimizer: {
    camPos: [-7.1, 3.4, 6.4],
    target: [-2.1, 1.2, 0.3],
    anchor: [-2.65, 1.75, 0.55],
  },
  monitor: {
    camPos: [5.4, 6.3, 9.6],
    target: [0.25, 2.75, -0.25],
    anchor: [2.15, 4.45, -1.05],
  },
};

const OVERVIEW_CAM: { pos: [number, number, number]; target: [number, number, number] } = {
  pos: [7.8, 5.4, 8.9],
  target: [-0.2, 1.55, 0.1],
};

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Softpipe/i.test(renderer);
  } catch {
    return false;
  }
}

function createSolarPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#091f42';
    ctx.fillRect(0, 0, 512, 512);

    const cols = 6;
    const rows = 10;
    const padX = 14;
    const padY = 14;
    const cellW = (512 - padX * 2) / cols;
    const cellH = (512 - padY * 2) / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = padX + c * cellW + 2;
        const y = padY + r * cellH + 2;
        const w = cellW - 4;
        const h = cellH - 4;

        const grad = ctx.createLinearGradient(x, y, x + w, y + h);
        grad.addColorStop(0, '#0f3063');
        grad.addColorStop(0.5, '#133a75');
        grad.addColorStop(1, '#0b2248');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);

        ctx.strokeStyle = 'rgba(180, 214, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y);
        ctx.lineTo(x + w * 0.5, y + h);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = '#dce2ea';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 502);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createGroundGridTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDark ? '#08172b' : '#f3ebdc';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = isDark
      ? 'rgba(56, 189, 248, 0.08)'
      : 'rgba(10, 25, 47, 0.06)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export default function SolarVillaShowcase3D({
  lang,
  t,
  sizing,
  onNavigate,
}: SolarVillaShowcase3DProps) {
  const [activePillar, setActivePillar] = useState<LifecyclePillarId>('studio');
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const reducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) {
        return () => {};
      }
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    () => false
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const hotspotBtnRefs = useRef<Record<LifecyclePillarId, HTMLButtonElement | null>>({
    studio: null,
    optimizer: null,
    monitor: null,
  });

  const activePillarRef = useRef<LifecyclePillarId>('studio');
  const hoveredPillarRef = useRef<LifecyclePillarId | null>(null);
  const cameraGlideRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...OVERVIEW_CAM.pos),
    target: new THREE.Vector3(...OVERVIEW_CAM.target),
  });

  useEffect(() => {
    activePillarRef.current = activePillar;
  }, [activePillar]);

  const focusPillar = (pillar: LifecyclePillarId) => {
    setActivePillar(pillar);
    const preset = PILLAR_PRESETS[pillar];
    cameraGlideRef.current.pos.set(...preset.camPos);
    cameraGlideRef.current.target.set(...preset.target);
    cameraGlideRef.current.active = true;
  };

  const resetCameraView = () => {
    cameraGlideRef.current.pos.set(...OVERVIEW_CAM.pos);
    cameraGlideRef.current.target.set(...OVERVIEW_CAM.target);
    cameraGlideRef.current.active = true;
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglReady(false));
      return;
    }

    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(mount.clientWidth, 320);
    const initH = Math.max(mount.clientHeight, 360);
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialDark = document.documentElement.classList.contains('dark');
    scene.background = new THREE.Color(initialDark ? '#071426' : '#FAF7F0');
    scene.fog = new THREE.Fog(initialDark ? '#071426' : '#FAF7F0', 18, 36);

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 100);
    camera.position.set(...OVERVIEW_CAM.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...OVERVIEW_CAM.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 5.4;
    controls.maxDistance = 14.5;
    controls.minPolarAngle = 0.38;
    controls.maxPolarAngle = Math.PI * 0.47;

    const cancelGlide = () => {
      cameraGlideRef.current.active = false;
    };
    controls.addEventListener('start', cancelGlide);

    // Environment reflections via PMREM + RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Lighting setup
    const hemiLight = new THREE.HemisphereLight(
      initialDark ? 0x8ec5ff : 0xfff8ea,
      initialDark ? 0x0b1629 : 0xe4d8c0,
      initialDark ? 0.72 : 0.95
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      0xffe7bd,
      initialDark ? 1.85 : 2.25
    );
    sunLight.position.set(6.5, 9.5, 5.5);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 26;
      sunLight.shadow.camera.left = -6.5;
      sunLight.shadow.camera.right = 6.5;
      sunLight.shadow.camera.top = 6.5;
      sunLight.shadow.camera.bottom = -6.5;
      sunLight.shadow.bias = -0.0005;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9bc4ff, 0.55);
    rimLight.position.set(-7, 4, -6);
    scene.add(rimLight);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // Ground plane & landscaped solar plinth
    let lightGridTex = trackTex(createGroundGridTexture(false));
    let darkGridTex = trackTex(createGroundGridTexture(true));

    const groundMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: initialDark ? darkGridTex : lightGridTex,
        roughness: 0.94,
        metalness: 0.02,
      })
    );
    const groundMesh = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(15, 64)),
      groundMat
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -0.02;
    groundMesh.receiveShadow = !isSoftwareGl;
    scene.add(groundMesh);

    // Root Villa Assembly
    const villaRoot = new THREE.Group();
    scene.add(villaRoot);

    // Shared SunCell materials
    const stuccoMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFFDF7',
        roughness: 0.88,
        metalness: 0.02,
      })
    );
    const warmTrimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E6DEC8',
        roughness: 0.78,
        metalness: 0.04,
      })
    );
    const navySteelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0A192F',
        roughness: 0.36,
        metalness: 0.58,
      })
    );
    const glassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#93c5fd',
        roughness: 0.14,
        metalness: 0.18,
        transparent: true,
        opacity: 0.62,
        emissive: new THREE.Color('#FFB000'),
        emissiveIntensity: 0.18,
      })
    );
    const warmWindowGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffd98e',
        roughness: 0.35,
        metalness: 0.05,
        emissive: new THREE.Color('#FFB000'),
        emissiveIntensity: 0.42,
      })
    );
    const deckWoodMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#c9a87c',
        roughness: 0.82,
        metalness: 0.02,
      })
    );
    const lawnMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#8aa86e',
        roughness: 0.92,
        metalness: 0.0,
      })
    );
    const pvTex = trackTex(createSolarPanelTexture());
    const pvCellMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: pvTex,
        roughness: 0.25,
        metalness: 0.38,
        emissive: new THREE.Color('#1d4ed8'),
        emissiveIntensity: 0.15,
      })
    );
    const aluFrameMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#d8dee8',
        roughness: 0.28,
        metalness: 0.82,
      })
    );
    const inverterAccentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FF224C',
        roughness: 0.3,
        metalness: 0.25,
        emissive: new THREE.Color('#FF224C'),
        emissiveIntensity: 0.45,
      })
    );
    const limeLedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#D4F128',
        roughness: 0.25,
        metalness: 0.15,
        emissive: new THREE.Color('#D4F128'),
        emissiveIntensity: 0.85,
      })
    );
    const sunOrbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFB000',
        roughness: 0.25,
        metalness: 0.05,
        emissive: new THREE.Color('#FFB000'),
        emissiveIntensity: 1.05,
      })
    );
    const sunBeamMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFB000',
        roughness: 0.4,
        metalness: 0.0,
        transparent: true,
        opacity: 0.16,
        emissive: new THREE.Color('#FFB000'),
        emissiveIntensity: 0.55,
        depthWrite: false,
      })
    );
    const cloudMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFFDF7',
        roughness: 0.72,
        metalness: 0.02,
        transparent: true,
        opacity: 0.86,
      })
    );

    // 1. Plinth, Terrace & Landscaped Courtyard
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 0.24, 5.2)),
      navySteelMat
    );
    plinth.position.set(0, 0.12, 0);
    plinth.receiveShadow = !isSoftwareGl;
    villaRoot.add(plinth);

    const upperDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.4, 0.12, 4.8)),
      warmTrimMat
    );
    upperDeck.position.set(0, 0.28, 0);
    upperDeck.receiveShadow = !isSoftwareGl;
    villaRoot.add(upperDeck);

    const patioDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.08, 1.9)),
      deckWoodMat
    );
    patioDeck.position.set(1.5, 0.36, 1.25);
    patioDeck.receiveShadow = !isSoftwareGl;
    villaRoot.add(patioDeck);

    const gardenStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.3, 0.09, 1.45)),
      lawnMat
    );
    gardenStrip.position.set(-1.7, 0.35, 1.45);
    gardenStrip.receiveShadow = !isSoftwareGl;
    villaRoot.add(gardenStrip);

    // Subtle low architectural shrubs
    const shrubOffsets: [number, number, number][] = [
      [-2.35, 0.48, 1.75],
      [-1.75, 0.45, 1.82],
      [-1.15, 0.5, 1.65],
    ];
    for (const [sx, sy, sz] of shrubOffsets) {
      const shrub = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.22, 16, 12)),
        lawnMat
      );
      shrub.scale.set(1.15, 0.78, 1.0);
      shrub.position.set(sx, sy, sz);
      shrub.castShadow = !isSoftwareGl;
      villaRoot.add(shrub);
    }

    // 2. Villa Architectural Structure & Roof PV Studio Group ('studio')
    const studioGroup = new THREE.Group();
    studioGroup.userData.pillar = 'studio';
    villaRoot.add(studioGroup);

    // Ground floor main living volume
    const groundMass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.4, 1.45, 3.0)),
      stuccoMat
    );
    groundMass.position.set(-0.25, 1.06, -0.55);
    groundMass.castShadow = !isSoftwareGl;
    groundMass.receiveShadow = !isSoftwareGl;
    studioGroup.add(groundMass);

    // Right wing kitchen/living extension
    const eastWing = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.2, 1.35, 2.15)),
      stuccoMat
    );
    eastWing.position.set(1.65, 1.01, 0.25);
    eastWing.castShadow = !isSoftwareGl;
    eastWing.receiveShadow = !isSoftwareGl;
    studioGroup.add(eastWing);

    // Mid-level navy architectural slab
    const midSlab = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.15, 0.16, 3.65)),
      navySteelMat
    );
    midSlab.position.set(0.15, 1.84, -0.32);
    midSlab.castShadow = !isSoftwareGl;
    midSlab.receiveShadow = !isSoftwareGl;
    studioGroup.add(midSlab);

    // Panoramic Living Room Glass Curtain Wall + Mullions
    const frontGlass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.3, 1.08, 0.08)),
      glassMat
    );
    frontGlass.position.set(0.35, 1.0, 0.96);
    studioGroup.add(frontGlass);

    const interiorGlow = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.05, 0.88, 0.04)),
      warmWindowGlowMat
    );
    interiorGlow.position.set(0.35, 0.98, 0.88);
    studioGroup.add(interiorGlow);

    for (const mx of [-0.8, 0.35, 1.5]) {
      const mullion = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.07, 1.15, 0.12)),
        navySteelMat
      );
      mullion.position.set(mx, 1.01, 0.97);
      studioGroup.add(mullion);
    }

    // Pergola shading slats above patio
    for (let i = 0; i < 6; i += 1) {
      const slat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, 0.08, 1.25)),
        navySteelMat
      );
      slat.position.set(0.75 + i * 0.32, 1.84, 1.35);
      slat.castShadow = !isSoftwareGl;
      studioGroup.add(slat);
    }

    // Upper-floor solar pavilion
    const upperMass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.85, 1.15, 2.5)),
      stuccoMat
    );
    upperMass.position.set(-0.2, 2.48, -0.58);
    upperMass.castShadow = !isSoftwareGl;
    upperMass.receiveShadow = !isSoftwareGl;
    studioGroup.add(upperMass);

    // Upper panoramic corner window
    const upperGlass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.15, 0.72, 0.08)),
      glassMat
    );
    upperGlass.position.set(0.25, 2.48, 0.69);
    studioGroup.add(upperGlass);

    // Pitched roof canopy + fascia
    const roofGroup = new THREE.Group();
    roofGroup.position.set(-0.15, 3.16, -0.55);
    roofGroup.rotation.x = 0.22; // ~12.6° tilt facing south (+Z)
    studioGroup.add(roofGroup);

    const roofDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.5, 0.14, 3.1)),
      navySteelMat
    );
    roofDeck.castShadow = !isSoftwareGl;
    roofDeck.receiveShadow = !isSoftwareGl;
    roofGroup.add(roofDeck);

    // Two rows of 5 framed 550W PV Panels (10 solar modules)
    const panelGeom = trackGeo(new THREE.BoxGeometry(0.72, 0.05, 1.12));
    const railGeom = trackGeo(new THREE.BoxGeometry(4.1, 0.04, 0.06));

    for (const railZ of [-0.62, 0.62]) {
      const rail = new THREE.Mesh(railGeom, aluFrameMat);
      rail.position.set(0, 0.09, railZ);
      roofGroup.add(rail);
    }

    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const px = -1.62 + col * 0.81;
        const pz = -0.64 + row * 1.28;
        const panel = new THREE.Mesh(panelGeom, pvCellMat);
        panel.position.set(px, 0.14, pz);
        panel.castShadow = !isSoftwareGl;
        roofGroup.add(panel);
      }
    }

    // Tag all studio meshes for raycast lookup
    studioGroup.traverse((obj) => {
      obj.userData.pillar = 'studio';
    });

    // 3. Hardware Alcove: Hybrid Inverter & LiFePO4 Battery Stack ('optimizer')
    const optimizerGroup = new THREE.Group();
    optimizerGroup.position.set(-2.58, 0.35, -0.15);
    villaRoot.add(optimizerGroup);

    // Technical concrete pad & backing frame
    const techPad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.95, 0.1, 2.05)),
      navySteelMat
    );
    techPad.position.set(-0.08, 0.04, 0);
    techPad.receiveShadow = !isSoftwareGl;
    optimizerGroup.add(techPad);

    // Hybrid Inverter Chassis (Growatt SPF 5000ES inspired)
    const inverterBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.72, 0.56)),
      stuccoMat
    );
    inverterBody.position.set(0.06, 1.05, -0.42);
    inverterBody.castShadow = !isSoftwareGl;
    optimizerGroup.add(inverterBody);

    const inverterDisplayBezel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.05, 0.24, 0.38)),
      navySteelMat
    );
    inverterDisplayBezel.position.set(-0.11, 1.12, -0.42);
    optimizerGroup.add(inverterDisplayBezel);

    const inverterAccentStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.07, 0.5)),
      inverterAccentMat
    );
    inverterAccentStripe.position.set(-0.11, 0.86, -0.42);
    optimizerGroup.add(inverterAccentStripe);

    // Dual LiFePO4 48V 100Ah Battery Cabinet Stack
    for (let tier = 0; tier < 2; tier += 1) {
      const unitY = 0.36 + tier * 0.42;
      const batteryChassis = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.46, 0.34, 0.72)),
        navySteelMat
      );
      batteryChassis.position.set(-0.02, unitY, 0.42);
      batteryChassis.castShadow = !isSoftwareGl;
      optimizerGroup.add(batteryChassis);

      const batteryFace = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.04, 0.26, 0.64)),
        warmTrimMat
      );
      batteryFace.position.set(-0.26, unitY, 0.42);
      optimizerGroup.add(batteryFace);

      // Lime SoC indicator bar
      const socBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.05, 0.05, 0.44)),
        limeLedMat
      );
      socBar.position.set(-0.27, unitY + 0.05, 0.42);
      optimizerGroup.add(socBar);
    }

    // DC Solar Conduit running from roof down into inverter & battery rack
    const conduitVert = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.95, 12)),
      limeLedMat
    );
    conduitVert.position.set(0.12, 2.02, -0.42);
    optimizerGroup.add(conduitVert);

    const conduitBus = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.85, 12)),
      inverterAccentMat
    );
    conduitBus.rotation.x = Math.PI / 2;
    conduitBus.position.set(0.02, 0.75, 0.0);
    optimizerGroup.add(conduitBus);

    optimizerGroup.traverse((obj) => {
      obj.userData.pillar = 'optimizer';
    });

    // 4. Overhead Solar Irradiance & Weather Canopy ('monitor')
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(1.9, 4.35, -1.05);
    villaRoot.add(monitorGroup);

    // Sun Orb
    const sunOrb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.48, 28, 20)),
      sunOrbMat
    );
    sunOrb.position.set(0.45, 0.25, -0.15);
    monitorGroup.add(sunOrb);

    // Subtle Perez POA Solar Irradiance Cones aimed toward the roof panels
    const beamOffsets: [number, number, number][] = [
      [-0.8, -1.0, 0.3],
      [-1.3, -1.05, 0.55],
    ];
    for (const [bx, by, bz] of beamOffsets) {
      const beam = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.12, 0.56, 2.35, 20, 1, true)),
        sunBeamMat
      );
      beam.position.set(bx, by, bz);
      beam.rotation.z = -0.62;
      beam.rotation.x = 0.24;
      monitorGroup.add(beam);
    }

    // Procedural Stylized Cloud Puff Cluster
    const cloudCluster = new THREE.Group();
    cloudCluster.position.set(-1.05, 0.35, 0.65);
    const cloudPuffs: [number, number, number, number][] = [
      [0, 0, 0, 0.36],
      [-0.34, -0.06, 0.05, 0.27],
      [0.36, -0.05, -0.04, 0.28],
      [0.12, 0.14, 0.06, 0.26],
    ];
    for (const [cx, cy, cz, cr] of cloudPuffs) {
      const puff = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(cr, 18, 14)),
        cloudMat
      );
      puff.position.set(cx, cy, cz);
      cloudCluster.add(puff);
    }
    monitorGroup.add(cloudCluster);

    monitorGroup.traverse((obj) => {
      obj.userData.pillar = 'monitor';
    });

    // Raycaster for direct 3D mesh clicks and hover detection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;

    const resolveHitPillar = (
      clientX: number,
      clientY: number
    ): LifecyclePillarId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(villaRoot.children, true);
      for (const hit of hits) {
        const p = hit.object.userData.pillar as LifecyclePillarId | undefined;
        if (p) return p;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      hoveredPillarRef.current = resolveHitPillar(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      pointerDownPos = null;
      if (dist < 6) {
        const hit = resolveHitPillar(e.clientX, e.clientY);
        if (hit) {
          focusPillar(hit);
        }
      }
    };

    const onPointerLeave = () => {
      hoveredPillarRef.current = null;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // Theme observer so Light/Dark mode toggles update 3D sky/ground live
    const syncSceneTheme = () => {
      const darkNow = document.documentElement.classList.contains('dark');
      const bgHex = darkNow ? '#071426' : '#FAF7F0';
      (scene.background as THREE.Color).set(bgHex);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.set(bgHex);
      }
      groundMat.map = darkNow ? darkGridTex : lightGridTex;
      groundMat.needsUpdate = true;
      hemiLight.color.setHex(darkNow ? 0x8ec5ff : 0xfff8ea);
      hemiLight.groundColor.setHex(darkNow ? 0x0b1629 : 0xe4d8c0);
      hemiLight.intensity = darkNow ? 0.72 : 0.95;
      sunLight.intensity = darkNow ? 1.85 : 2.25;
      stuccoMat.color.set(darkNow ? '#EFE8D8' : '#FFFDF7');
    };

    const themeObserver = new MutationObserver(syncSceneTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 280);
      const h = Math.max(Math.round(entry.contentRect.height), 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mount);

    // Software-WebGL fenceSync frame pacer
    const glCtx = isSoftwareGl ? (renderer.getContext() as WebGL2RenderingContext) : null;
    let rafId = 0;
    let timerId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (!glCtx || typeof glCtx.fenceSync !== 'function') {
        rafId = requestAnimationFrame(cb);
        return;
      }
      const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        rafId = requestAnimationFrame(cb);
        return;
      }
      glCtx.flush();
      const poll = () => {
        if (disposed) {
          glCtx.deleteSync(sync);
          return;
        }
        const status = glCtx.clientWaitSync(sync, 0, 0);
        if (status === glCtx.WAIT_FAILED) {
          glCtx.deleteSync(sync);
          rafId = requestAnimationFrame(cb);
          return;
        }
        if (status === glCtx.TIMEOUT_EXPIRED) {
          timerId = window.setTimeout(poll, 4);
        } else {
          glCtx.deleteSync(sync);
          rafId = requestAnimationFrame(cb);
        }
      };
      timerId = window.setTimeout(poll, 4);
    };

    // Pre-allocated vectors for zero-GC animation loop
    const projVec = new THREE.Vector3();
    const startTime = performance.now();
    let prevTime = startTime;

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - prevTime) / 1000, 0.08);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      // Subtle living animations (disabled when prefers-reduced-motion)
      if (!isReduced) {
        cloudCluster.position.x = -1.05 + Math.sin(elapsed * 0.65) * 0.24;
        cloudCluster.position.y = 0.35 + Math.cos(elapsed * 0.9) * 0.06;
        sunOrb.position.y = 0.25 + Math.sin(elapsed * 1.1) * 0.05;
      }

      // Smooth highlight feedback tied to active or hovered pillar
      const currentActive = activePillarRef.current;
      const currentHover = hoveredPillarRef.current;

      const pvTargetEmissive =
        currentActive === 'studio' ? 0.42 : currentHover === 'studio' ? 0.28 : 0.14;
      const invTargetEmissive =
        currentActive === 'optimizer'
          ? 0.95
          : currentHover === 'optimizer'
            ? 0.68
            : 0.38;
      const sunTargetEmissive =
        currentActive === 'monitor'
          ? 1.45
          : currentHover === 'monitor'
            ? 1.25
            : 0.92;
      const beamTargetOpacity =
        currentActive === 'monitor' ? 0.26 : currentHover === 'monitor' ? 0.2 : 0.13;

      pvCellMat.emissiveIntensity +=
        (pvTargetEmissive - pvCellMat.emissiveIntensity) * Math.min(1, dt * 8);
      inverterAccentMat.emissiveIntensity +=
        (invTargetEmissive - inverterAccentMat.emissiveIntensity) * Math.min(1, dt * 8);
      limeLedMat.emissiveIntensity +=
        ((currentActive === 'optimizer' ? 1.3 : 0.8) - limeLedMat.emissiveIntensity) *
        Math.min(1, dt * 8);
      sunOrbMat.emissiveIntensity +=
        (sunTargetEmissive - sunOrbMat.emissiveIntensity) * Math.min(1, dt * 8);
      sunBeamMat.opacity += (beamTargetOpacity - sunBeamMat.opacity) * Math.min(1, dt * 8);

      // Smooth camera glide when clicking a hotspot/pillar tab
      if (cameraGlideRef.current.active) {
        if (isReduced || isSoftwareGl) {
          camera.position.copy(cameraGlideRef.current.pos);
          controls.target.copy(cameraGlideRef.current.target);
          cameraGlideRef.current.active = false;
        } else {
          const factor = 1 - Math.exp(-5.5 * dt);
          camera.position.lerp(cameraGlideRef.current.pos, factor);
          controls.target.lerp(cameraGlideRef.current.target, factor);
          if (
            camera.position.distanceToSquared(cameraGlideRef.current.pos) < 0.004 &&
            controls.target.distanceToSquared(cameraGlideRef.current.target) < 0.004
          ) {
            cameraGlideRef.current.active = false;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Project 3D anchor coordinates onto 2D hotspot overlay buttons (zero React state churn)
      const cw = mount.clientWidth;
      const ch = mount.clientHeight;
      (['studio', 'optimizer', 'monitor'] as LifecyclePillarId[]).forEach((pid) => {
        const btn = hotspotBtnRefs.current[pid];
        if (!btn) return;
        const [ax, ay, az] = PILLAR_PRESETS[pid].anchor;
        projVec.set(ax, ay, az);
        if (pid === 'monitor' && !isReduced) {
          projVec.y += Math.sin(elapsed * 1.1) * 0.05;
        }
        projVec.project(camera);
        const visible = projVec.z >= -1 && projVec.z <= 1;
        if (!visible || cw <= 0 || ch <= 0) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          return;
        }
        const sx = Math.max(44, Math.min(cw - 44, (projVec.x * 0.5 + 0.5) * cw));
        const sy = Math.max(32, Math.min(ch - 32, (-projVec.y * 0.5 + 0.5) * ch));
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });

      if (isSoftwareGl) {
        afterDraw(() => renderFrame(performance.now()));
      } else {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelGlide);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      envTarget.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tx) => tx.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const pillars = useMemo(
    () => [
      {
        id: 'studio' as LifecyclePillarId,
        code: '01',
        shortLabel: lang === 'ar' ? 'استوديو الأحمال' : 'Load Studio',
        title: t.overview.preSaleTitle,
        desc: t.overview.preSaleDesc,
        cta: t.nav.studio,
        accent: '#FF9A00',
        icon: Home,
        metrics: [
          {
            label: lang === 'ar' ? 'الألواح المطلوبة' : 'PV Array',
            value: `${sizing.recommendedPanels550W} × 550W (${(
              sizing.requiredPvW / 1000
            ).toFixed(2)} kWp)`,
          },
          {
            label: lang === 'ar' ? 'الطاقة اليومية' : 'Daily Load',
            value: `${(sizing.eTotalWh / 1000).toFixed(2)} kWh/day`,
          },
        ],
      },
      {
        id: 'optimizer' as LifecyclePillarId,
        code: '02',
        shortLabel: lang === 'ar' ? 'مطابقة MCKP' : 'MCKP Optimizer',
        title: t.overview.saleTitle,
        desc: t.overview.saleDesc,
        cta: t.nav.optimizer,
        accent: '#FF224C',
        icon: SlidersHorizontal,
        metrics: [
          {
            label: lang === 'ar' ? 'العاكس الهجين' : 'Hybrid Inverter',
            value: `${(sizing.recommendedInverterW / 1000).toFixed(1)} kW (Peak ${sizing.pPeakW}W)`,
          },
          {
            label: lang === 'ar' ? 'بنك البطاريات' : 'Battery Bank',
            value: `${sizing.requiredBatteryAh} Ah @ 48V`,
          },
        ],
      },
      {
        id: 'monitor' as LifecyclePillarId,
        code: '03',
        shortLabel: lang === 'ar' ? 'المراقبة والطقس' : 'Weather Care',
        title: t.overview.postSaleTitle,
        desc: t.overview.postSaleDesc,
        cta: t.nav.monitor,
        accent: '#D4F128',
        icon: CloudSun,
        metrics: [
          {
            label: lang === 'ar' ? 'إشعاع السطح (POA)' : 'Perez POA',
            value: `${sizing.perezPOA} W/m²`,
          },
          {
            label: lang === 'ar' ? 'حرارة الخلية' : 'Cell Temp',
            value: `${sizing.cellTempC}°C (-${sizing.thermalDeratingPct}%)`,
          },
        ],
      },
    ],
    [lang, sizing, t]
  );

  const selectedPillar =
    pillars.find((p) => p.id === activePillar) || pillars[0];
  const SelectedIcon = selectedPillar.icon;

  return (
    <div className="rounded-[2.25rem] border border-[#E6DEC8] dark:border-white/15 bg-[#FFFDF7] dark:bg-[#081326] shadow-[0_24px_60px_-28px_rgba(10,25,47,0.16)] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive 3D Solar Villa Stage (No backdrop-blur over WebGL canvas) */}
        <div
          ref={stageRef}
          className="lg:col-span-7 relative min-h-[360px] sm:min-h-[430px] lg:min-h-[470px] bg-[#FAF7F0] dark:bg-[#071426] border-b lg:border-b-0 lg:border-e border-[#E6DEC8] dark:border-white/10 overflow-hidden"
        >
          {webglReady ? (
            <div
              ref={mountRef}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
              aria-label={
                lang === 'ar'
                  ? 'نموذج ثلاثي الأبعاد تفاعلي لفيلا صن سيل الشمسية'
                  : 'Interactive 3D SunCell Solar Villa Showcase'
              }
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <div className="h-14 w-14 rounded-2xl bg-[#0A192F] text-[#D4F128] flex items-center justify-center">
                <Home className="h-7 w-7" />
              </div>
              <p className="text-sm font-bold text-[#0A192F] dark:text-white">
                {lang === 'ar'
                  ? 'معاينة منظومة فيلا صن سيل الثلاثية'
                  : 'SunCell Solar Villa Lifecycle Preview'}
              </p>
              <p className="text-xs text-[#0A192F]/70 dark:text-slate-300 max-w-sm">
                {lang === 'ar'
                  ? 'استخدم أزرار المراحل أدناه لاستعراض استوديو الأحمال وخوارزمية MCKP ومراقبة الطقس.'
                  : 'Use the pillar controls to explore Load Studio, MCKP Optimization, and Smart Weather Care.'}
              </p>
            </div>
          )}

          {/* Top Stage Controls (Solid/RGBA chips — zero backdrop-blur) */}
          <div className="pointer-events-none absolute top-4 inset-x-4 flex items-center justify-between gap-2 z-10">
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#0A192F]/90 text-[#FFFDF7] border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold shadow-md">
              <Move3d className="h-3.5 w-3.5 text-[#D4F128] shrink-0" />
              <span>
                {reducedMotion
                  ? lang === 'ar'
                    ? 'انقر على النقاط للاستكشاف'
                    : 'Click hotspots to inspect'
                  : lang === 'ar'
                    ? 'اسحب للتدوير · انقر على النقاط'
                    : 'Drag to orbit · Click hotspots'}
              </span>
            </div>

            <button
              type="button"
              onClick={resetCameraView}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF7]/95 dark:bg-[#0A192F]/90 text-[#0A192F] dark:text-[#FFFDF7] border border-[#E6DEC8] dark:border-white/15 px-3 py-1.5 text-[11px] font-bold shadow-sm hover:border-[#FF224C] transition-colors"
            >
              <RotateCcw className="h-3 w-3 text-[#FF224C]" />
              <span>{lang === 'ar' ? 'إعادة ضبط' : 'Reset View'}</span>
            </button>
          </div>

          {/* 3D-Projected Interactive Hotspot Badges */}
          {webglReady && (
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              {pillars.map((pillar) => {
                const isActive = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    ref={(el) => {
                      hotspotBtnRefs.current[pillar.id] = el;
                    }}
                    type="button"
                    onClick={() => focusPillar(pillar.id)}
                    aria-pressed={isActive}
                    className={`pointer-events-auto absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-lg border transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#0A192F] text-[#D4F128] border-[#FF224C] ring-2 ring-[#FF224C]/40'
                        : 'bg-[#FFFDF7]/95 dark:bg-[#0D2240]/95 text-[#0A192F] dark:text-white border-[#E6DEC8] dark:border-white/20 hover:border-[#FF224C]'
                    }`}
                    style={{ willChange: 'transform, opacity' }}
                  >
                    <span
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-mono-num font-bold"
                      style={{
                        backgroundColor: isActive ? '#FF224C' : '#0A192F',
                        color: '#FFFDF7',
                      }}
                    >
                      {pillar.code}
                    </span>
                    <span>{pillar.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom Stage Legend */}
          <div className="pointer-events-none absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-between gap-2 z-10">
            <div className="rounded-full bg-[#FFFDF7]/92 dark:bg-[#0A192F]/90 border border-[#E6DEC8] dark:border-white/15 px-3.5 py-1 text-[11px] font-mono-num font-semibold text-[#0A192F] dark:text-slate-200 shadow-sm">
              {lang === 'ar'
                ? `${sizing.recommendedPanels550W} لوح · ${(sizing.recommendedInverterW / 1000).toFixed(1)}kW · ${sizing.requiredBatteryAh}Ah`
                : `${sizing.recommendedPanels550W} PV · ${(sizing.recommendedInverterW / 1000).toFixed(1)}kW · ${sizing.requiredBatteryAh}Ah`}
            </div>
          </div>
        </div>

        {/* Right/End Inspector Panel: Pillar Tabs, Live Telemetry & Action CTA */}
        <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6 bg-[#FFFDF7] dark:bg-[#081326]">
          <div className="space-y-5">
            {/* 3 Interactive Pillar Selector Buttons */}
            <div
              className="grid grid-cols-3 gap-2"
              role="tablist"
              aria-label={t.overview.lifecycleTitle}
            >
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                const isActive = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => focusPillar(pillar.id)}
                    className={`rounded-2xl p-3 text-start border transition-all flex flex-col gap-1.5 ${
                      isActive
                        ? 'bg-[#0A192F] text-white border-[#FF224C] shadow-md'
                        : 'bg-[#FAF7F0] dark:bg-white/5 text-[#0A192F] dark:text-slate-200 border-[#E6DEC8] dark:border-white/10 hover:border-[#FF224C]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-mono-num font-bold ${
                          isActive
                            ? 'text-[#D4F128]'
                            : 'text-[#0A192F]/60 dark:text-slate-400'
                        }`}
                      >
                        {pillar.code}
                      </span>
                      <Icon
                        className={`h-4 w-4 ${
                          isActive
                            ? 'text-[#FF224C]'
                            : 'text-[#0A192F]/70 dark:text-slate-300'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-bold leading-snug">
                      {pillar.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Pillar Detailed Card */}
            <div className="rounded-3xl bg-[#FAF7F0] dark:bg-white/[0.04] border border-[#E6DEC8] dark:border-white/10 p-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="h-11 w-11 rounded-2xl bg-[#0A192F] text-[#D4F128] flex items-center justify-center shrink-0 border border-[#FF224C]/40">
                  <SelectedIcon className="h-5 w-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[11px] font-mono-num font-bold uppercase tracking-wider text-[#FF224C]">
                    {lang === 'ar'
                      ? `المرحلة ${selectedPillar.code} · تفاعل ثلاثي الأبعاد`
                      : `Phase ${selectedPillar.code} · 3D Villa Zone`}
                  </span>
                  <h3 className="text-lg font-bold text-[#0A192F] dark:text-white leading-snug">
                    {selectedPillar.title}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-[#0A192F]/78 dark:text-slate-300 leading-relaxed">
                {selectedPillar.desc}
              </p>

              {/* Live Synchronized System Telemetry */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {selectedPillar.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl bg-[#FFFDF7] dark:bg-[#0A192F] border border-[#E6DEC8] dark:border-white/10 px-3.5 py-2.5"
                  >
                    <p className="text-[11px] text-[#0A192F]/65 dark:text-slate-400">
                      {metric.label}
                    </p>
                    <p className="text-xs sm:text-sm font-bold font-mono-num text-[#0A192F] dark:text-[#D4F128] mt-0.5">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Navigation CTA to Selected Lifecycle Module */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate(selectedPillar.id)}
              className="w-full sm:w-auto rounded-full bg-[var(--accent-watermelon)] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF224C]/25 hover:bg-[#e11b47] transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>{selectedPillar.cta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>

            <span className="text-[11px] font-medium text-[#0A192F]/60 dark:text-slate-400">
              {lang === 'ar'
                ? 'انقر على الألواح أو البطاريات أو السماء في المجسم'
                : 'Click PV roof, battery alcove, or sky arc in 3D'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
