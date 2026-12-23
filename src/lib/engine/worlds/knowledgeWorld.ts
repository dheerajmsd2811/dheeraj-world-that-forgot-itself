import * as THREE from "three";

/**
 * Chapter 04 — The World Without Gravity (Knowledge Core · #22d3ee)
 * Floating upside-down libraries, orbiting luminous books, 3-axis Escher staircases,
 * central gravitational sphere, and verified BSc UX Design & Development chamber.
 */
export class KnowledgeWorld {
  readonly root = new THREE.Group();
  readonly chamberHitMeshes: { id: "bsc" | "cert-slot"; label: string; mesh: THREE.Mesh }[] = [];
  public gravityRestored = false;
  public restoreAmount = 0;
  public hoveredId: string | null = null;

  private books: { mesh: THREE.Mesh; radius: number; y: number; speed: number; phase: number }[] = [];
  private stairs: { group: THREE.Group; startY: number; rotZ: number; phase: number }[] = [];
  private sphereGroup = new THREE.Group();
  private sphereRings: THREE.Mesh[] = [];
  private disposables: { dispose: () => void }[] = [];

  constructor() {
    this.buildLights();
    this.buildCentralSphereAndChambers();
    this.buildImpossibleStaircases();
    this.buildOrbitingBooksAndLibraries();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.root.add(new THREE.HemisphereLight(0x4ef0ff, 0x101c38, 1.4));
    const key = new THREE.DirectionalLight(0xa6f9ff, 2.0);
    key.position.set(10, 14, 10);
    this.root.add(key);
    const pt = new THREE.PointLight(0x22d3ee, 8.5, 28, 1.2);
    pt.position.set(0, 3.6, -7.2);
    this.root.add(pt);
  }

  private buildCentralSphereAndChambers(): void {
    this.sphereGroup.position.set(0, 3.8, -7.2);
    const core = new THREE.Mesh(
      this.track(new THREE.IcosahedronGeometry(1.1, 1)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xc2fbff,
          emissive: 0x22d3ee,
          emissiveIntensity: 1.35,
          roughness: 0.12,
          metalness: 0.8,
          wireframe: true,
        })
      )
    );
    this.sphereGroup.add(core);

    const ringMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x7ef3ff,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.1,
        metalness: 0.9,
      })
    );
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(1.65 + i * 0.45, 0.04, 10, 48)),
        ringMat
      );
      this.sphereGroup.add(r);
      this.sphereRings.push(r);
    }
    this.root.add(this.sphereGroup);

    // Verified Degree Chamber (left) + Editable Certifications Slot (right)
    const chamberMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x162c44,
        emissive: 0x0f5d6e,
        emissiveIntensity: 0.5,
        roughness: 0.25,
        metalness: 0.82,
      })
    );
    const bscMesh = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(2.3, 2.8, 1.4)),
      chamberMat
    );
    bscMesh.position.set(-4.6, 3.0, -5.2);
    bscMesh.userData.chamberId = "bsc";
    this.root.add(bscMesh);
    this.chamberHitMeshes.push({
      id: "bsc",
      label: "BSc UX Design & Development",
      mesh: bscMesh,
    });

    const certMesh = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(2.1, 2.5, 1.2)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x182538,
          emissive: 0x3b4e78,
          emissiveIntensity: 0.35,
          roughness: 0.3,
          metalness: 0.82,
          wireframe: true,
        })
      )
    );
    certMesh.position.set(4.6, 3.0, -5.2);
    certMesh.userData.chamberId = "cert-slot";
    this.root.add(certMesh);
    this.chamberHitMeshes.push({
      id: "cert-slot",
      label: "Certifications Slot (Editable)",
      mesh: certMesh,
    });
  }

  private buildImpossibleStaircases(): void {
    const stepMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xdceeff,
        emissive: 0x185c75,
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.65,
      })
    );
    const configs = [
      { x: 0, startY: -1.8, z: -1.8, rotZ: 0.14 },
      { x: -6.5, startY: 7.2, z: -11.5, rotZ: Math.PI * 0.5 },
      { x: 6.5, startY: 6.4, z: -11.5, rotZ: -Math.PI * 0.5 },
      { x: 0, startY: 9.2, z: -14.0, rotZ: Math.PI },
    ];
    configs.forEach((cfg, idx) => {
      const g = new THREE.Group();
      for (let s = 0; s < 10; s++) {
        const step = new THREE.Mesh(
          this.track(new THREE.BoxGeometry(2.2, 0.18, 0.56)),
          stepMat
        );
        step.position.set(0, s * 0.34, -s * 0.58);
        g.add(step);
      }
      g.position.set(cfg.x, cfg.startY, cfg.z);
      g.rotation.z = cfg.rotZ;
      this.root.add(g);
      this.stairs.push({ group: g, startY: cfg.startY, rotZ: cfg.rotZ, phase: idx * 1.3 });
    });
  }

  private buildOrbitingBooksAndLibraries(): void {
    const bookGeo = this.track(new THREE.BoxGeometry(0.45, 0.62, 0.12));
    const bookMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xe6f8ff,
        emissive: 0x1ea8c4,
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.4,
      })
    );
    for (let i = 0; i < 64; i++) {
      const m = new THREE.Mesh(bookGeo, bookMat);
      this.root.add(m);
      this.books.push({
        mesh: m,
        radius: 3.4 + Math.random() * 8.5,
        y: -1.0 + Math.random() * 9.5,
        speed: 0.16 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Floating upside-down shelf monoliths framing background
    const shelfMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x101c30,
        roughness: 0.45,
        metalness: 0.72,
      })
    );
    [
      [-11, 6.5, -18],
      [11, 7.2, -19],
      [-15, 0.5, -12],
      [15, 1.5, -13],
    ].forEach(([x, y, z]) => {
      const s = new THREE.Mesh(this.track(new THREE.BoxGeometry(3.2, 8.5, 1.4)), shelfMat);
      s.position.set(x, y, z);
      this.root.add(s);
    });
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const m = reducedMotion ? 0.2 : 1.0;
    this.restoreAmount = THREE.MathUtils.lerp(
      this.restoreAmount,
      this.gravityRestored ? 1 : 0,
      dt * 1.8
    );

    this.sphereRings[0].rotation.x = t * 0.75 * m;
    this.sphereRings[1].rotation.y = -t * 0.65 * m;
    this.sphereRings[2].rotation.z = t * 0.5 * m;

    // Restoring gravity levels staircases into aligned bridges!
    this.stairs.forEach((st, idx) => {
      const targetY = idx === 0 ? -0.6 : -0.4 + idx * 0.3;
      st.group.position.y = THREE.MathUtils.lerp(
        st.startY + Math.sin(t * 0.45 + st.phase) * 0.35 * m,
        targetY,
        this.restoreAmount
      );
      st.group.rotation.z = THREE.MathUtils.lerp(st.rotZ, 0, this.restoreAmount);
    });

    this.books.forEach((b) => {
      const a = t * b.speed * m + b.phase;
      const targetY = THREE.MathUtils.lerp(
        b.y + Math.sin(t * 0.9 + b.phase) * 0.45 * m,
        0.2 + (b.phase % 1.4),
        this.restoreAmount
      );
      b.mesh.position.set(Math.cos(a) * b.radius, targetY, -7.2 + Math.sin(a) * b.radius * 0.72);
      b.mesh.rotation.set(a * 0.7, a, 0.3);
    });

    this.chamberHitMeshes.forEach((c) => {
      const hovered = this.hoveredId === c.id;
      c.mesh.rotation.y = Math.sin(t * 0.45 + (c.id === "bsc" ? 0 : 2)) * 0.14;
      c.mesh.scale.setScalar(THREE.MathUtils.lerp(c.mesh.scale.x, hovered ? 1.12 : 1.0, dt * 6));
    });
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
