import * as THREE from "three";
import { PROJECTS, ProjectItem } from "@/data/projects";
import { OCEAN_CEILING_FRAG, WINDOW_DISTORT_VERT } from "../shaders";

export interface CreationMonument {
  project: ProjectItem;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  basePos: THREE.Vector3;
  energyLine: THREE.Line;
  ring: THREE.Mesh;
  phase: number;
}

/**
 * Chapter 02 — The World of Creation (Creation Core · #38a8ff)
 * Upside-down turquoise ocean overhead, upward waterfalls, and 12 distinct
 * floating architectural project monuments wired into a central glowing hub.
 */
export class CreationWorld {
  readonly root = new THREE.Group();
  readonly monuments: CreationMonument[] = [];
  public visitedIds = new Set<string>();
  public hoveredId: string | null = null;
  public selectedId: string | null = null;
  public restoredAmount = 0;

  private oceanMat!: THREE.ShaderMaterial;
  private waterfalls: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];
  private hubRings: THREE.Mesh[] = [];
  private coreMesh!: THREE.Mesh;
  private disposables: { dispose: () => void }[] = [];

  constructor() {
    this.buildLights();
    this.buildUpsideDownOcean();
    this.buildCentralHub();
    this.buildProjectMonuments();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.root.add(new THREE.HemisphereLight(0x52e2ff, 0x16243d, 1.4));
    const sun = new THREE.DirectionalLight(0xaeeeff, 2.2);
    sun.position.set(14, 18, 12);
    this.root.add(sun);
    const warmRim = new THREE.DirectionalLight(0xffa96b, 1.2);
    warmRim.position.set(-16, -4, -14);
    this.root.add(warmRim);
    const hubPt = new THREE.PointLight(0x38a8ff, 8, 32, 1.2);
    hubPt.position.set(0, 3.2, -5.5);
    this.root.add(hubPt);
  }

  private buildUpsideDownOcean(): void {
    this.oceanMat = this.track(
      new THREE.ShaderMaterial({
        vertexShader: WINDOW_DISTORT_VERT,
        fragmentShader: OCEAN_CEILING_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color(0x053a5c) },
          uCrest: { value: new THREE.Color(0x16c8d8) },
          uOpacity: { value: 0.92 },
        },
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    const ceiling = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(130, 130)),
      this.oceanMat
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 13.5, -10);
    this.root.add(ceiling);

    // Subtle deep water horizon floor far below
    const abyss = new THREE.Mesh(
      this.track(new THREE.CircleGeometry(100, 48)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x091628,
          roughness: 0.14,
          metalness: 0.88,
        })
      )
    );
    abyss.rotation.x = -Math.PI / 2;
    abyss.position.set(0, -6.5, -8);
    this.root.add(abyss);
  }

  private buildCentralHub(): void {
    const hub = new THREE.Group();
    hub.position.set(0, 2.6, -5.5);

    const stoneMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1e2c44,
        roughness: 0.35,
        metalness: 0.72,
      })
    );
    const platform = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(3.2, 1.4, 1.1, 8)),
      stoneMat
    );
    platform.position.y = -2.2;
    hub.add(platform);

    const ringMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x72d4ff,
        emissive: 0x38a8ff,
        emissiveIntensity: 1.15,
        roughness: 0.15,
        metalness: 0.92,
      })
    );
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(1.55 + i * 0.42, 0.045, 12, 56)),
        ringMat
      );
      hub.add(r);
      this.hubRings.push(r);
    }

    this.coreMesh = new THREE.Mesh(
      this.track(new THREE.OctahedronGeometry(0.95, 0)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xc2ebff,
          emissive: 0x38a8ff,
          emissiveIntensity: 1.35,
          roughness: 0.08,
          metalness: 0.85,
          flatShading: true,
        })
      )
    );
    hub.add(this.coreMesh);

    this.root.add(hub);
  }

  private buildProjectMonuments(): void {
    const rockMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1a283d,
        roughness: 0.78,
        metalness: 0.25,
        flatShading: true,
      })
    );
    const waterFallMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x6ceeff,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    const hubAnchor = new THREE.Vector3(0, 2.6, -5.5);

    PROJECTS.forEach((project, idx) => {
      // Arrange in a sweeping ascending semicircle amphitheatre in front of camera
      const angle = ((idx / (PROJECTS.length - 1)) - 0.5) * Math.PI * 1.18;
      const radius = idx % 2 === 0 ? 10.6 : 14.2;
      const x = Math.sin(angle) * radius;
      const z = -5.5 + Math.cos(angle) * (radius * 0.58) * (idx % 2 === 0 ? -1 : -0.75) + 3.0;
      const y = (idx % 3) * 1.65 - 0.2;
      const basePos = new THREE.Vector3(x, y, z);

      const group = new THREE.Group();
      group.position.copy(basePos);

      // Floating island base cone (inverted mountain)
      const island = new THREE.Mesh(
        this.track(new THREE.ConeGeometry(1.15, 2.1, 7)),
        rockMat
      );
      island.rotation.x = Math.PI;
      island.position.y = -1.15;
      group.add(island);

      // Category-distinct architectural monument!
      const accent = new THREE.Color(project.accentHex);
      const monMat = this.track(
        new THREE.MeshStandardMaterial({
          color: accent,
          emissive: accent,
          emissiveIntensity: 0.35,
          roughness: 0.2,
          metalness: 0.85,
        })
      );
      let hitMesh: THREE.Mesh;
      if (project.category === "Shopify") {
        hitMesh = new THREE.Mesh(
          this.track(new THREE.CylinderGeometry(0.68, 0.82, 1.5, 6)),
          monMat
        );
        hitMesh.position.y = 0.72;
      } else if (project.category === "UI/UX & Dev") {
        hitMesh = new THREE.Mesh(
          this.track(new THREE.OctahedronGeometry(0.76, 0)),
          monMat
        );
        hitMesh.position.y = 0.95;
      } else if (project.category === "Design") {
        hitMesh = new THREE.Mesh(
          this.track(new THREE.TorusKnotGeometry(0.45, 0.14, 48, 8)),
          monMat
        );
        hitMesh.position.y = 0.95;
      } else {
        hitMesh = new THREE.Mesh(
          this.track(new THREE.BoxGeometry(0.82, 1.65, 0.82)),
          monMat
        );
        hitMesh.position.y = 0.82;
      }
      hitMesh.userData.projectId = project.id;
      group.add(hitMesh);

      const ring = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(1.05, 0.03, 10, 36)),
        this.track(
          new THREE.MeshBasicMaterial({
            color: accent,
            transparent: true,
            opacity: 0.55,
          })
        )
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.05;
      group.add(ring);

      // Upward-rising waterfall stream on every 3rd island!
      if (idx % 3 === 0) {
        const wfHeight = 13.5 - y;
        const wf = new THREE.Mesh(
          this.track(new THREE.CylinderGeometry(0.18, 0.08, wfHeight, 10, 1, true)),
          waterFallMat
        );
        wf.position.set(x, y + wfHeight / 2, z);
        this.root.add(wf);
        this.waterfalls.push({ mesh: wf, baseY: wf.position.y, phase: idx * 0.9 });
      }

      // Energy bridge line connecting monument to central Creation Mechanism hub
      const lineGeo = this.track(
        new THREE.BufferGeometry().setFromPoints([
          basePos.clone(),
          new THREE.Vector3(basePos.x * 0.5, (basePos.y + hubAnchor.y) * 0.5 - 0.8, (basePos.z + hubAnchor.z) * 0.5),
          hubAnchor.clone(),
        ])
      );
      const lineMat = this.track(
        new THREE.LineBasicMaterial({
          color: accent,
          transparent: true,
          opacity: 0.18,
        })
      );
      const energyLine = new THREE.Line(lineGeo, lineMat);
      this.root.add(energyLine);

      this.root.add(group);
      this.monuments.push({
        project,
        group,
        hitMesh,
        basePos,
        energyLine,
        ring,
        phase: idx * 0.7,
      });
    });
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const m = reducedMotion ? 0.25 : 1.0;
    this.oceanMat.uniforms.uTime.value = t;
    this.hubRings[0].rotation.x = t * 0.65 * m;
    this.hubRings[1].rotation.y = -t * 0.55 * m;
    this.hubRings[2].rotation.z = t * 0.45 * m;
    this.coreMesh.rotation.y += dt * 0.75 * m;
    this.coreMesh.scale.setScalar(1.0 + this.restoredAmount * 0.5);
    (this.coreMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
      0.85 + this.restoredAmount * 1.4;

    this.waterfalls.forEach((w) => {
      w.mesh.rotation.y = t * 0.8 * m + w.phase;
    });

    this.monuments.forEach((mon) => {
      const hovered = this.hoveredId === mon.project.id;
      const selected = this.selectedId === mon.project.id;
      const visited = this.visitedIds.has(mon.project.id);
      mon.group.position.y = mon.basePos.y + Math.sin(t * 0.8 + mon.phase) * 0.25 * m;
      mon.hitMesh.rotation.y += dt * (hovered || selected ? 1.8 : 0.45) * m;
      mon.ring.scale.setScalar(
        THREE.MathUtils.lerp(mon.ring.scale.x, hovered || selected ? 1.32 : 1.0, dt * 6)
      );
      (mon.energyLine.material as THREE.LineBasicMaterial).opacity =
        visited || hovered || selected || this.restoredAmount > 0.5 ? 0.92 : 0.16;
      (mon.hitMesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
        hovered || selected ? 1.25 : visited ? 0.75 : 0.35;
    });
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
