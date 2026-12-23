import * as THREE from "three";

/**
 * Chapter 05 — The Silent World (Connection Core · #ec4899)
 * Suspended tiered amphitheatre, silhouette audience figures, 3 interactive
 * collaboration light pillars, and sculpted 3D harmonic soundwaves blooming when restored!
 */
export class SilentWorld {
  readonly root = new THREE.Group();
  readonly pillars: { id: "communication" | "problem-solving" | "collaboration"; label: string; mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
  public soundRestored = false;
  public restoreAmount = 0;
  public hoveredId: string | null = null;

  private waveRings: THREE.Mesh[] = [];
  private connectionCore!: THREE.Mesh;
  private disposables: { dispose: () => void }[] = [];

  constructor() {
    this.buildLights();
    this.buildAmphitheatre();
    this.buildPillars();
    this.buildSoundwavesAndCore();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.root.add(new THREE.HemisphereLight(0xff72bd, 0x161224, 1.2));
    const key = new THREE.DirectionalLight(0xffd0e8, 1.8);
    key.position.set(10, 14, 10);
    this.root.add(key);
    const stagePt = new THREE.PointLight(0xec4899, 7, 26, 1.2);
    stagePt.position.set(0, 3.2, -5.5);
    this.root.add(stagePt);
  }

  private buildAmphitheatre(): void {
    const stoneMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x191722,
        roughness: 0.55,
        metalness: 0.45,
      })
    );
    // Curved tiered seating arcs
    for (let i = 0; i < 4; i++) {
      const arc = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(6.8 + i * 2.1, 0.36, 8, 48, Math.PI * 1.1)),
        stoneMat
      );
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = Math.PI * 0.95;
      arc.position.set(0, -1.2 + i * 0.9, -5.5);
      this.root.add(arc);
    }
    // Central stage plinth
    const stage = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(3.4, 3.8, 0.45, 48)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x221b2c,
          emissive: 0x451230,
          emissiveIntensity: 0.35,
          roughness: 0.28,
          metalness: 0.72,
        })
      )
    );
    stage.position.set(0, -1.2, -5.5);
    this.root.add(stage);

    // Subtle performer silhouette standing on stage
    const silMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x0b0b12, roughness: 0.2, metalness: 0.9 })
    );
    const body = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.18, 0.32, 1.45, 16)), silMat);
    body.position.set(0, -0.25, -5.5);
    const head = new THREE.Mesh(this.track(new THREE.SphereGeometry(0.2, 16, 16)), silMat);
    head.position.set(0, 0.65, -5.5);
    this.root.add(body, head);
  }

  private buildPillars(): void {
    const specs: { id: "communication" | "problem-solving" | "collaboration"; label: string; x: number; z: number; color: string }[] = [
      { id: "communication", label: "Communication", x: -4.2, z: -4.2, color: "#f472b6" },
      { id: "problem-solving", label: "Problem-Solving", x: 0, z: -7.8, color: "#ffd078" },
      { id: "collaboration", label: "Collaboration", x: 4.2, z: -4.2, color: "#38bdf8" },
    ];
    specs.forEach((sp) => {
      const mat = this.track(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(sp.color),
          emissive: new THREE.Color(sp.color),
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.85,
        })
      );
      const mesh = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.32, 0.45, 3.6, 12)), mat);
      mesh.position.set(sp.x, 0.8, sp.z);
      mesh.userData.pillarId = sp.id;
      this.root.add(mesh);
      this.pillars.push({ id: sp.id, label: sp.label, mesh, mat });
    });
  }

  private buildSoundwavesAndCore(): void {
    for (let i = 0; i < 6; i++) {
      const r = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(1.6 + i * 1.15, 0.045, 10, 64)),
        this.track(
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xec4899 : 0xffc078,
            transparent: true,
            opacity: 0.14,
            blending: THREE.AdditiveBlending,
          })
        )
      );
      r.position.set(0, 1.4, -5.5);
      this.root.add(r);
      this.waveRings.push(r);
    }

    this.connectionCore = new THREE.Mesh(
      this.track(new THREE.DodecahedronGeometry(0.75, 0)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xffd2eb,
          emissive: 0xec4899,
          emissiveIntensity: 1.6,
          roughness: 0.1,
          metalness: 0.85,
          flatShading: true,
        })
      )
    );
    this.connectionCore.position.set(0, 3.2, -5.5);
    this.connectionCore.visible = false;
    this.root.add(this.connectionCore);
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const m = reducedMotion ? 0.25 : 1.0;
    this.restoreAmount = THREE.MathUtils.lerp(
      this.restoreAmount,
      this.soundRestored ? 1 : 0,
      dt * 1.8
    );

    this.waveRings.forEach((r, idx) => {
      const wave = 1 + Math.sin(t * (1.2 + this.restoreAmount * 2.2) - idx * 0.65) * (0.06 + this.restoreAmount * 0.18) * m;
      r.scale.setScalar(wave);
      r.rotation.x = Math.sin(t * 0.4 + idx) * (0.25 + this.restoreAmount * 0.4);
      (r.material as THREE.MeshBasicMaterial).opacity =
        0.08 + this.restoreAmount * (0.58 - idx * 0.05);
    });

    this.connectionCore.visible = this.restoreAmount > 0.2;
    this.connectionCore.rotation.y += dt * 0.9 * m;
    this.connectionCore.scale.setScalar(Math.max(0.01, this.restoreAmount * 1.1));

    this.pillars.forEach((p) => {
      const active = this.hoveredId === p.id;
      p.mat.emissiveIntensity = active ? 2.0 : 0.45 + this.restoreAmount * 1.0;
      p.mesh.scale.setScalar(THREE.MathUtils.lerp(p.mesh.scale.x, active ? 1.12 : 1.0, dt * 6));
    });
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
