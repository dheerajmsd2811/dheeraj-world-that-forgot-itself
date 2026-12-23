import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { ProceduralTextures } from "./textures";
import {
  LIQUID_PORTAL_FRAG,
  LIQUID_PORTAL_VERT,
  SHARD_PORTAL_FRAG,
  WINDOW_DISTORT_VERT,
} from "./shaders";
import { SKILL_CATEGORIES, SkillChamberId } from "@/data/skills";

export type ReflectionFacetId = "about" | SkillChamberId;

export interface ReflectionFacet {
  id: ReflectionFacetId;
  title: string;
  accentHex: string;
  relatedIds: ReflectionFacetId[];
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  shaderMat: THREE.ShaderMaterial;
  microGroup: THREE.Group;
  orbitPos: THREE.Vector3;
  orbitRotY: number;
  basePhase: number;
}

export class ReflectionWorld {
  readonly root = new THREE.Group();
  readonly facets: ReflectionFacet[] = [];

  private reflector!: Reflector;
  private mirrorOverlay!: THREE.Mesh;
  private floatingMirrors!: THREE.InstancedMesh;
  private mirrorSeeds: {
    pos: THREE.Vector3;
    rot: THREE.Euler;
    scale: THREE.Vector3;
    speed: number;
    phase: number;
  }[] = [];

  private centralGroup = new THREE.Group();
  private portalMat!: THREE.ShaderMaterial;
  private centralRingMat!: THREE.MeshStandardMaterial;
  private coreGroup = new THREE.Group();
  private coreMat!: THREE.MeshStandardMaterial;
  private coreRings: THREE.Mesh[] = [];
  private shockwaveRing!: THREE.Mesh;
  private shockwaveMat!: THREE.MeshBasicMaterial;
  private arcLines: { line: THREE.Line; from: ReflectionFacetId; to: ReflectionFacetId }[] = [];
  private distantMonoliths: { mesh: THREE.Mesh; stripMat: THREE.MeshStandardMaterial }[] = [];

  // Animated state
  public shatterAmount = 0; // 0 = intact central mirror w/ silhouette, 1 = 6 orbiting facets
  public assembleAmount = 0; // 0 = orbiting facets, 1 = assembled violet Identity Core!
  public restorationAmount = 0; // 0 = cool dusk twilight, 1 = bright vivid sky + ocean portal!
  public shockwaveProgress = 0; // 0..1 expanding pulse across floor
  public hoveredFacet: ReflectionFacetId | null = null;
  public selectedFacet: ReflectionFacetId | null = null;
  public visitedFacets = new Set<ReflectionFacetId>();
  public mouseX = 0;

  private dummy = new THREE.Object3D();
  private disposables: { dispose: () => void }[] = [];

  constructor(private textures: ProceduralTextures) {
    this.buildLights();
    this.buildReflectiveGround();
    this.buildFloatingMirrorForest();
    this.buildDistantMonoliths();
    this.buildCentralCircularMirror();
    this.buildOrbitingFacets();
    this.buildConnectionArcs();
    this.buildIdentityCore();
    this.buildShockwave();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    const hemi = new THREE.HemisphereLight(0x9b72ff, 0x162e3d, 1.35);
    this.root.add(hemi);

    const sun = new THREE.DirectionalLight(0xffa06b, 2.2);
    sun.position.set(12, 16, -24);
    this.root.add(sun);

    const cyanRim = new THREE.DirectionalLight(0x28e2e8, 1.5);
    cyanRim.position.set(-18, 9, 10);
    this.root.add(cyanRim);

    const coreLight = new THREE.PointLight(0xa275ff, 5.5, 22, 1.2);
    coreLight.position.set(0, 3.6, -9.2);
    this.root.add(coreLight);
  }

  private buildReflectiveGround(): void {
    const geo = this.track(new THREE.CircleGeometry(110, 64));
    this.reflector = new Reflector(geo, {
      clipBias: 0.003,
      textureWidth: 640,
      textureHeight: 640,
      color: 0x353b52, // Smoked black obsidian mirror reflection!
    });
    this.reflector.rotation.x = -Math.PI / 2;
    this.reflector.position.y = 0;
    this.root.add(this.reflector);

    // Subtle hairline architectural glass seam overlay
    const overlayMat = this.track(
      new THREE.MeshBasicMaterial({
        map: this.textures.floorOverlayMap,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    this.mirrorOverlay = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(180, 180)),
      overlayMat
    );
    this.mirrorOverlay.rotation.x = -Math.PI / 2;
    this.mirrorOverlay.position.y = 0.008;
    this.root.add(this.mirrorOverlay);
  }

  private buildFloatingMirrorForest(): void {
    const count = 175;
    const slabGeo = this.track(new THREE.BoxGeometry(1.0, 1.0, 0.08));
    const slabMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xdcebff,
        emissive: 0x1e2c48,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.94,
        envMapIntensity: 1.65,
      })
    );
    this.floatingMirrors = new THREE.InstancedMesh(slabGeo, slabMat, count);
    this.floatingMirrors.frustumCulled = false;

    for (let i = 0; i < count; i++) {
      // Keep central corridor open so sightline to the giant circular mirror is spotless!
      const angle = Math.random() * Math.PI * 2;
      const dist = 13 + Math.pow(Math.random(), 0.78) * 58;
      let x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist - 8;
      if (Math.abs(x) < 7.5 && z > -24 && z < 16) {
        x = x < 0 ? x - 8.5 : x + 8.5;
      }
      const w = 0.7 + Math.random() * 2.1;
      const h = 1.6 + Math.random() * 6.5;
      const y = 1.5 + Math.random() * 14.5;
      this.mirrorSeeds.push({
        pos: new THREE.Vector3(x, y, z),
        rot: new THREE.Euler(
          (Math.random() - 0.5) * 0.28,
          Math.random() * Math.PI * 2,
          (Math.random() - 0.5) * 0.14
        ),
        scale: new THREE.Vector3(w, h, 1),
        speed: 0.15 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.root.add(this.floatingMirrors);
  }

  private buildDistantMonoliths(): void {
    const bodyMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1c2540,
        emissive: 0x101830,
        emissiveIntensity: 0.25,
        roughness: 0.18,
        metalness: 0.88,
        envMapIntensity: 1.35,
      })
    );
    const positions: [number, number, number, number, number][] = [
      [-26, 12, -38, 4.5, 24],
      [28, 15, -44, 5.2, 30],
      [-40, 9, -20, 3.8, 18],
      [42, 11, -24, 4.2, 22],
      [-15, 18, -56, 6.2, 36],
      [18, 16, -54, 5.6, 32],
    ];
    positions.forEach(([x, y, z, w, h]) => {
      const m = new THREE.Mesh(this.track(new THREE.BoxGeometry(w, h, w * 0.6)), bodyMat);
      m.position.set(x, y, z);
      this.root.add(m);

      const stripMat = this.track(
        new THREE.MeshStandardMaterial({
          color: 0x62d9e8,
          emissive: 0x7d4dff,
          emissiveIntensity: 0.2,
        })
      );
      const strip = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(0.14, h * 0.82, w * 0.64)),
        stripMat
      );
      m.add(strip);
      this.distantMonoliths.push({ mesh: m, stripMat });
    });
  }

  private buildCentralCircularMirror(): void {
    this.centralGroup.position.set(0, 3.8, -10.5);
    this.centralRingMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xd9e2f5,
        emissive: 0x45288a,
        emissiveIntensity: 0.35,
        roughness: 0.14,
        metalness: 0.94,
      })
    );
    const outerRing = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(3.2, 0.16, 20, 72)),
      this.centralRingMat
    );
    this.centralGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(2.96, 0.045, 12, 72)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x8ef3ff,
          emissive: 0x3ec8e8,
          emissiveIntensity: 1.1,
        })
      )
    );
    this.centralGroup.add(innerRing);

    this.portalMat = this.track(
      new THREE.ShaderMaterial({
        vertexShader: LIQUID_PORTAL_VERT,
        fragmentShader: LIQUID_PORTAL_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uLiquid: { value: 0.7 },
          uSilhouette: { value: 1.0 },
          uMouseX: { value: 0 },
          uOceanReveal: { value: 0 },
        },
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    const disc = new THREE.Mesh(
      this.track(new THREE.CircleGeometry(2.95, 64)),
      this.portalMat
    );
    this.centralGroup.add(disc);

    // Subtle halo plinth below the central mirror right on the glass
    const plinth = new THREE.Mesh(
      this.track(new THREE.RingGeometry(2.2, 3.3, 48)),
      this.track(
        new THREE.MeshBasicMaterial({
          color: 0x9b72ff,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
        })
      )
    );
    plinth.rotation.x = -Math.PI / 2;
    plinth.position.set(0, -3.76, 0);
    this.centralGroup.add(plinth);

    this.root.add(this.centralGroup);
  }

  private buildMicroScene(id: ReflectionFacetId, accent: THREE.Color): THREE.Group {
    const g = new THREE.Group();
    const wireMat = this.track(
      new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.8,
        wireframe: id === "frontend",
      })
    );
    const solidMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x161c2e,
        emissive: accent,
        emissiveIntensity: 0.28,
        roughness: 0.25,
        metalness: 0.88,
      })
    );

    if (id === "about") {
      // Sculpted nested crystal compass representing Dheeraj's identity
      const oct = new THREE.Mesh(this.track(new THREE.OctahedronGeometry(0.42, 0)), wireMat);
      const r1 = new THREE.Mesh(this.track(new THREE.TorusGeometry(0.62, 0.025, 10, 32)), wireMat);
      g.add(oct, r1);
    } else if (id === "uiux") {
      // Layered golden-ratio wireframe artboard planes
      for (let i = 0; i < 3; i++) {
        const plane = new THREE.Mesh(
          this.track(new THREE.BoxGeometry(0.95 - i * 0.18, 0.56 - i * 0.1, 0.03)),
          i === 1 ? wireMat : solidMat
        );
        plane.position.set((i - 1) * 0.08, (i - 1) * 0.06, i * 0.18 - 0.18);
        g.add(plane);
      }
    } else if (id === "shopify") {
      // Modular storefront plinths & golden arc
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(
          this.track(new THREE.BoxGeometry(0.28, 0.42 + (i % 2) * 0.28, 0.28)),
          i === 1 ? wireMat : solidMat
        );
        b.position.set((i - 1) * 0.38, -0.1, 0);
        g.add(b);
      }
    } else if (id === "cms") {
      // Stacked dynamic content architecture blocks
      for (let i = 0; i < 4; i++) {
        const slab = new THREE.Mesh(
          this.track(new THREE.BoxGeometry(0.92, 0.12, 0.45)),
          i % 2 === 0 ? wireMat : solidMat
        );
        slab.position.set(0, -0.32 + i * 0.22, 0);
        g.add(slab);
      }
    } else if (id === "frontend") {
      // Kinetic pulsing wireframe icosahedron + floating nodes
      const ico = new THREE.Mesh(this.track(new THREE.IcosahedronGeometry(0.48, 1)), wireMat);
      g.add(ico);
    } else if (id === "management") {
      // Concentric protective shield rings
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          this.track(new THREE.TorusGeometry(0.32 + i * 0.16, 0.025, 10, 32)),
          i === 1 ? solidMat : wireMat
        );
        ring.rotation.x = i * 0.65;
        ring.rotation.y = i * 0.85;
        g.add(ring);
      }
    }
    return g;
  }

  private buildOrbitingFacets(): void {
    // Wide cinematic arc flanking the giant circular mirror (never bunched over the center!)
    const layoutSlots: { pos: [number, number, number]; rotY: number }[] = [
      { pos: [-3.95, 2.15, -4.1], rotY: 0.42 }, // 0: About
      { pos: [-5.65, 4.35, -6.2], rotY: 0.56 }, // 1: UI/UX
      { pos: [-4.95, 6.25, -8.2], rotY: 0.34 }, // 2: Shopify
      { pos: [4.95, 6.25, -8.2], rotY: -0.34 }, // 3: CMS / WordPress
      { pos: [5.65, 4.35, -6.2], rotY: -0.56 }, // 4: Frontend
      { pos: [3.95, 2.15, -4.1], rotY: -0.42 }, // 5: Site Ops
    ];

    const specs: {
      id: ReflectionFacetId;
      title: string;
      accentHex: string;
      relatedIds: ReflectionFacetId[];
      pos: [number, number, number];
      rotY: number;
    }[] = [
      {
        id: "about",
        title: "Identity · About Dheeraj",
        accentHex: "#b58cff",
        relatedIds: ["uiux", "shopify", "cms", "frontend", "management"],
        ...layoutSlots[0],
      },
      ...SKILL_CATEGORIES.map((cat, idx) => ({
        id: cat.id as ReflectionFacetId,
        title: cat.title,
        accentHex: cat.accentHex,
        relatedIds: cat.relatedIds as ReflectionFacetId[],
        ...layoutSlots[idx + 1],
      })),
    ];

    const frameMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xd9e4f5,
        roughness: 0.16,
        metalness: 0.94,
      })
    );

    specs.forEach((sp, i) => {
      const group = new THREE.Group();
      const accent = new THREE.Color(sp.accentHex);
      const isAbout = sp.id === "about";
      const w = isAbout ? 1.95 : 1.65;
      const h = isAbout ? 2.45 : 2.05;

      const shaderMat = this.track(
        new THREE.ShaderMaterial({
          vertexShader: WINDOW_DISTORT_VERT,
          fragmentShader: SHARD_PORTAL_FRAG,
          uniforms: {
            uTime: { value: 0 },
            uAccent: { value: accent },
            uHovered: { value: 0 },
            uVisited: { value: 0 },
          },
          transparent: true,
          side: THREE.DoubleSide,
        })
      );

      const pane = new THREE.Mesh(this.track(new THREE.PlaneGeometry(w, h)), shaderMat);
      pane.userData.facetId = sp.id;
      group.add(pane);

      // Sleek beveled perimeter frame
      const borderTop = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(w + 0.1, 0.05, 0.08)),
        frameMat
      );
      borderTop.position.y = h / 2 + 0.02;
      const borderBot = borderTop.clone();
      borderBot.position.y = -h / 2 - 0.02;
      const borderL = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(0.05, h + 0.08, 0.08)),
        frameMat
      );
      borderL.position.x = -w / 2 - 0.02;
      const borderR = borderL.clone();
      borderR.position.x = w / 2 + 0.02;
      group.add(borderTop, borderBot, borderL, borderR);

      // Interactive 3D micro-environment floating inside/behind the mirror pane!
      const microGroup = this.buildMicroScene(sp.id, accent);
      microGroup.position.set(0, 0, -0.35);
      microGroup.scale.setScalar(0.85);
      group.add(microGroup);

      const orbitPos = new THREE.Vector3(...sp.pos);
      group.position.set(0, 3.8, -10.5);
      group.scale.setScalar(0.01);
      group.visible = false;
      this.root.add(group);

      this.facets.push({
        id: sp.id,
        title: sp.title,
        accentHex: sp.accentHex,
        relatedIds: sp.relatedIds,
        group,
        hitMesh: pane,
        shaderMat,
        microGroup,
        orbitPos,
        orbitRotY: sp.rotY,
        basePhase: i * 1.15,
      });
    });
  }

  private buildConnectionArcs(): void {
    const added = new Set<string>();
    this.facets.forEach((f) => {
      f.relatedIds.forEach((rid) => {
        const key = [f.id, rid].sort().join("-");
        if (added.has(key)) return;
        added.add(key);
        const other = this.facets.find((x) => x.id === rid);
        if (!other) return;
        const pts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
        const geo = this.track(new THREE.BufferGeometry().setFromPoints(pts));
        const mat = this.track(
          new THREE.LineBasicMaterial({
            color: new THREE.Color(f.accentHex),
            transparent: true,
            opacity: 0.08,
          })
        );
        const line = new THREE.Line(geo, mat);
        this.root.add(line);
        this.arcLines.push({ line, from: f.id, to: rid });
      });
    });
  }

  private buildIdentityCore(): void {
    this.coreGroup.position.set(0, 6.2, -9.8);
    this.coreMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xf0e4ff,
        emissive: 0x8b5cf6,
        emissiveIntensity: 1.55,
        roughness: 0.08,
        metalness: 0.75,
        flatShading: true,
      })
    );
    const dodeca = new THREE.Mesh(
      this.track(new THREE.DodecahedronGeometry(0.86, 0)),
      this.coreMat
    );
    this.coreGroup.add(dodeca);

    const ringMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xaef7ff,
        emissive: 0x7d4dff,
        emissiveIntensity: 1.25,
        roughness: 0.12,
        metalness: 0.92,
      })
    );
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(1.22 + i * 0.28, 0.032, 12, 56)),
        ringMat
      );
      this.coreGroup.add(r);
      this.coreRings.push(r);
    }
    this.coreGroup.scale.setScalar(0.001);
    this.coreGroup.visible = false;
    this.root.add(this.coreGroup);
  }

  private buildShockwave(): void {
    this.shockwaveMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0xb788ff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.shockwaveRing = new THREE.Mesh(
      this.track(new THREE.RingGeometry(0.85, 1.0, 64)),
      this.shockwaveMat
    );
    this.shockwaveRing.rotation.x = -Math.PI / 2;
    this.shockwaveRing.position.set(0, 0.04, -10.0);
    this.root.add(this.shockwaveRing);
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const motion = reducedMotion ? 0.2 : 1.0;

    // 1. Floating mirror forest slow oscillation
    for (let i = 0; i < this.mirrorSeeds.length; i++) {
      const s = this.mirrorSeeds[i];
      this.dummy.position.set(
        s.pos.x,
        s.pos.y + Math.sin(t * s.speed + s.phase) * 0.45 * motion,
        s.pos.z
      );
      this.dummy.rotation.set(
        s.rot.x,
        s.rot.y + t * s.speed * 0.14 * motion,
        s.rot.z
      );
      this.dummy.scale.copy(s.scale);
      this.dummy.updateMatrix();
      this.floatingMirrors.setMatrixAt(i, this.dummy.matrix);
    }
    this.floatingMirrors.instanceMatrix.needsUpdate = true;

    // 2. Distant monoliths glow richer when restored
    this.distantMonoliths.forEach((m, idx) => {
      m.stripMat.emissiveIntensity =
        0.25 + this.restorationAmount * (1.8 + 0.35 * Math.sin(t * 2 + idx));
    });

    // 3. Central circular mirror shader (broken silhouette -> open -> Chapter 02 ocean portal!)
    this.portalMat.uniforms.uTime.value = t;
    this.portalMat.uniforms.uMouseX.value = this.mouseX;
    this.portalMat.uniforms.uSilhouette.value = Math.max(0, 1 - this.shatterAmount * 1.4);
    this.portalMat.uniforms.uOceanReveal.value = this.restorationAmount;
    this.centralRingMat.emissiveIntensity =
      0.35 + this.shatterAmount * 0.5 + this.restorationAmount * 1.4;

    // 4. Orbiting mirror shards
    const centerPos = new THREE.Vector3(0, 3.8, -10.5);
    this.facets.forEach((f) => {
      f.shaderMat.uniforms.uTime.value = t;
      const isHovered = this.hoveredFacet === f.id;
      const isSelected = this.selectedFacet === f.id;
      const isVisited = this.visitedFacets.has(f.id);
      const targetHover = isHovered || isSelected ? 1.0 : 0.0;
      f.shaderMat.uniforms.uHovered.value = THREE.MathUtils.lerp(
        f.shaderMat.uniforms.uHovered.value,
        targetHover,
        dt * 8
      );
      f.shaderMat.uniforms.uVisited.value = isVisited ? 1.0 : 0.0;

      const appear = Math.min(1, this.shatterAmount * 1.15);
      const converge = Math.min(1, this.assembleAmount * 1.35);
      f.group.visible = appear > 0.02 && converge < 0.78;

      if (f.group.visible) {
        const hoverPop = isHovered || isSelected ? 0.25 : 0;
        const bobY = Math.sin(t * 0.85 + f.basePhase) * 0.14 * motion;
        const dest = f.orbitPos.clone().add(new THREE.Vector3(0, bobY + hoverPop * 0.2, hoverPop));
        const pos = new THREE.Vector3().lerpVectors(centerPos, dest, appear);
        pos.lerp(new THREE.Vector3(0, 3.8, -9.8), converge);
        f.group.position.copy(pos);
        f.group.rotation.y = f.orbitRotY + Math.sin(t * 0.4 + f.basePhase) * 0.06 * motion;
        const sc = appear * (1 - converge * 0.92) * (isSelected ? 1.12 : isHovered ? 1.06 : 1.0);
        f.group.scale.setScalar(Math.max(0.01, sc));

        // Activate micro-environment more intensely when hovered/selected
        const speed = (isHovered || isSelected ? 2.4 : 0.55) * motion;
        f.microGroup.rotation.y += dt * speed * 0.7;
        f.microGroup.rotation.x = Math.sin(t * 0.7 + f.basePhase) * 0.18;
        f.microGroup.scale.setScalar(
          THREE.MathUtils.lerp(f.microGroup.scale.x, isHovered || isSelected ? 1.25 : 0.78, dt * 6)
        );
      }
    });

    // 5. Connection energy arcs between related skill mirrors
    this.arcLines.forEach((a) => {
      const fa = this.facets.find((x) => x.id === a.from);
      const fb = this.facets.find((x) => x.id === a.to);
      if (!fa || !fb) return;
      const active =
        this.hoveredFacet === a.from ||
        this.hoveredFacet === a.to ||
        this.selectedFacet === a.from ||
        this.selectedFacet === a.to;
      const mid = new THREE.Vector3()
        .addVectors(fa.group.position, fb.group.position)
        .multiplyScalar(0.5);
      mid.y += 0.65;
      const attr = a.line.geometry.getAttribute("position") as THREE.BufferAttribute;
      attr.setXYZ(0, fa.group.position.x, fa.group.position.y, fa.group.position.z);
      attr.setXYZ(1, mid.x, mid.y, mid.z);
      attr.setXYZ(2, fb.group.position.x, fb.group.position.y, fb.group.position.z);
      attr.needsUpdate = true;
      (a.line.material as THREE.LineBasicMaterial).opacity =
        this.shatterAmount * (1 - this.assembleAmount) * (active ? 0.85 : 0.14);
    });

    // 6. Assembled Identity Core — hovers heroically ABOVE the ocean portal so nothing blocks Chapter 02!
    const coreVis = this.assembleAmount > 0.12;
    this.coreGroup.visible = coreVis;
    if (coreVis) {
      const sc = THREE.MathUtils.smoothstep(this.assembleAmount, 0.12, 0.9);
      this.coreGroup.position.set(
        0,
        THREE.MathUtils.lerp(3.8, 6.25, this.restorationAmount) + Math.sin(t * 1.5) * 0.12 * motion,
        -9.4 + this.restorationAmount * 1.4
      );
      this.coreGroup.scale.setScalar(Math.max(0.01, sc * 1.05));
      this.coreGroup.rotation.y += dt * 0.65 * motion;
      this.coreRings[0].rotation.x = t * 1.1;
      this.coreRings[1].rotation.y = -t * 0.9;
      this.coreRings[2].rotation.z = t * 0.75;
    }

    // 7. Expanding floor restoration shockwave
    if (this.shockwaveProgress > 0 && this.shockwaveProgress < 1) {
      const radius = 0.5 + this.shockwaveProgress * 55;
      this.shockwaveRing.scale.setScalar(radius);
      this.shockwaveMat.opacity = (1 - this.shockwaveProgress) * 0.75;
      this.shockwaveRing.visible = true;
    } else {
      this.shockwaveRing.visible = false;
    }
  }

  public dispose(): void {
    this.reflector.dispose?.();
    this.disposables.forEach((d) => d.dispose());
  }
}
