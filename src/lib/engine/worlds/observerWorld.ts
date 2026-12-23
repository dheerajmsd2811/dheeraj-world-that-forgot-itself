import * as THREE from "three";
import { FRAGMENTS } from "@/data/story";

/**
 * Chapter 07 — The Observer (Final Reality Core · #fff1c9)
 * Fractured basalt plain, towering faceted dark mirror monolith with pulsing inner slit,
 * and 7 orbital fragment sockets that ignite as all recovered cores unite!
 */
export class ObserverWorld {
  readonly root = new THREE.Group();
  public placedCount = 0; // 0..7 placed in central structure
  public activated = false;
  public activateAmount = 0;

  private monolithGroup = new THREE.Group();
  private obsRings: THREE.Mesh[] = [];
  private socketCores: { orb: THREE.Mesh; ring: THREE.Mesh; color: THREE.Color }[] = [];
  private waveSphere!: THREE.Mesh;
  private disposables: { dispose: () => void }[] = [];

  constructor() {
    this.buildLights();
    this.buildFracturedPlain();
    this.buildMonolith();
    this.buildSevenSockets();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.root.add(new THREE.HemisphereLight(0xfff1c9, 0x0c0d16, 1.1));
    const key = new THREE.DirectionalLight(0xfff4d4, 2.1);
    key.position.set(10, 18, 12);
    this.root.add(key);
    const rim = new THREE.DirectionalLight(0x88b4ff, 1.2);
    rim.position.set(-14, 6, -12);
    this.root.add(rim);
  }

  private buildFracturedPlain(): void {
    const slabMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x10131d,
        roughness: 0.35,
        metalness: 0.78,
        flatShading: true,
      })
    );
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const dist = 3.5 + (i % 4) * 4.2;
      const slab = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(2.6 + (i % 3) * 0.8, 0.35, 2.4)),
        slabMat
      );
      slab.position.set(Math.cos(a) * dist, -1.6 + Math.sin(i * 1.9) * 0.45, -6.5 + Math.sin(a) * dist * 0.75);
      slab.rotation.set(Math.sin(i) * 0.08, a, Math.cos(i) * 0.08);
      this.root.add(slab);
    }
  }

  private buildMonolith(): void {
    this.monolithGroup.position.set(0, 4.2, -13.5);
    const body = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.45, 2.2, 13.5, 4)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x090b12,
          roughness: 0.06,
          metalness: 0.98,
        })
      )
    );
    body.rotation.y = Math.PI * 0.25;
    this.monolithGroup.add(body);

    const slit = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.22, 7.6, 2.6)),
      this.track(new THREE.MeshBasicMaterial({ color: 0xfff5d4 }))
    );
    slit.position.y = 0.8;
    this.monolithGroup.add(slit);

    const ringMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xfff1c9,
        emissive: 0xffd27a,
        emissiveIntensity: 1.0,
        metalness: 0.92,
      })
    );
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(3.2 + i * 0.95, 0.04, 12, 64)),
        ringMat
      );
      r.position.y = 1.2;
      this.monolithGroup.add(r);
      this.obsRings.push(r);
    }
    this.root.add(this.monolithGroup);

    this.waveSphere = new THREE.Mesh(
      this.track(new THREE.SphereGeometry(1, 24, 16)),
      this.track(
        new THREE.MeshBasicMaterial({
          color: 0xfff2c2,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
        })
      )
    );
    this.waveSphere.position.set(0, 3.2, -6.5);
    this.root.add(this.waveSphere);
  }

  private buildSevenSockets(): void {
    FRAGMENTS.forEach((frag, idx) => {
      const a = (idx / FRAGMENTS.length) * Math.PI * 2 - Math.PI / 2;
      const rx = 4.3;
      const ry = 2.05;
      const color = new THREE.Color(frag.color);
      const x = Math.cos(a) * rx;
      const y = 3.0 + Math.sin(a) * ry;
      const z = -5.8;

      const ring = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(0.55, 0.032, 10, 36)),
        this.track(
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.35,
          })
        )
      );
      ring.position.set(x, y, z);
      this.root.add(ring);

      const orb = new THREE.Mesh(
        this.track(new THREE.OctahedronGeometry(0.36, 0)),
        this.track(
          new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 1.8,
            roughness: 0.1,
            metalness: 0.85,
            flatShading: true,
          })
        )
      );
      orb.position.set(x, y, z);
      orb.visible = false;
      this.root.add(orb);

      this.socketCores.push({ orb, ring, color });
    });
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const m = reducedMotion ? 0.2 : 1.0;
    this.activateAmount = THREE.MathUtils.lerp(
      this.activateAmount,
      this.activated ? 1 : 0,
      dt * 1.4
    );

    // Observer gently glides aside as Final Reality activates!
    this.monolithGroup.position.x = THREE.MathUtils.lerp(0, -4.8, this.activateAmount);
    this.obsRings[0].rotation.x = t * 0.55 * m;
    this.obsRings[1].rotation.y = -t * 0.48 * m;
    this.obsRings[2].rotation.z = t * 0.35 * m;

    this.socketCores.forEach((sc, idx) => {
      const lit = idx < this.placedCount;
      sc.orb.visible = lit;
      sc.orb.rotation.y += dt * 1.2 * m;
      sc.orb.scale.setScalar(lit ? 1 + this.activateAmount * 0.35 : 0.01);
      (sc.ring.material as THREE.MeshBasicMaterial).opacity = lit ? 0.95 : 0.25;
    });

    if (this.activated && this.activateAmount > 0.05 && this.activateAmount < 0.96) {
      this.waveSphere.scale.setScalar(1 + this.activateAmount * 36);
      (this.waveSphere.material as THREE.MeshBasicMaterial).opacity =
        (1 - this.activateAmount) * 0.48;
    } else {
      (this.waveSphere.material as THREE.MeshBasicMaterial).opacity = 0;
    }
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
