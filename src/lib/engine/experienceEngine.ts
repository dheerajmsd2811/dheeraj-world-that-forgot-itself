import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { createProceduralTextures, ProceduralTextures } from "./textures";
import { SKY_DOME_VERT, UNIVERSE_SKY_FRAG } from "./shaders";
import { RealityZeroWorld } from "./realityZeroWorld";
import { ReflectionFacetId, ReflectionWorld } from "./reflectionWorld";
import { CreationWorld } from "./worlds/creationWorld";
import { TimelineWorld } from "./worlds/timelineWorld";
import { KnowledgeWorld } from "./worlds/knowledgeWorld";
import { SilentWorld } from "./worlds/silentWorld";
import { MemoryVaultWorld } from "./worlds/memoryVaultWorld";
import { ObserverWorld } from "./worlds/observerWorld";
import { ReconstructionWorld } from "./worlds/reconstructionWorld";
import { RealityZeroScene, ReflectionScene } from "@/data/story";
import { soundEngine, SoundMode } from "../audio/soundEngine";

export type ChapterIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface SkyPreset {
  zenith: string;
  mid: string;
  horizon: string;
  glow: string;
  cloud: string;
  fog: string;
  fogDensity: number;
  stars: number;
  glowPower: number;
  transitionColor: string;
  sound: SoundMode;
  camPos: [number, number, number];
  camLook: [number, number, number];
}

const SKY_PRESETS: Record<ChapterIndex, SkyPreset> = {
  0: {
    zenith: "#070c1a",
    mid: "#10283a",
    horizon: "#243b49",
    glow: "#e68548",
    cloud: "#4490aa",
    fog: "#0b1422",
    fogDensity: 0.013,
    stars: 0.72,
    glowPower: 0.25,
    transitionColor: "#ffab58",
    sound: "room",
    camPos: [0, 1.55, 6.2],
    camLook: [0, 1.45, -1.6],
  },
  1: {
    zenith: "#090c22",
    mid: "#331a5e",
    horizon: "#b04832",
    glow: "#f46e42",
    cloud: "#eb9bc2",
    fog: "#1e1836",
    fogDensity: 0.011,
    stars: 0.55,
    glowPower: 0.30,
    transitionColor: "#9d72ff",
    sound: "reflection",
    camPos: [0, 2.45, 6.2],
    camLook: [0, 3.65, -10.5],
  },
  2: {
    zenith: "#062140",
    mid: "#0a4c78",
    horizon: "#289fb8",
    glow: "#68d8ff",
    cloud: "#7ceeff",
    fog: "#0a2a44",
    fogDensity: 0.009,
    stars: 0.35,
    glowPower: 0.32,
    transitionColor: "#38a8ff",
    sound: "creation",
    camPos: [0, 4.4, 15.2],
    camLook: [0, 2.2, -5.5],
  },
  3: {
    zenith: "#100e17",
    mid: "#2b2022",
    horizon: "#6b4724",
    glow: "#f5a524",
    cloud: "#d89044",
    fog: "#1a151c",
    fogDensity: 0.011,
    stars: 0.45,
    glowPower: 0.36,
    transitionColor: "#f5a524",
    sound: "timeline",
    camPos: [0, 3.6, 12.2],
    camLook: [0, 3.2, -9.0],
  },
  4: {
    zenith: "#070b24",
    mid: "#102850",
    horizon: "#16627a",
    glow: "#22d3ee",
    cloud: "#74efff",
    fog: "#0c1e38",
    fogDensity: 0.011,
    stars: 0.85,
    glowPower: 0.32,
    transitionColor: "#22d3ee",
    sound: "knowledge",
    camPos: [0, 3.4, 10.5],
    camLook: [0, 3.6, -7.2],
  },
  5: {
    zenith: "#140b24",
    mid: "#381845",
    horizon: "#702458",
    glow: "#ec4899",
    cloud: "#ff90c8",
    fog: "#1c1228",
    fogDensity: 0.012,
    stars: 0.58,
    glowPower: 0.34,
    transitionColor: "#ec4899",
    sound: "silent",
    camPos: [0, 3.4, 11.8],
    camLook: [0, 1.4, -5.5],
  },
  6: {
    zenith: "#051211",
    mid: "#0c2b24",
    horizon: "#14543e",
    glow: "#22c55e",
    cloud: "#66f2aa",
    fog: "#091d1a",
    fogDensity: 0.012,
    stars: 0.65,
    glowPower: 0.30,
    transitionColor: "#22c55e",
    sound: "memory",
    camPos: [0, 2.8, 7.6],
    camLook: [0, 2.6, -7.5],
  },
  7: {
    zenith: "#05060b",
    mid: "#121521",
    horizon: "#2b2824",
    glow: "#fff1c9",
    cloud: "#c8b89a",
    fog: "#0b0c14",
    fogDensity: 0.013,
    stars: 0.9,
    glowPower: 0.36,
    transitionColor: "#fff1c9",
    sound: "observer",
    camPos: [0, 3.4, 9.6],
    camLook: [0, 3.6, -11.0],
  },
  8: {
    zenith: "#16244f",
    mid: "#3d3f75",
    horizon: "#e88a56",
    glow: "#ffd38a",
    cloud: "#ffc0a2",
    fog: "#243050",
    fogDensity: 0.008,
    stars: 0.25,
    glowPower: 0.44,
    transitionColor: "#ff9052",
    sound: "reconstruction",
    camPos: [0, 5.2, 13.5],
    camLook: [0, 3.4, -11.5],
  },
};

export interface EngineCallbacks {
  onLoadProgress: (percent: number, label: string) => void;
  onReady: () => void;
  onContextLost: () => void;
  onSceneAutoChange: (chapter: ChapterIndex, scene: string) => void;
  onObjectClick: (id: "lamp" | "clock" | "water" | "window" | "door") => void;
  onFacetSelect: (id: ReflectionFacetId) => void;
  onProjectSelect: (projectId: string) => void;
  onExperienceSelect: (expId: string) => void;
  onEducationSelect: (chamberId: "bsc" | "cert-slot") => void;
  onPillarSelect: (pillarId: "communication" | "problem-solving" | "collaboration") => void;
  onArticleSelect: (slug: string) => void;
  onHoverChange: (label: string | null) => void;
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export class ExperienceEngine {
  private renderer!: THREE.WebGLRenderer;
  private composer!: EffectComposer;
  private pmremGenerator!: THREE.PMREMGenerator;
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private scene = new THREE.Scene();
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTextures;
  private skyMat!: THREE.ShaderMaterial;
  private skyMesh!: THREE.Mesh;

  // All 9 worlds!
  private realityZero!: RealityZeroWorld;
  private reflectionWorld!: ReflectionWorld;
  private creationWorld!: CreationWorld;
  private timelineWorld!: TimelineWorld;
  private knowledgeWorld!: KnowledgeWorld;
  private silentWorld!: SilentWorld;
  private memoryVaultWorld!: MemoryVaultWorld;
  private observerWorld!: ObserverWorld;
  private reconstructionWorld!: ReconstructionWorld;

  private vortexShards!: THREE.InstancedMesh;
  private vortexSeeds: {
    start: THREE.Vector3;
    angle: number;
    radius: number;
    end: THREE.Vector3;
    rot: THREE.Vector3;
    scale: THREE.Vector3;
  }[] = [];

  private rafId: number | null = null;
  private clock = new THREE.Clock();
  private elapsed = 0;
  private disposed = false;

  private chapter: ChapterIndex = 0;
  private targetChapter: ChapterIndex = 0;
  private rzScene: RealityZeroScene = "blackout";
  private rfScene: ReflectionScene = "arrival";
  private sceneTimer = 0;
  private transitionActive = false;
  private transitionProgress = 0;
  private reducedMotion = false;

  private camTargetPos = new THREE.Vector3(0, 1.55, 6.2);
  private camTargetLook = new THREE.Vector3(0, 1.45, -1.6);
  private camCurrentPos = new THREE.Vector3(0, 1.55, 6.2);
  private camCurrentLook = new THREE.Vector3(0, 1.45, -1.6);
  private pointerNDC = new THREE.Vector2(0, 0);
  private smoothPointer = new THREE.Vector2(0, 0);
  private shakeIntensity = 0;
  private raycaster = new THREE.Raycaster();
  private dummy = new THREE.Object3D();
  private lastHoverLabel: string | null = null;
  private hasZoomedSelection = false;
  private savedPreZoomPos = new THREE.Vector3();
  private savedPreZoomLook = new THREE.Vector3();
  private selectedFacetId: ReflectionFacetId | null = null;

  private resizeObserver: ResizeObserver | null = null;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onContextLostBound: (e: Event) => void;

  constructor(
    private container: HTMLElement,
    private callbacks: EngineCallbacks,
    initial: {
      chapter: ChapterIndex;
      reducedMotion: boolean;
      restoration: Record<string, boolean>;
      collectedFragments: string[];
      visitedFacets: string[];
      openedProjects: string[];
      visitedStations: string[];
    }
  ) {
    this.chapter = initial.chapter;
    this.reducedMotion = initial.reducedMotion;
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost();
    };
    void this.init(initial);
  }

  private async tick(): Promise<void> {
    await new Promise((r) => requestAnimationFrame(() => r(undefined)));
  }

  private applySkyPreset(idx: ChapterIndex): void {
    const p = SKY_PRESETS[idx];
    this.skyMat.uniforms.uZenith.value.set(p.zenith);
    this.skyMat.uniforms.uMid.value.set(p.mid);
    this.skyMat.uniforms.uHorizon.value.set(p.horizon);
    this.skyMat.uniforms.uGlow.value.set(p.glow);
    this.skyMat.uniforms.uCloudTint.value.set(p.cloud);
    this.skyMat.uniforms.uStarIntensity.value = p.stars;
    this.skyMat.uniforms.uGlowPower.value = p.glowPower;
    this.scene.fog = new THREE.FogExp2(p.fog, p.fogDensity);
    this.bakeEnvironment();
  }

  private bakeEnvironment(): void {
    if (!this.pmremGenerator) return;
    const envScene = new THREE.Scene();
    const domeCopy = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 14), this.skyMat);
    envScene.add(domeCopy);
    const next = this.pmremGenerator.fromScene(envScene, 0.04);
    this.envTarget?.dispose();
    this.envTarget = next;
    this.scene.environment = next.texture;
    domeCopy.geometry.dispose();
  }

  private setActiveWorldVisibility(idx: ChapterIndex): void {
    this.realityZero.root.visible = idx === 0;
    this.reflectionWorld.root.visible = idx === 1;
    this.creationWorld.root.visible = idx === 2;
    this.timelineWorld.root.visible = idx === 3;
    this.knowledgeWorld.root.visible = idx === 4;
    this.silentWorld.root.visible = idx === 5;
    this.memoryVaultWorld.root.visible = idx === 6;
    this.observerWorld.root.visible = idx === 7;
    this.reconstructionWorld.root.visible = idx === 8;
  }

  private async init(initial: {
    chapter: ChapterIndex;
    restoration: Record<string, boolean>;
    collectedFragments: string[];
    visitedFacets: string[];
    openedProjects: string[];
    visitedStations: string[];
  }): Promise<void> {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const isMobile = w < 768;

    this.callbacks.onLoadProgress(10, "Initializing optical renderer");
    this.renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.container.appendChild(this.renderer.domElement);
    this.renderer.domElement.addEventListener("webglcontextlost", this.onContextLostBound);
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremGenerator.compileEquirectangularShader();
    await this.tick();

    this.camera = new THREE.PerspectiveCamera(isMobile ? 58 : 48, w / h, 0.1, 260);
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.44, 0.88));
    this.composer.addPass(new OutputPass());

    this.callbacks.onLoadProgress(24, "Synthesizing PBR materials");
    this.textures = createProceduralTextures();
    await this.tick();

    const p0 = SKY_PRESETS[this.chapter];
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_DOME_VERT,
      fragmentShader: UNIVERSE_SKY_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uZenith: { value: new THREE.Color(p0.zenith) },
        uMid: { value: new THREE.Color(p0.mid) },
        uHorizon: { value: new THREE.Color(p0.horizon) },
        uGlow: { value: new THREE.Color(p0.glow) },
        uCloudTint: { value: new THREE.Color(p0.cloud) },
        uStarIntensity: { value: p0.stars },
        uGlowPower: { value: p0.glowPower },
      },
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 32), this.skyMat);
    this.scene.add(this.skyMesh);
    this.applySkyPreset(this.chapter);

    this.callbacks.onLoadProgress(40, "Assembling Reality Zero & Reflection");
    this.realityZero = new RealityZeroWorld(this.textures);
    this.reflectionWorld = new ReflectionWorld(this.textures);
    initial.visitedFacets.forEach((id) =>
      this.reflectionWorld.visitedFacets.add(id as ReflectionFacetId)
    );
    if (initial.restoration.reflectionWorld) {
      this.reflectionWorld.shatterAmount = 1;
      this.reflectionWorld.assembleAmount = 1;
      this.reflectionWorld.restorationAmount = 1;
    }
    this.scene.add(this.realityZero.root, this.reflectionWorld.root);
    await this.tick();

    this.callbacks.onLoadProgress(58, "Constructing Creation & Timeline");
    this.creationWorld = new CreationWorld();
    initial.openedProjects.forEach((id) => this.creationWorld.visitedIds.add(id));
    if (initial.restoration.creationWorld) this.creationWorld.restoredAmount = 1;
    this.timelineWorld = new TimelineWorld(this.textures);
    initial.visitedStations.forEach((id) => this.timelineWorld.visitedIds.add(id));
    if (initial.restoration.timelineWorld) this.timelineWorld.repaired = true;
    this.scene.add(this.creationWorld.root, this.timelineWorld.root);
    await this.tick();

    this.callbacks.onLoadProgress(76, "Constructing Knowledge, Silence & Vault");
    this.knowledgeWorld = new KnowledgeWorld();
    if (initial.restoration.knowledgeWorld) this.knowledgeWorld.gravityRestored = true;
    this.silentWorld = new SilentWorld();
    if (initial.restoration.silentWorld) this.silentWorld.soundRestored = true;
    this.memoryVaultWorld = new MemoryVaultWorld();
    if (initial.restoration.memoryVault) this.memoryVaultWorld.restored = true;
    this.scene.add(this.knowledgeWorld.root, this.silentWorld.root, this.memoryVaultWorld.root);
    await this.tick();

    this.callbacks.onLoadProgress(88, "Preparing Observer & Reconstruction");
    this.observerWorld = new ObserverWorld();
    this.observerWorld.placedCount = initial.collectedFragments.length;
    this.reconstructionWorld = new ReconstructionWorld();
    this.scene.add(this.observerWorld.root, this.reconstructionWorld.root);
    this.buildTransitionVortex(isMobile ? 900 : 2000);

    this.setActiveWorldVisibility(this.chapter);
    this.camCurrentPos.set(...p0.camPos);
    this.camTargetPos.copy(this.camCurrentPos);
    this.camCurrentLook.set(...p0.camLook);
    this.camTargetLook.copy(this.camCurrentLook);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);

    this.container.addEventListener("pointermove", this.onPointerMoveBound);
    this.container.addEventListener("pointerdown", this.onPointerDownBound);
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.callbacks.onLoadProgress(96, "Calibrating shaders & reflections");
    this.composer.render();
    await this.tick();

    this.callbacks.onLoadProgress(100, "Ready");
    this.callbacks.onReady();
    this.clock.start();
    this.loop();
  }

  private buildTransitionVortex(count: number): void {
    const geo = new THREE.BoxGeometry(0.32, 0.72, 0.035);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xeaf2ff,
      emissive: 0x7c5cff,
      emissiveIntensity: 0.72,
      roughness: 0.08,
      metalness: 0.94,
    });
    this.vortexShards = new THREE.InstancedMesh(geo, mat, count);
    this.vortexShards.visible = false;
    this.vortexShards.frustumCulled = false;
    for (let i = 0; i < count; i++) {
      this.vortexSeeds.push({
        start: new THREE.Vector3((Math.random() - 0.5) * 9, Math.random() * 5, (Math.random() - 0.5) * 8),
        angle: Math.random() * Math.PI * 2,
        radius: 1.6 + Math.random() * 6.8,
        end: new THREE.Vector3((Math.random() - 0.5) * 54, Math.random() * 12, -8 - Math.random() * 40),
        rot: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        scale: new THREE.Vector3(0.4 + Math.random() * 1.4, 0.4 + Math.random() * 1.8, 1),
      });
    }
    this.scene.add(this.vortexShards);
  }

  public setReducedMotion(value: boolean): void {
    this.reducedMotion = value;
  }

  public startRealityZeroAwakening(): void {
    if (this.chapter !== 0) return;
    this.rzScene = "awakening";
    this.sceneTimer = 0;
    soundEngine.playAwaken();
    this.callbacks.onSceneAutoChange(0, "awakening");
  }

  public advanceRealityZeroScene(): void {
    if (this.chapter !== 0) return;
    if (this.rzScene === "blackout") this.startRealityZeroAwakening();
    else if (this.rzScene === "awakening") {
      this.rzScene = "anomaly";
      this.sceneTimer = 0;
      this.shakeIntensity = 0.24;
      soundEngine.setClockSpeed(380);
      soundEngine.playAnomalyShatter();
      this.callbacks.onSceneAutoChange(0, "anomaly");
    } else if (this.rzScene === "anomaly") {
      this.rzScene = "observer";
      this.sceneTimer = 0;
      soundEngine.playObserverSignal();
      this.callbacks.onSceneAutoChange(0, "observer");
    } else if (this.rzScene === "observer") {
      this.rzScene = "doorway";
      this.sceneTimer = 0;
      soundEngine.playDoorOpen();
      this.callbacks.onSceneAutoChange(0, "doorway");
    } else if (this.rzScene === "doorway") {
      this.transitionToChapter(1);
    }
  }

  public transitionToChapter(dest: ChapterIndex): void {
    if (this.transitionActive || dest === this.chapter) return;
    this.hasZoomedSelection = false;
    this.selectedFacetId = null;
    this.reflectionWorld.selectedFacet = null;
    this.creationWorld.selectedId = null;
    this.timelineWorld.selectedId = null;
    this.targetChapter = dest;
    this.transitionActive = true;
    this.transitionProgress = 0;
    const mat = this.vortexShards.material as THREE.MeshStandardMaterial;
    mat.emissive.set(SKY_PRESETS[dest].transitionColor);
    soundEngine.playTransitionWhoosh();
    this.callbacks.onSceneAutoChange(this.chapter, "transitioning");
  }

  public shatterCentralMirror(): void {
    if (this.chapter !== 1) return;
    this.rfScene = "broken";
    soundEngine.playAnomalyShatter();
    this.callbacks.onSceneAutoChange(1, "broken");
  }

  public focusFacet(id: ReflectionFacetId | null): void {
    if (id === null) {
      this.selectedFacetId = null;
      this.reflectionWorld.selectedFacet = null;
      if (this.hasZoomedSelection) {
        this.camTargetPos.copy(this.savedPreZoomPos);
        this.camTargetLook.copy(this.savedPreZoomLook);
        this.hasZoomedSelection = false;
      }
      return;
    }
    if (!this.hasZoomedSelection) {
      this.savedPreZoomPos.copy(this.camTargetPos);
      this.savedPreZoomLook.copy(this.camTargetLook);
      this.hasZoomedSelection = true;
    }
    this.selectedFacetId = id;
    this.reflectionWorld.selectedFacet = id;
    this.reflectionWorld.visitedFacets.add(id);
    this.rfScene = "exploring";
    const f = this.reflectionWorld.facets.find((x) => x.id === id);
    if (f) {
      const fwd = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(0, f.orbitRotY, 0));
      this.camTargetPos.copy(f.orbitPos).addScaledVector(fwd, 3.6);
      this.camTargetPos.y = Math.max(1.6, f.orbitPos.y + 0.05);
      this.camTargetLook.copy(f.orbitPos);
    }
    soundEngine.playMirrorChime(0.95 + Math.random() * 0.3);
    this.callbacks.onFacetSelect(id);
  }

  public assembleIdentityCore(): void {
    this.selectedFacetId = null;
    this.reflectionWorld.selectedFacet = null;
    this.rfScene = "assembled";
    this.reflectionWorld.shockwaveProgress = 0.001;
    soundEngine.playCoreAssemble();
    this.callbacks.onSceneAutoChange(1, "assembled");
  }

  public focusProject(projectId: string | null): void {
    if (!projectId) {
      this.creationWorld.selectedId = null;
      this.camTargetPos.set(...SKY_PRESETS[2].camPos);
      this.camTargetLook.set(...SKY_PRESETS[2].camLook);
      return;
    }
    this.creationWorld.selectedId = projectId;
    this.creationWorld.visitedIds.add(projectId);
    const mon = this.creationWorld.monuments.find((m) => m.project.id === projectId);
    if (mon) {
      this.camTargetPos.copy(mon.basePos).add(new THREE.Vector3(0, 1.4, 5.2));
      this.camTargetLook.copy(mon.basePos).add(new THREE.Vector3(0, 0.7, 0));
    }
    soundEngine.playMirrorChime(1.1);
    this.callbacks.onProjectSelect(projectId);
  }

  public restoreCreationWorld(): void {
    this.creationWorld.restoredAmount = 1;
    soundEngine.playCoreAssemble();
    this.callbacks.onSceneAutoChange(2, "restored");
  }

  public focusExperience(expId: string | null): void {
    if (!expId) {
      this.timelineWorld.selectedId = null;
      this.camTargetPos.set(...SKY_PRESETS[3].camPos);
      this.camTargetLook.set(...SKY_PRESETS[3].camLook);
      return;
    }
    this.timelineWorld.selectedId = expId;
    this.timelineWorld.visitedIds.add(expId);
    const st = this.timelineWorld.stations.find((s) => s.item.id === expId);
    if (st) {
      this.camTargetPos.copy(st.pos).add(new THREE.Vector3(0, 2.2, 5.2));
      this.camTargetLook.copy(st.pos).add(new THREE.Vector3(0, 1.4, 0));
    }
    soundEngine.playMirrorChime(0.85);
    this.callbacks.onExperienceSelect(expId);
  }

  public repairTimeline(): void {
    this.timelineWorld.repaired = true;
    soundEngine.playCoreAssemble();
    this.callbacks.onSceneAutoChange(3, "restored");
  }

  public restoreGravity(): void {
    this.knowledgeWorld.gravityRestored = true;
    soundEngine.playCoreAssemble();
    this.callbacks.onSceneAutoChange(4, "restored");
  }

  public restoreSound(): void {
    this.silentWorld.soundRestored = true;
    soundEngine.setMode("silentRestored");
    soundEngine.playCoreAssemble();
    this.callbacks.onSceneAutoChange(5, "restored");
  }

  public restoreMemoryVault(): void {
    this.memoryVaultWorld.restored = true;
    soundEngine.playCoreAssemble();
    this.callbacks.onSceneAutoChange(6, "restored");
  }

  public setObserverPlacedCount(count: number): void {
    this.observerWorld.placedCount = Math.min(7, Math.max(0, count));
    soundEngine.playMirrorChime(0.75 + count * 0.1);
  }

  public activateFinalReality(): void {
    this.observerWorld.placedCount = 7;
    this.observerWorld.activated = true;
    soundEngine.playCoreAssemble();
    this.callbacks.onSceneAutoChange(7, "activated");
  }

  public fireContactBeam(): void {
    this.reconstructionWorld.messageBeamProgress = 0.001;
    soundEngine.playCoreAssemble();
  }

  public resetExperience(): void {
    this.transitionActive = false;
    this.vortexShards.visible = false;
    this.chapter = 0;
    this.rzScene = "blackout";
    this.rfScene = "arrival";
    this.realityZero.awakeAmount = 0;
    this.realityZero.anomalyProgress = 0;
    this.realityZero.vanishProgress = 0;
    this.realityZero.observerPresence = 0;
    this.realityZero.sigilOpacity = 0;
    this.realityZero.doorMaterialize = 0;
    this.realityZero.doorOpenAmount = 0;
    this.realityZero.dissolveAmount = 0;
    this.realityZero.clockSpeedMult = 1;
    this.reflectionWorld.shatterAmount = 0;
    this.reflectionWorld.assembleAmount = 0;
    this.reflectionWorld.restorationAmount = 0;
    this.reflectionWorld.visitedFacets.clear();
    this.creationWorld.visitedIds.clear();
    this.creationWorld.restoredAmount = 0;
    this.timelineWorld.visitedIds.clear();
    this.timelineWorld.repaired = false;
    this.knowledgeWorld.gravityRestored = false;
    this.silentWorld.soundRestored = false;
    this.memoryVaultWorld.restored = false;
    this.observerWorld.placedCount = 0;
    this.observerWorld.activated = false;
    this.setActiveWorldVisibility(0);
    this.applySkyPreset(0);
    soundEngine.setMode("silence");
    this.callbacks.onSceneAutoChange(0, "blackout");
  }

  private handlePointerMove(e: PointerEvent): void {
    const rect = this.container.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.reflectionWorld.mouseX = this.pointerNDC.x;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    let hover: string | null = null;

    if (!this.transitionActive) {
      if (this.chapter === 0 && this.rzScene !== "blackout") {
        for (const h of this.realityZero.interactives) {
          if (h.mesh.visible && this.raycaster.intersectObject(h.mesh, true).length > 0) {
            hover = h.label;
            break;
          }
        }
      } else if (this.chapter === 1 && this.rfScene !== "arrival" && this.rfScene !== "assembled") {
        let fid: ReflectionFacetId | null = null;
        for (const f of this.reflectionWorld.facets) {
          if (f.group.visible && this.raycaster.intersectObject(f.hitMesh, false).length > 0) {
            fid = f.id;
            hover = f.title;
            break;
          }
        }
        this.reflectionWorld.hoveredFacet = fid;
      } else if (this.chapter === 2) {
        let pid: string | null = null;
        for (const m of this.creationWorld.monuments) {
          if (this.raycaster.intersectObject(m.hitMesh, false).length > 0) {
            pid = m.project.id;
            hover = `${m.project.index} · ${m.project.title}`;
            break;
          }
        }
        this.creationWorld.hoveredId = pid;
      } else if (this.chapter === 3) {
        let eid: string | null = null;
        for (const s of this.timelineWorld.stations) {
          if (this.raycaster.intersectObject(s.hitMesh, false).length > 0) {
            eid = s.item.id;
            hover = `${s.item.company} (${s.item.dates})`;
            break;
          }
        }
        this.timelineWorld.hoveredId = eid;
      } else if (this.chapter === 4) {
        let cid: string | null = null;
        for (const c of this.knowledgeWorld.chamberHitMeshes) {
          if (this.raycaster.intersectObject(c.mesh, false).length > 0) {
            cid = c.id;
            hover = c.label;
            break;
          }
        }
        this.knowledgeWorld.hoveredId = cid;
      } else if (this.chapter === 5) {
        let pid: string | null = null;
        for (const p of this.silentWorld.pillars) {
          if (this.raycaster.intersectObject(p.mesh, false).length > 0) {
            pid = p.id;
            hover = p.label;
            break;
          }
        }
        this.silentWorld.hoveredId = pid;
      } else if (this.chapter === 6) {
        let slug: string | null = null;
        for (const n of this.memoryVaultWorld.nodes) {
          if (this.raycaster.intersectObject(n.mesh, false).length > 0) {
            slug = n.article.slug;
            hover = n.article.title;
            break;
          }
        }
        this.memoryVaultWorld.hoveredSlug = slug;
      }
    }

    if (hover !== this.lastHoverLabel) {
      this.lastHoverLabel = hover;
      this.container.style.cursor = hover ? "pointer" : "default";
      this.callbacks.onHoverChange(hover);
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (e.button !== 0 || this.transitionActive) return;
    const rect = this.container.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    if (this.chapter === 0 && this.rzScene !== "blackout") {
      for (const h of this.realityZero.interactives) {
        if (h.mesh.visible && this.raycaster.intersectObject(h.mesh, true).length > 0) {
          if (h.id === "door") this.transitionToChapter(1);
          else {
            soundEngine.playClickObject();
            this.callbacks.onObjectClick(h.id);
          }
          return;
        }
      }
    } else if (this.chapter === 1 && this.rfScene !== "arrival" && this.rfScene !== "assembled") {
      for (const f of this.reflectionWorld.facets) {
        if (f.group.visible && this.raycaster.intersectObject(f.hitMesh, false).length > 0) {
          this.focusFacet(f.id);
          return;
        }
      }
    } else if (this.chapter === 2) {
      for (const m of this.creationWorld.monuments) {
        if (this.raycaster.intersectObject(m.hitMesh, false).length > 0) {
          this.focusProject(m.project.id);
          return;
        }
      }
    } else if (this.chapter === 3) {
      for (const s of this.timelineWorld.stations) {
        if (this.raycaster.intersectObject(s.hitMesh, false).length > 0) {
          this.focusExperience(s.item.id);
          return;
        }
      }
    } else if (this.chapter === 4) {
      for (const c of this.knowledgeWorld.chamberHitMeshes) {
        if (this.raycaster.intersectObject(c.mesh, false).length > 0) {
          soundEngine.playMirrorChime(1.15);
          this.callbacks.onEducationSelect(c.id);
          return;
        }
      }
    } else if (this.chapter === 5) {
      for (const p of this.silentWorld.pillars) {
        if (this.raycaster.intersectObject(p.mesh, false).length > 0) {
          soundEngine.playMirrorChime(1.2);
          this.callbacks.onPillarSelect(p.id);
          return;
        }
      }
    } else if (this.chapter === 6) {
      for (const n of this.memoryVaultWorld.nodes) {
        if (this.raycaster.intersectObject(n.mesh, false).length > 0) {
          soundEngine.playMirrorChime(1.05);
          this.callbacks.onArticleSelect(n.article.slug);
          return;
        }
      }
    }
  }

  private updateTransition(dt: number): void {
    const speed = this.reducedMotion ? 0.8 : 0.42;
    this.transitionProgress = Math.min(1, this.transitionProgress + dt * speed);
    const p = this.transitionProgress;
    const ep = easeInOutCubic(p);

    const fromP = SKY_PRESETS[this.chapter];
    const toP = SKY_PRESETS[this.targetChapter];
    const blend = THREE.MathUtils.smoothstep(p, 0.2, 0.8);

    this.skyMat.uniforms.uZenith.value.lerpColors(new THREE.Color(fromP.zenith), new THREE.Color(toP.zenith), blend);
    this.skyMat.uniforms.uMid.value.lerpColors(new THREE.Color(fromP.mid), new THREE.Color(toP.mid), blend);
    this.skyMat.uniforms.uHorizon.value.lerpColors(new THREE.Color(fromP.horizon), new THREE.Color(toP.horizon), blend);
    this.skyMat.uniforms.uGlow.value.lerpColors(new THREE.Color(fromP.glow), new THREE.Color(toP.glow), blend);
    this.skyMat.uniforms.uCloudTint.value.lerpColors(new THREE.Color(fromP.cloud), new THREE.Color(toP.cloud), blend);
    (this.scene.fog as THREE.FogExp2).color.lerpColors(new THREE.Color(fromP.fog), new THREE.Color(toP.fog), blend);

    // Swap active 3D world seamlessly behind the peak shard vortex!
    if (p > 0.48) {
      this.setActiveWorldVisibility(this.targetChapter);
    }

    this.vortexShards.visible = p > 0.03 && p < 0.98;
    for (let i = 0; i < this.vortexSeeds.length; i++) {
      const s = this.vortexSeeds[i];
      const swirl = new THREE.Vector3(
        Math.cos(s.angle + ep * 4.5) * s.radius,
        2.0 + Math.sin(s.angle * 2 + ep * 3.0) * 2.6,
        THREE.MathUtils.lerp(4.0, -8.0, p) + Math.sin(s.angle) * 3.2
      );
      const pos = new THREE.Vector3();
      if (p < 0.5) pos.lerpVectors(s.start, swirl, easeInOutCubic(p / 0.5));
      else pos.lerpVectors(swirl, s.end, easeInOutCubic((p - 0.5) / 0.5));
      this.dummy.position.copy(pos);
      this.dummy.rotation.set(s.rot.x + ep * 6, s.rot.y + ep * 4.5, s.rot.z + ep * 3);
      const fade = p > 0.78 ? (1 - p) / 0.22 : Math.min(1, p * 5);
      this.dummy.scale.set(s.scale.x * Math.max(0.01, fade), s.scale.y * Math.max(0.01, fade), s.scale.z);
      this.dummy.updateMatrix();
      this.vortexShards.setMatrixAt(i, this.dummy.matrix);
    }
    this.vortexShards.instanceMatrix.needsUpdate = true;

    this.camCurrentPos.lerp(new THREE.Vector3(...toP.camPos), dt * 2.8);
    this.camCurrentLook.lerp(new THREE.Vector3(...toP.camLook), dt * 2.8);

    if (p >= 1) {
      this.transitionActive = false;
      this.vortexShards.visible = false;
      this.chapter = this.targetChapter;
      this.sceneTimer = 0;
      this.applySkyPreset(this.chapter);
      if (this.chapter === 1) {
        this.rfScene = this.reflectionWorld.restorationAmount > 0.5 ? "assembled" : "arrival";
      }
      const mode: SoundMode =
        this.chapter === 5 && this.silentWorld.soundRestored ? "silentRestored" : toP.sound;
      soundEngine.setMode(mode);
      this.camTargetPos.set(...toP.camPos);
      this.camTargetLook.set(...toP.camLook);
      this.callbacks.onSceneAutoChange(
        this.chapter,
        this.chapter === 1 ? this.rfScene : "active"
      );
    }
  }

  private loop = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.1, this.clock.getDelta());
    this.elapsed += dt;
    this.sceneTimer += dt;
    this.skyMat.uniforms.uTime.value = this.elapsed;

    const parallax = this.reducedMotion ? 0.08 : 0.26;
    this.smoothPointer.lerp(this.pointerNDC, dt * 4.5);

    if (this.transitionActive) {
      this.updateTransition(dt);
    } else if (this.chapter === 0) {
      if (this.rzScene === "blackout") {
        this.realityZero.awakeAmount = THREE.MathUtils.lerp(this.realityZero.awakeAmount, 0.03, dt * 2.5);
        this.camTargetPos.set(0, 1.55, 6.2);
        this.camTargetLook.set(0, 1.45, -1.6);
      } else if (this.rzScene === "awakening") {
        this.realityZero.awakeAmount = THREE.MathUtils.lerp(this.realityZero.awakeAmount, 1.0, dt * 1.4);
        this.realityZero.vanishProgress = THREE.MathUtils.clamp((this.sceneTimer - 2.4) * 0.45, 0, 1);
        this.realityZero.clockSpeedMult = 1.6;
        this.camTargetPos.set(1.15, 1.72, 2.05);
        this.camTargetLook.set(-0.68, 1.56, -2.05);
      } else if (this.rzScene === "anomaly") {
        this.realityZero.awakeAmount = 1;
        this.realityZero.vanishProgress = 1;
        this.realityZero.anomalyProgress = Math.min(1, this.realityZero.anomalyProgress + dt * 0.42);
        this.realityZero.clockSpeedMult = 4.2;
        this.realityZero.doorMaterialize = Math.min(1, Math.max(0, this.sceneTimer - 0.8) * 0.7);
        this.camTargetPos.set(0.32, 1.72, 0.42);
        this.camTargetLook.set(0.35, 2.05, -15.0);
      } else if (this.rzScene === "observer") {
        this.realityZero.awakeAmount = 1;
        this.realityZero.vanishProgress = 1;
        this.realityZero.anomalyProgress = 1;
        this.realityZero.doorMaterialize = 1;
        this.realityZero.observerPresence = THREE.MathUtils.lerp(this.realityZero.observerPresence, 0.95, dt * 1.9);
        this.realityZero.sigilOpacity = Math.min(1, this.realityZero.sigilOpacity + dt * 1.0);
        this.camTargetPos.set(0.45, 1.78, 1.55);
        this.camTargetLook.set(-0.82, 2.12, -4.6);
      } else if (this.rzScene === "doorway") {
        this.realityZero.awakeAmount = 1;
        this.realityZero.observerPresence = THREE.MathUtils.lerp(this.realityZero.observerPresence, 0, dt * 2.4);
        this.realityZero.sigilOpacity = 1;
        this.realityZero.doorMaterialize = 1;
        this.realityZero.doorOpenAmount = THREE.MathUtils.lerp(this.realityZero.doorOpenAmount, 0.88, dt * 1.5);
        this.camTargetPos.set(0, 1.66, -2.18);
        this.camTargetLook.set(0, 1.38, 2.75);
      }
      this.camCurrentPos.lerp(this.camTargetPos, Math.min(1, dt * 3.1));
      this.camCurrentLook.lerp(this.camTargetLook, Math.min(1, dt * 3.3));
    } else if (this.chapter === 1) {
      if (this.rfScene === "arrival") {
        this.reflectionWorld.shatterAmount = THREE.MathUtils.lerp(this.reflectionWorld.shatterAmount, 0, dt * 2.8);
        this.camTargetPos.set(0, 2.45, 6.2);
        this.camTargetLook.set(0, 3.65, -10.5);
      } else if (this.rfScene === "broken" || this.rfScene === "exploring") {
        this.reflectionWorld.shatterAmount = THREE.MathUtils.lerp(this.reflectionWorld.shatterAmount, 1, Math.min(1, dt * 3.2));
        if (!this.selectedFacetId) {
          this.camTargetPos.set(0, 3.05, 8.2);
          this.camTargetLook.set(0, 3.9, -9.2);
        }
      } else if (this.rfScene === "assembled") {
        this.reflectionWorld.shatterAmount = 1;
        this.reflectionWorld.assembleAmount = THREE.MathUtils.lerp(this.reflectionWorld.assembleAmount, 1, Math.min(1, dt * 2.4));
        this.reflectionWorld.restorationAmount = THREE.MathUtils.lerp(this.reflectionWorld.restorationAmount, 1, Math.min(1, dt * 1.9));
        if (this.reflectionWorld.shockwaveProgress > 0 && this.reflectionWorld.shockwaveProgress < 1) {
          this.reflectionWorld.shockwaveProgress = Math.min(1, this.reflectionWorld.shockwaveProgress + dt * 0.72);
        }
        this.camTargetPos.set(0, 3.35, 8.4);
        this.camTargetLook.set(0, 4.35, -10.0);
      }
      this.camCurrentPos.lerp(this.camTargetPos, Math.min(1, dt * 3.2));
      this.camCurrentLook.lerp(this.camTargetLook, Math.min(1, dt * 3.4));
    } else {
      this.camCurrentPos.lerp(this.camTargetPos, Math.min(1, dt * 2.8));
      this.camCurrentLook.lerp(this.camTargetLook, Math.min(1, dt * 3.0));
    }

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 0.35);
    const sx = (Math.random() - 0.5) * this.shakeIntensity * (this.reducedMotion ? 0.1 : 1);
    const sy = (Math.random() - 0.5) * this.shakeIntensity * (this.reducedMotion ? 0.1 : 1);
    this.camera.position.set(
      this.camCurrentPos.x + this.smoothPointer.x * parallax + sx,
      this.camCurrentPos.y + this.smoothPointer.y * parallax * 0.45 + sy,
      this.camCurrentPos.z
    );
    this.camera.lookAt(this.camCurrentLook);

    if (this.realityZero.root.visible) this.realityZero.update(this.elapsed, dt, this.reducedMotion);
    if (this.reflectionWorld.root.visible) this.reflectionWorld.update(this.elapsed, dt, this.reducedMotion);
    if (this.creationWorld.root.visible) this.creationWorld.update(this.elapsed, dt, this.reducedMotion);
    if (this.timelineWorld.root.visible) this.timelineWorld.update(this.elapsed, dt, this.reducedMotion);
    if (this.knowledgeWorld.root.visible) this.knowledgeWorld.update(this.elapsed, dt, this.reducedMotion);
    if (this.silentWorld.root.visible) this.silentWorld.update(this.elapsed, dt, this.reducedMotion);
    if (this.memoryVaultWorld.root.visible) this.memoryVaultWorld.update(this.elapsed, dt, this.reducedMotion);
    if (this.observerWorld.root.visible) this.observerWorld.update(this.elapsed, dt, this.reducedMotion);
    if (this.reconstructionWorld.root.visible) this.reconstructionWorld.update(this.elapsed, dt, this.reducedMotion);

    this.composer.render();
  };

  private handleResize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    this.container.removeEventListener("pointermove", this.onPointerMoveBound);
    this.container.removeEventListener("pointerdown", this.onPointerDownBound);
    this.renderer?.domElement.removeEventListener("webglcontextlost", this.onContextLostBound);
    this.realityZero?.dispose();
    this.reflectionWorld?.dispose();
    this.creationWorld?.dispose();
    this.timelineWorld?.dispose();
    this.knowledgeWorld?.dispose();
    this.silentWorld?.dispose();
    this.memoryVaultWorld?.dispose();
    this.observerWorld?.dispose();
    this.reconstructionWorld?.dispose();
    this.textures?.dispose();
    this.skyMat?.dispose();
    this.skyMesh?.geometry.dispose();
    this.vortexShards?.geometry.dispose();
    (this.vortexShards?.material as THREE.Material)?.dispose();
    this.envTarget?.dispose();
    this.pmremGenerator?.dispose();
    this.composer?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
