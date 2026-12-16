import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RotateCcw, Sparkles, PartyPopper } from 'lucide-react';
import { BEAR_COLORS, GIFT_BOXES } from '../data/catalog.js';
import {
  createPlushBumpTexture,
  createBurlapTexture,
  createWoolBumpTexture,
  createPineWoodTexture,
} from '../utils/proceduralTextures.js';

export default function SantaScene3D({
  ownerName = 'ti',
  bearColorId = 'miel',
  bearAccessory = 'bufanda',
  gifts = [],
  dropTrigger = 0,
  lastDroppedBoxId = 'carmesi',
  isUnlockedSeason = false,
  onSackClick,
  captureRef,
  interactiveHint = 'Arrastra para girar · Toca al oso o el saco',
}) {
  const containerRef = useRef(null);
  const isFirstBearUpdate = useRef(true);

  const sceneStateRef = useRef({
    bearBodyMat: null,
    bearMuzzleMat: null,
    accessoryGroups: {},
    peekingGroup: null,
    sackGroup: null,
    santaGroup: null,
    santaRightArm: null,
    santaHeadGroup: null,
    bearGroup: null,
    bearHeadGroup: null,
    bearRightArm: null,
    bearLeftArm: null,
    droppingBox: null,
    dropCubeMat: null,
    dropRibbonMat: null,
    dropProgress: -1,
    sackSquash: 0,
    celebrationTimer: 0,
    bearWaveTimer: 0,
    bearSpinTimer: 0,
    sparkleProgress: -1,
    targetRotationY: 0,
    currentRotationY: 0,
    targetRotationX: 0.08,
    currentRotationX: 0.08,
    isUnlockedSeason,
    hasPlayedUnlockCelebration: false,
    onSackClickRef: onSackClick,
  });

  useEffect(() => {
    sceneStateRef.current.onSackClickRef = onSackClick;
  }, [onSackClick]);

  // Inicialización única del motor Three.js
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 460;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.35, 7.6);
    camera.lookAt(0, 1.15, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const plushBump = createPlushBumpTexture();
    const burlapTex = createBurlapTexture();
    const woolBump = createWoolBumpTexture();
    const woodTex = createPineWoodTexture();

    const hemiLight = new THREE.HemisphereLight('#FFFDF9', '#D6CBB8', 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF6E8', 1.75);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#DCE8E2', 0.65);
    rimLight.position.set(-4.5, 4.0, -4.0);
    scene.add(rimLight);

    const dioramaRoot = new THREE.Group();
    scene.add(dioramaRoot);

    // ================= 1. PEANA DE MADERA Y NIEVE =================
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.78,
      metalness: 0.05,
    });
    const baseWood = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.55, 0.28, 48), woodMat);
    baseWood.position.y = -0.14;
    baseWood.receiveShadow = true;
    dioramaRoot.add(baseWood);

    const snowMat = new THREE.MeshStandardMaterial({
      color: '#FFFDF9',
      roughness: 0.88,
      metalness: 0.02,
    });
    const snowCap = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.42, 0.14, 48), snowMat);
    snowCap.position.y = 0.05;
    snowCap.receiveShadow = true;
    dioramaRoot.add(snowCap);

    // Pino nevado en miniatura
    const pineGroup = new THREE.Group();
    pineGroup.position.set(-1.55, 0.1, -0.85);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.45, 16),
      new THREE.MeshStandardMaterial({ color: '#5C3D24', roughness: 0.9 })
    );
    trunk.position.y = 0.22;
    trunk.castShadow = true;
    pineGroup.add(trunk);

    const pineMat = new THREE.MeshStandardMaterial({
      color: '#2D5A44',
      roughness: 0.85,
    });
    [
      { r: 0.62, h: 0.85, y: 0.75 },
      { r: 0.48, h: 0.75, y: 1.25 },
      { r: 0.32, h: 0.65, y: 1.7 },
    ].forEach((tier) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 24), pineMat);
      cone.position.y = tier.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      pineGroup.add(cone);
    });
    dioramaRoot.add(pineGroup);

    // Farolillo cálido
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(1.65, 0.12, -0.65);
    const lanternPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.07, 1.35, 12),
      new THREE.MeshStandardMaterial({ color: '#2B2623', roughness: 0.5, metalness: 0.4 })
    );
    lanternPost.position.y = 0.67;
    lanternPost.castShadow = true;
    lanternGroup.add(lanternPost);

    const lanternBulbMat = new THREE.MeshStandardMaterial({
      color: '#FFE6A3',
      emissive: '#E5A93B',
      emissiveIntensity: 1.1,
      roughness: 0.3,
    });
    const lanternBulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.13, 0.28, 8),
      lanternBulbMat
    );
    lanternBulb.position.y = 1.42;
    lanternGroup.add(lanternBulb);

    const lanternRoof = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: '#2B2623', roughness: 0.5 })
    );
    lanternRoof.position.y = 1.64;
    lanternGroup.add(lanternRoof);

    const lanternGlow = new THREE.PointLight('#FFBE55', 1.2, 4.2);
    lanternGlow.position.set(1.65, 1.45, -0.55);
    dioramaRoot.add(lanternGlow);
    dioramaRoot.add(lanternGroup);

    // ================= 2. SANTA CLAUS 3D (Izquierda) =================
    const santaGroup = new THREE.Group();
    santaGroup.position.set(-0.92, 0.12, 0.15);
    santaGroup.rotation.y = 0.22;
    sceneStateRef.current.santaGroup = santaGroup;

    const redCoatMat = new THREE.MeshStandardMaterial({
      color: '#C83E34',
      bumpMap: woolBump,
      bumpScale: 0.015,
      roughness: 0.82,
    });
    const whiteTrimMat = new THREE.MeshStandardMaterial({
      color: '#FFFDF9',
      bumpMap: plushBump,
      bumpScale: 0.02,
      roughness: 0.9,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: '#F2C4A2',
      roughness: 0.65,
    });
    const bootMat = new THREE.MeshStandardMaterial({
      color: '#231F1D',
      roughness: 0.45,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#C49A45',
      roughness: 0.32,
      metalness: 0.65,
    });

    [-0.22, 0.22].forEach((xPos) => {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.36, 20), bootMat);
      boot.position.set(xPos, 0.18, 0.04);
      boot.castShadow = true;
      santaGroup.add(boot);
    });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.15, 32), redCoatMat);
    torso.position.y = 0.88;
    torso.castShadow = true;
    torso.receiveShadow = true;
    santaGroup.add(torso);

    const bottomTrim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 16, 32), whiteTrimMat);
    bottomTrim.rotation.x = Math.PI / 2;
    bottomTrim.position.y = 0.34;
    bottomTrim.castShadow = true;
    santaGroup.add(bottomTrim);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.51, 0.14, 32), bootMat);
    belt.position.y = 0.82;
    santaGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.19, 0.08), goldMat);
    buckle.position.set(0, 0.82, 0.48);
    santaGroup.add(buckle);

    const santaHeadGroup = new THREE.Group();
    santaHeadGroup.position.set(0, 1.66, 0);
    sceneStateRef.current.santaHeadGroup = santaHeadGroup;

    const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 32), skinMat);
    santaHead.castShadow = true;
    santaHeadGroup.add(santaHead);

    const eyeMat = new THREE.MeshStandardMaterial({ color: '#1F1A17', roughness: 0.2 });
    const santaEyes = [];
    [-0.11, 0.11].forEach((xPos) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), eyeMat);
      eye.position.set(xPos, 0.05, 0.31);
      santaHeadGroup.add(eye);
      santaEyes.push(eye);
    });

    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#DF8B7B', roughness: 0.55 })
    );
    nose.position.set(0, -0.02, 0.34);
    santaHeadGroup.add(nose);

    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 28), whiteTrimMat);
    beard.scale.set(1.04, 1.18, 0.78);
    beard.position.set(0, -0.21, 0.16);
    beard.castShadow = true;
    santaHeadGroup.add(beard);

    [-0.1, 0.1].forEach((xPos, idx) => {
      const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.11, 8, 16), whiteTrimMat);
      stache.rotation.z = idx === 0 ? 1.25 : -1.25;
      stache.position.set(xPos, -0.08, 0.33);
      santaHeadGroup.add(stache);
    });

    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 16, 32), whiteTrimMat);
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.position.set(0, 0.22, 0);
    hatBrim.castShadow = true;
    santaHeadGroup.add(hatBrim);

    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 28), redCoatMat);
    hatCone.position.set(-0.08, 0.52, -0.05);
    hatCone.rotation.z = 0.28;
    hatCone.castShadow = true;
    santaHeadGroup.add(hatCone);

    const pompom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), whiteTrimMat);
    pompom.position.set(-0.26, 0.8, -0.08);
    santaHeadGroup.add(pompom);

    santaGroup.add(santaHeadGroup);

    // Brazo derecho articulado desde el hombro para celebrar
    const santaRightArmPivot = new THREE.Group();
    santaRightArmPivot.position.set(0.42, 1.32, 0.12);
    santaRightArmPivot.rotation.z = -0.82;
    sceneStateRef.current.santaRightArm = santaRightArmPivot;

    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.45, 10, 16), redCoatMat);
    rightArm.position.set(0, -0.22, 0);
    rightArm.castShadow = true;
    santaRightArmPivot.add(rightArm);

    const mittenMat = new THREE.MeshStandardMaterial({ color: '#2D5A44', roughness: 0.85 });
    const rightMitten = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), mittenMat);
    rightMitten.position.set(0, -0.46, 0.04);
    santaRightArmPivot.add(rightMitten);
    santaGroup.add(santaRightArmPivot);

    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 10, 16), redCoatMat);
    leftArm.position.set(-0.5, 1.08, 0.05);
    leftArm.rotation.z = 0.42;
    leftArm.castShadow = true;
    santaGroup.add(leftArm);

    dioramaRoot.add(santaGroup);

    // ================= 3. SACO MÁGICO 3D (Centro) =================
    const sackGroup = new THREE.Group();
    sackGroup.position.set(0.06, 0.12, 0.25);
    sceneStateRef.current.sackGroup = sackGroup;

    const sackMat = new THREE.MeshStandardMaterial({
      map: burlapTex,
      bumpMap: burlapTex,
      bumpScale: 0.025,
      roughness: 0.92,
    });

    const sackBody = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 32), sackMat);
    sackBody.scale.set(1.04, 1.18, 0.96);
    sackBody.position.y = 0.62;
    sackBody.castShadow = true;
    sackBody.receiveShadow = true;
    sackBody.userData = { interactive: 'sack' };
    sackGroup.add(sackBody);

    const sackCollar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.1, 16, 32), sackMat);
    sackCollar.rotation.x = Math.PI / 2;
    sackCollar.position.y = 1.24;
    sackCollar.castShadow = true;
    sackCollar.userData = { interactive: 'sack' };
    sackGroup.add(sackCollar);

    const sackRope = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 12, 32), goldMat);
    sackRope.rotation.x = Math.PI / 2;
    sackRope.position.y = 1.15;
    sackGroup.add(sackRope);

    const sackOpening = new THREE.Mesh(
      new THREE.CircleGeometry(0.38, 28),
      new THREE.MeshBasicMaterial({ color: '#2B1D0E' })
    );
    sackOpening.rotation.x = -Math.PI / 2;
    sackOpening.position.y = 1.23;
    sackGroup.add(sackOpening);

    const peekingGroup = new THREE.Group();
    peekingGroup.position.y = 1.26;
    sackGroup.add(peekingGroup);
    sceneStateRef.current.peekingGroup = peekingGroup;

    // Caja animada que cae al enviar un regalo
    const droppingBox = new THREE.Group();
    const dropCubeMat = new THREE.MeshStandardMaterial({ color: '#C83E34', roughness: 0.45 });
    const dropRibbonMat = new THREE.MeshStandardMaterial({ color: '#E7C88B', roughness: 0.35 });
    sceneStateRef.current.dropCubeMat = dropCubeMat;
    sceneStateRef.current.dropRibbonMat = dropRibbonMat;

    const dropCube = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.34), dropCubeMat);
    const dropRibbonA = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.33, 0.07), dropRibbonMat);
    const dropRibbonB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.33, 0.36), dropRibbonMat);
    droppingBox.add(dropCube, dropRibbonA, dropRibbonB);
    droppingBox.visible = false;
    sackGroup.add(droppingBox);
    sceneStateRef.current.droppingBox = droppingBox;

    // Sistema de chispas doradas
    const sparkleCount = 18;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    const sparkleVelocities = Array.from({ length: sparkleCount }, () => ({
      vx: (Math.random() - 0.5) * 1.15,
      vy: 0.75 + Math.random() * 0.75,
      vz: (Math.random() - 0.5) * 1.15,
    }));
    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
    const sparkleMat = new THREE.PointsMaterial({
      color: '#E7C88B',
      size: 0.08,
      transparent: true,
      opacity: 0,
    });
    const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
    sparklePoints.position.set(0, 1.28, 0);
    sparklePoints.visible = false;
    sackGroup.add(sparklePoints);

    dioramaRoot.add(sackGroup);

    // ================= 4. OSO DE PELUCHE 3D PERSONALIZABLE (Derecha) =================
    const bearGroup = new THREE.Group();
    bearGroup.position.set(1.08, 0.12, 0.25);
    bearGroup.rotation.y = -0.26;
    sceneStateRef.current.bearGroup = bearGroup;

    const initialBear = BEAR_COLORS.find((b) => b.id === bearColorId) || BEAR_COLORS[0];
    const bearBodyMat = new THREE.MeshStandardMaterial({
      color: initialBear.body,
      bumpMap: plushBump,
      bumpScale: 0.03,
      roughness: 0.92,
    });
    const bearMuzzleMat = new THREE.MeshStandardMaterial({
      color: initialBear.muzzle,
      bumpMap: plushBump,
      bumpScale: 0.02,
      roughness: 0.88,
    });
    sceneStateRef.current.bearBodyMat = bearBodyMat;
    sceneStateRef.current.bearMuzzleMat = bearMuzzleMat;

    const bearTorso = new THREE.Mesh(new THREE.SphereGeometry(0.44, 28, 28), bearBodyMat);
    bearTorso.scale.set(1, 1.15, 0.94);
    bearTorso.position.y = 0.52;
    bearTorso.castShadow = true;
    bearTorso.receiveShadow = true;
    bearTorso.userData = { interactive: 'bear' };
    bearGroup.add(bearTorso);

    const bearBelly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), bearMuzzleMat);
    bearBelly.scale.set(0.95, 1.1, 0.45);
    bearBelly.position.set(0, 0.52, 0.34);
    bearBelly.userData = { interactive: 'bear' };
    bearGroup.add(bearBelly);

    [-0.26, 0.26].forEach((xPos) => {
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), bearBodyMat);
      leg.scale.set(0.95, 0.85, 1.35);
      leg.position.set(xPos, 0.16, 0.28);
      leg.castShadow = true;
      leg.userData = { interactive: 'bear' };
      bearGroup.add(leg);

      const pawPad = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), bearMuzzleMat);
      pawPad.scale.set(0.9, 0.85, 0.35);
      pawPad.position.set(xPos, 0.16, 0.49);
      bearGroup.add(pawPad);
    });

    const bearLeftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 10, 16), bearBodyMat);
    bearLeftArm.position.set(-0.46, 0.64, 0.12);
    bearLeftArm.rotation.z = 0.52;
    bearLeftArm.rotation.x = -0.35;
    bearLeftArm.castShadow = true;
    bearGroup.add(bearLeftArm);
    sceneStateRef.current.bearLeftArm = bearLeftArm;

    const bearRightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 10, 16), bearBodyMat);
    bearRightArm.position.set(0.46, 0.64, 0.12);
    bearRightArm.rotation.z = -0.52;
    bearRightArm.rotation.x = -0.35;
    bearRightArm.castShadow = true;
    bearGroup.add(bearRightArm);
    sceneStateRef.current.bearRightArm = bearRightArm;

    const bearHeadGroup = new THREE.Group();
    bearHeadGroup.position.set(0, 1.24, 0.04);
    sceneStateRef.current.bearHeadGroup = bearHeadGroup;

    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 32), bearBodyMat);
    bearHead.castShadow = true;
    bearHead.userData = { interactive: 'bear' };
    bearHeadGroup.add(bearHead);

    [-0.29, 0.29].forEach((xPos) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), bearBodyMat);
      ear.position.set(xPos, 0.31, -0.02);
      ear.castShadow = true;
      ear.userData = { interactive: 'bear' };
      bearHeadGroup.add(ear);

      const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), bearMuzzleMat);
      innerEar.scale.set(1, 1, 0.45);
      innerEar.position.set(xPos, 0.31, 0.09);
      bearHeadGroup.add(innerEar);
    });

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), bearMuzzleMat);
    snout.scale.set(1.15, 0.88, 0.85);
    snout.position.set(0, -0.06, 0.32);
    bearHeadGroup.add(snout);

    const bearNose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), eyeMat);
    bearNose.scale.set(1.2, 0.85, 0.8);
    bearNose.position.set(0, 0.01, 0.45);
    bearHeadGroup.add(bearNose);

    const bearEyes = [];
    [-0.13, 0.13].forEach((xPos) => {
      const bEye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 16), eyeMat);
      bEye.position.set(xPos, 0.07, 0.34);
      bearHeadGroup.add(bEye);
      bearEyes.push(bEye);
    });

    // Accesorios 3D
    const scarfGroup = new THREE.Group();
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 16, 28), redCoatMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.set(0, 0.91, 0.03);
    scarfRing.castShadow = true;
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.06), redCoatMat);
    scarfTail.position.set(0.18, 0.72, 0.32);
    scarfTail.rotation.z = -0.14;
    scarfTail.castShadow = true;
    scarfGroup.add(scarfRing, scarfTail);
    bearGroup.add(scarfGroup);

    const bearHatGroup = new THREE.Group();
    const bHatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 12, 24), whiteTrimMat);
    bHatBrim.rotation.x = Math.PI / 2;
    bHatBrim.position.set(0, 0.31, 0.02);
    const bHatCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 20), redCoatMat);
    bHatCone.position.set(0.05, 0.52, 0);
    bHatCone.rotation.z = -0.22;
    const bHatPom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), whiteTrimMat);
    bHatPom.position.set(0.15, 0.72, -0.02);
    bearHatGroup.add(bHatBrim, bHatCone, bHatPom);
    bearHeadGroup.add(bearHatGroup);

    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.89, 0.35);
    const bowLeft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 12), goldMat);
    bowLeft.rotation.z = -Math.PI / 2;
    bowLeft.position.x = -0.08;
    const bowRight = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 12), goldMat);
    bowRight.rotation.z = Math.PI / 2;
    bowRight.position.x = 0.08;
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), goldMat);
    bowGroup.add(bowLeft, bowRight, bowKnot);
    bearGroup.add(bowGroup);

    const heartGroup = new THREE.Group();
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.05);
    heartShape.bezierCurveTo(0, 0.09, -0.06, 0.13, -0.11, 0.13);
    heartShape.bezierCurveTo(-0.18, 0.13, -0.18, 0.04, -0.18, 0.04);
    heartShape.bezierCurveTo(-0.18, -0.03, -0.1, -0.1, 0, -0.16);
    heartShape.bezierCurveTo(0.1, -0.1, 0.18, -0.03, 0.18, 0.04);
    heartShape.bezierCurveTo(0.18, 0.04, 0.18, 0.13, 0.11, 0.13);
    heartShape.bezierCurveTo(0.06, 0.13, 0, 0.09, 0, 0.05);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    const heartMesh = new THREE.Mesh(heartGeo, redCoatMat);
    heartMesh.position.set(0, 0.54, 0.45);
    heartGroup.add(heartMesh);
    bearGroup.add(heartGroup);

    sceneStateRef.current.accessoryGroups = {
      bufanda: scarfGroup,
      gorro: bearHatGroup,
      mono: bowGroup,
      corazon: heartGroup,
    };

    bearGroup.add(bearHeadGroup);
    dioramaRoot.add(bearGroup);

    // ================= 5. COPOS DE NIEVE =================
    const snowCount = 55;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowPhases = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 4.8;
      snowPositions[i * 3 + 1] = 0.2 + Math.random() * 3.4;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.8;
      snowPhases[i] = Math.random() * Math.PI * 2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowParticles = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        color: '#FFFDF9',
        size: 0.065,
        transparent: true,
        opacity: 0.85,
      })
    );
    dioramaRoot.add(snowParticles);

    // ================= INTERACCIÓN =================
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let previousPointer = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const updateNdc = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const getIntersectedTarget = () => {
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(dioramaRoot.children, true);
      for (const hit of hits) {
        if (hit.object?.userData?.interactive) {
          return hit.object.userData.interactive;
        }
      }
      return null;
    };

    const handlePointerDown = (e) => {
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      previousPointer = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e) => {
      updateNdc(e.clientX, e.clientY);

      if (isDragging) {
        const deltaX = e.clientX - previousPointer.x;
        const deltaY = e.clientY - previousPointer.y;
        sceneStateRef.current.targetRotationY += deltaX * 0.0085;
        sceneStateRef.current.targetRotationX = THREE.MathUtils.clamp(
          sceneStateRef.current.targetRotationX + deltaY * 0.004,
          -0.08,
          0.35
        );
        previousPointer = { x: e.clientX, y: e.clientY };
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      const target = getIntersectedTarget();
      renderer.domElement.style.cursor = target ? 'pointer' : 'grab';
    };

    const handlePointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';

      const movedDist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (movedDist < 6) {
        updateNdc(e.clientX, e.clientY);
        const target = getIntersectedTarget();
        if (target === 'bear') {
          sceneStateRef.current.bearWaveTimer = 1.0;
        } else if (target === 'sack') {
          sceneStateRef.current.sackSquash = 1.0;
          if (sceneStateRef.current.onSackClickRef) {
            sceneStateRef.current.onSackClickRef();
          }
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'pan-y';
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const newW = container.clientWidth || 460;
      const newH = container.clientHeight || 420;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    });
    resizeObserver.observe(container);

    // ================= BUCLE DE ANIMACIÓN =================
    let frameId;
    const clock = new THREE.Clock();

    let santaBlinkTimer = 0;
    let santaNextBlink = 3.2;
    let bearBlinkTimer = 0;
    let bearNextBlink = 4.7;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const state = sceneStateRef.current;

      state.currentRotationY += (state.targetRotationY - state.currentRotationY) * 0.1;
      state.currentRotationX += (state.targetRotationX - state.currentRotationX) * 0.1;
      dioramaRoot.rotation.y = state.currentRotationY;
      dioramaRoot.rotation.x = state.currentRotationX;

      if (!prefersReducedMotion) {
        const candlePulse =
          Math.sin(elapsed * 2.4) * 0.1 + Math.sin(elapsed * 5.3) * 0.04;
        lanternGlow.intensity = 1.2 + candlePulse;
        lanternBulbMat.emissiveIntensity = 1.1 + candlePulse * 0.8;

        // Parpadeo de Santa
        if (santaBlinkTimer > 0) {
          santaBlinkTimer = Math.max(0, santaBlinkTimer - delta);
          const phase = Math.sin((santaBlinkTimer / 0.14) * Math.PI);
          const scaleY = Math.max(0.12, 1 - phase * 0.88);
          santaEyes.forEach((eye) => {
            eye.scale.y = scaleY;
          });
        } else {
          santaEyes.forEach((eye) => {
            eye.scale.y = 1;
          });
          santaNextBlink -= delta;
          if (santaNextBlink <= 0) {
            santaBlinkTimer = 0.14;
            santaNextBlink = 4.0 + Math.random() * 2.2;
          }
        }

        // Parpadeo del oso
        if (bearBlinkTimer > 0) {
          bearBlinkTimer = Math.max(0, bearBlinkTimer - delta);
          const phase = Math.sin((bearBlinkTimer / 0.14) * Math.PI);
          const scaleY = Math.max(0.12, 1 - phase * 0.88);
          bearEyes.forEach((eye) => {
            eye.scale.y = scaleY;
          });
        } else {
          bearEyes.forEach((eye) => {
            eye.scale.y = 1;
          });
          bearNextBlink -= delta;
          if (bearNextBlink <= 0) {
            bearBlinkTimer = 0.14;
            bearNextBlink = 3.8 + Math.random() * 2.5;
          }
        }

        if (state.bearWaveTimer <= 0 && state.celebrationTimer <= 0) {
          bearHeadGroup.rotation.z = Math.sin(elapsed * 1.7) * 0.045;
        }

        // Copos de nieve
        const posAttr = snowGeo.attributes.position;
        for (let i = 0; i < snowCount; i++) {
          let x = posAttr.getX(i) + Math.sin(elapsed * 0.9 + snowPhases[i]) * delta * 0.14;
          let y = posAttr.getY(i) - delta * 0.34;
          if (y < 0.15) {
            y = 3.5;
            x = (Math.random() - 0.5) * 4.8;
          }
          posAttr.setX(i, x);
          posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
      }

      // ===== CELEBRACIÓN CONJUNTA DE SANTA Y EL OSO AL RECIBIR REGALO O EN APERTURA =====
      if (state.celebrationTimer > 0) {
        state.celebrationTimer = Math.max(0, state.celebrationTimer - delta * 0.72);
        const t = 1 - state.celebrationTimer; // 0 -> 1

        // Santa: pequeño brinco de alegría, brazo en alto y asentimiento hacia el saco
        const santaHop = Math.abs(Math.sin(t * Math.PI * 2)) * 0.11;
        santaGroup.position.y = 0.12 + santaHop;
        santaHeadGroup.rotation.x = Math.sin(t * Math.PI * 2) * 0.16;
        santaHeadGroup.rotation.y = Math.sin(t * Math.PI) * 0.22;
        santaRightArmPivot.rotation.z = -0.82 - Math.sin(t * Math.PI) * 1.35;

        // Oso: brinco alegre, balanceo de cabeza y saludo con ambos brazos
        const bearHop = Math.abs(Math.sin(t * Math.PI * 2.5)) * 0.13;
        bearGroup.position.y = 0.12 + bearHop;
        bearHeadGroup.rotation.z = Math.sin(t * Math.PI * 3) * 0.22;
        bearRightArm.rotation.z = -0.52 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.95;
        bearLeftArm.rotation.z = 0.52 + Math.abs(Math.sin(t * Math.PI * 2)) * 0.65;
      } else {
        santaGroup.position.y = prefersReducedMotion
          ? 0.12
          : 0.12 + Math.sin(elapsed * 2.1) * 0.015;
        santaHeadGroup.rotation.x += (0 - santaHeadGroup.rotation.x) * 0.15;
        santaHeadGroup.rotation.y += (0 - santaHeadGroup.rotation.y) * 0.15;
        santaRightArmPivot.rotation.z += (-0.82 - santaRightArmPivot.rotation.z) * 0.15;

        bearGroup.position.y += (0.12 - bearGroup.position.y) * 0.2;
        bearLeftArm.rotation.z += (0.52 - bearLeftArm.rotation.z) * 0.15;

        if (state.bearWaveTimer > 0) {
          state.bearWaveTimer = Math.max(0, state.bearWaveTimer - delta * 1.4);
          const wave = Math.sin((1 - state.bearWaveTimer) * Math.PI * 3);
          bearHeadGroup.rotation.z = wave * 0.22;
          bearRightArm.rotation.z = -0.52 - Math.abs(wave) * 0.85;
        } else {
          bearRightArm.rotation.z += (-0.52 - bearRightArm.rotation.z) * 0.15;
        }
      }

      // Giro de muestra al personalizar color o accesorio del oso
      if (state.bearSpinTimer > 0) {
        state.bearSpinTimer = Math.max(0, state.bearSpinTimer - delta * 1.6);
        const swing = Math.sin((1 - state.bearSpinTimer) * Math.PI * 2) * 0.26;
        bearGroup.rotation.y = -0.26 + swing;
      } else {
        bearGroup.rotation.y += (-0.26 - bearGroup.rotation.y) * 0.15;
      }

      // Caja cayendo dentro del saco
      if (state.dropProgress >= 0 && state.dropProgress < 1) {
        state.dropProgress = Math.min(1, state.dropProgress + delta * 1.85);
        const t = state.dropProgress;
        droppingBox.visible = true;
        droppingBox.position.set(0, 2.75 - t * 1.6, 0.15 * (1 - t));
        droppingBox.rotation.y = t * Math.PI * 1.5;
        droppingBox.scale.setScalar(1 - t * 0.35);

        if (t >= 1) {
          droppingBox.visible = false;
          state.dropProgress = -1;
          state.sackSquash = 1.0;
          state.celebrationTimer = 1.0;
          state.sparkleProgress = 0;
        }
      }

      // Chispas doradas al guardar regalo o celebrar apertura
      if (state.sparkleProgress >= 0 && state.sparkleProgress < 1) {
        state.sparkleProgress = Math.min(1, state.sparkleProgress + delta / 0.7);
        const t = state.sparkleProgress;
        sparklePoints.visible = true;
        sparkleMat.opacity = 1 - t;

        const sAttr = sparkleGeo.attributes.position;
        for (let i = 0; i < sparkleCount; i++) {
          const vel = sparkleVelocities[i];
          sAttr.setXYZ(i, vel.vx * t, vel.vy * t - 0.22 * t * t, vel.vz * t);
        }
        sAttr.needsUpdate = true;

        if (t >= 1) {
          sparklePoints.visible = false;
          state.sparkleProgress = -1;
        }
      }

      // Rebote elástico del saco al recibir un regalo
      if (state.sackSquash > 0) {
        state.sackSquash = Math.max(0, state.sackSquash - delta * 2.6);
        const pulse = Math.sin(state.sackSquash * Math.PI) * 0.14;
        sackGroup.scale.set(1 + pulse, 1 - pulse * 0.7, 1 + pulse);
      } else {
        sackGroup.scale.set(1, 1, 1);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Celebración inicial cuando el saco ya está abierto por fecha (25 de diciembre)
    if (
      sceneStateRef.current.isUnlockedSeason &&
      !sceneStateRef.current.hasPlayedUnlockCelebration
    ) {
      sceneStateRef.current.hasPlayedUnlockCelebration = true;
      sceneStateRef.current.celebrationTimer = 1.0;
      sceneStateRef.current.sackSquash = 1.0;
      sceneStateRef.current.sparkleProgress = 0;
    }

    if (captureRef) {
      captureRef.current = () => {
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      };
    }

    return () => {
      if (captureRef) {
        captureRef.current = null;
      }
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      plushBump.dispose();
      burlapTex.dispose();
      woolBump.dispose();
      woodTex.dispose();
      sparkleGeo.dispose();
      sparkleMat.dispose();
      snowGeo.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [captureRef]);

  useEffect(() => {
    const state = sceneStateRef.current;
    const selected = BEAR_COLORS.find((b) => b.id === bearColorId) || BEAR_COLORS[0];
    if (state.bearBodyMat) state.bearBodyMat.color.set(selected.body);
    if (state.bearMuzzleMat) state.bearMuzzleMat.color.set(selected.muzzle);

    Object.entries(state.accessoryGroups).forEach(([key, group]) => {
      if (group) group.visible = key === bearAccessory;
    });

    if (isFirstBearUpdate.current) {
      isFirstBearUpdate.current = false;
    } else {
      state.bearSpinTimer = 1.0;
    }
  }, [bearColorId, bearAccessory]);

  useEffect(() => {
    const group = sceneStateRef.current.peekingGroup;
    if (!group) return;

    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    const recent = gifts.slice(-4);
    const slots = [
      { x: -0.16, y: 0.04, z: 0.05, rotZ: 0.22, rotY: 0.3 },
      { x: 0.15, y: 0.06, z: -0.04, rotZ: -0.18, rotY: -0.4 },
      { x: -0.02, y: 0.11, z: -0.08, rotZ: 0.06, rotY: 0.15 },
      { x: 0.12, y: 0.02, z: 0.14, rotZ: -0.25, rotY: 0.5 },
    ];

    recent.forEach((gift, index) => {
      const boxTheme = GIFT_BOXES.find((b) => b.id === gift.boxId) || GIFT_BOXES[0];
      const slot = slots[index % slots.length];
      const miniBox = new THREE.Group();

      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.2, 0.22),
        new THREE.MeshStandardMaterial({ color: boxTheme.box, roughness: 0.5 })
      );
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: boxTheme.ribbon,
        roughness: 0.4,
      });
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.21, 0.045), ribbonMat);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.21, 0.23), ribbonMat);

      miniBox.add(cube, r1, r2);
      miniBox.position.set(slot.x, slot.y, slot.z);
      miniBox.rotation.set(0.1, slot.rotY, slot.rotZ);
      miniBox.castShadow = true;
      group.add(miniBox);
    });
  }, [gifts]);

  // Al recibir regalo nuevo: colorea la caja que cae y lanza caída + celebración
  useEffect(() => {
    if (dropTrigger > 0) {
      const state = sceneStateRef.current;
      const boxTheme = GIFT_BOXES.find((b) => b.id === lastDroppedBoxId) || GIFT_BOXES[0];
      if (state.dropCubeMat) state.dropCubeMat.color.set(boxTheme.box);
      if (state.dropRibbonMat) state.dropRibbonMat.color.set(boxTheme.ribbon);
      state.dropProgress = 0;
    }
  }, [dropTrigger, lastDroppedBoxId]);

  // Si el estado de apertura del 25 de diciembre cambia con la escena montada
  useEffect(() => {
    const state = sceneStateRef.current;
    state.isUnlockedSeason = isUnlockedSeason;
    if (isUnlockedSeason && !state.hasPlayedUnlockCelebration) {
      state.hasPlayedUnlockCelebration = true;
      state.celebrationTimer = 1.0;
      state.sackSquash = 1.0;
      state.sparkleProgress = 0;
    }
  }, [isUnlockedSeason]);

  const handleResetView = () => {
    sceneStateRef.current.targetRotationY = 0;
    sceneStateRef.current.targetRotationX = 0.08;
  };

  const handleWaveBear = () => {
    sceneStateRef.current.bearWaveTimer = 1.0;
  };

  const handleCelebrate = () => {
    sceneStateRef.current.celebrationTimer = 1.0;
    sceneStateRef.current.sackSquash = 1.0;
    sceneStateRef.current.sparkleProgress = 0;
  };

  const bearLabel = (BEAR_COLORS.find((b) => b.id === bearColorId) || BEAR_COLORS[0]).name;

  return (
    <div className="relative w-full rounded-2xl bg-[#F2ECE1] border border-[#1F1A17]/10 overflow-hidden">
      <div
        ref={containerRef}
        role="img"
        aria-label={`Escena 3D interactiva: Santa Claus junto a un saco con ${gifts.length} regalos para ${ownerName} y un oso de peluche ${bearLabel.toLowerCase()} sobre nieve.`}
        className="w-full h-[360px] sm:h-[420px]"
      />

      <div className="px-4 py-2.5 bg-[#FFFDF9]/90 border-t border-[#1F1A17]/8 flex items-center justify-between gap-2 text-xs text-[#5C5349]">
        <span>{interactiveHint}</span>

        <div className="flex items-center gap-1.5">
          {isUnlockedSeason && (
            <button
              type="button"
              onClick={handleCelebrate}
              aria-label="Repetir celebración navideña"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              <PartyPopper size={14} strokeWidth={1.5} aria-hidden="true" />
              Celebrar
            </button>
          )}

          <button
            type="button"
            onClick={handleWaveBear}
            aria-label="Saludar al oso 3D"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            <Sparkles size={14} strokeWidth={1.5} aria-hidden="true" />
            Saludar oso
          </button>

          <button
            type="button"
            onClick={handleResetView}
            aria-label="Centrar vista 3D"
            className="p-1.5 rounded-lg bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}