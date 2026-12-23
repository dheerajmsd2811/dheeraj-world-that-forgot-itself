import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { FRAGMENTS } from "@/data/story";
import { OCEAN_CEILING_FRAG, WINDOW_DISTORT_VERT } from "../shaders";

/**
 * Chapter 08 — The Reconstruction (Sunrise Finale & Contact Doorway)
 * Unifies recognisable miniature landmarks from ALL previous worlds in one
 * radiant sunrise landscape, with all 7 fragment cores orbiting the central spire!
 */
export class ReconstructionWorld {
  readonly root = new THREE.Group();
  public messageBeamProgress = 0;

  private reflector!: Reflector;
  private oceanMat!: THREE.ShaderMaterial;
  private orbitingCores: THREE.Mesh[] = [];
  private contactBeam!: THREE.Mesh;
  private clockRing!: THREE.Mesh;
  private disposables: { dispose: () => void }[] = [];

  constructor() {
    this.buildLights();
    this.buildBasinAndOcean();
    this.buildReconstructedLandmarks();
    this.buildAllSevenCores();
    this.buildContactDoorway();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.root.add(new THREE.HemisphereLight(0xffcb8c, 0x1a3848, 1.65));
    const sunrise = new THREE.DirectionalLight(0xffbe7d, 2.4);
    sunrise.position.set(16, 12, -20);
    this.root.add(sunrise);
    const cool = new THREE.DirectionalLight(0x52e2ec, 1.3);
    cool.position.set(-14, 14, 10);
    this.root.add(cool);
  }

  private buildBasinAndOcean(): void {
    // Reflection World obsidian mirror basin restored!
    this.reflector = new Reflector(this.track(new THREE.CircleGeometry(105, 56)), {
      clipBias: 0.003,
      textureWidth: 512,
      textureHeight: 512,
      color: 0x3b4860,
    });
    this.reflector.rotation.x = -Math.PI / 2;
    this.reflector.position.y = -0.2;
    this.root.add(this.reflector);

    // Settled sunlit turquoise sea ring around outer horizon!
    this.oceanMat = this.track(
      new THREE.ShaderMaterial({
        vertexShader: WINDOW_DISTORT_VERT,
        fragmentShader: OCEAN_CEILING_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color(0x0c4f78) },
          uCrest: { value: new THREE.Color(0x28d6da) },
          uOpacity: { value: 0.65 },
        },
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    const sea = new THREE.Mesh(this.track(new THREE.PlaneGeometry(160, 160)), this.oceanMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.14;
    this.root.add(sea);
  }

  private buildReconstructedLandmarks(): void {
    // 1. Central Creation-Mirror Unity Ring
    const unityRing = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(3.4, 0.14, 14, 64)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xfff0c9,
          emissive: 0xffa85c,
          emissiveIntensity: 0.85,
          metalness: 0.92,
          roughness: 0.15,
        })
      )
    );
    unityRing.position.set(0, 3.8, -11.5);
    this.root.add(unityRing);

    // 2. Clock Tower amber rotating gear ring (CH.03 echo)
    this.clockRing = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(4.4, 0.08, 8, 24)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xf5a524,
          emissive: 0xd98018,
          emissiveIntensity: 0.75,
          metalness: 0.9,
        })
      )
    );
    this.clockRing.position.set(0, 3.8, -11.8);
    this.root.add(this.clockRing);

    // 3. Connected Creation islands with luminous bridges (CH.02 echo)
    const islandMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x20324a, roughness: 0.55, flatShading: true })
    );
    const bridgeMat = this.track(
      new THREE.MeshBasicMaterial({ color: 0x7ce6ff, transparent: true, opacity: 0.65 })
    );
    [
      [-7.8, 1.4, -8.5],
      [7.8, 1.6, -8.5],
      [-5.2, 0.6, -5.0],
      [5.2, 0.6, -5.0],
    ].forEach(([x, y, z]) => {
      const cone = new THREE.Mesh(this.track(new THREE.ConeGeometry(1.4, 2.2, 7)), islandMat);
      cone.rotation.x = Math.PI;
      cone.position.set(x, y - 1.1, z);
      this.root.add(cone);

      const bridge = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.14, 0.08, 6.2)), bridgeMat);
      bridge.position.set(x * 0.52, y * 0.55, (z - 11.5) * 0.5);
      bridge.lookAt(0, 1.2, -11.5);
      this.root.add(bridge);
    });

    // 4. Magenta Amphitheatre Arc (CH.05 echo)
    const amph = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(6.8, 0.16, 8, 48, Math.PI)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xf472b6,
          emissive: 0xec4899,
          emissiveIntensity: 0.7,
        })
      )
    );
    amph.rotation.x = Math.PI / 2;
    amph.position.set(0, 0.25, -9.5);
    this.root.add(amph);

    // 5. Emerald Memory Vault spires (CH.06 echo) + Knowledge Stairway (CH.04 echo)
    const emeraldMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x16382b, emissive: 0x22c55e, emissiveIntensity: 0.65 })
    );
    for (const sx of [-11.5, 11.5]) {
      const spire = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.2, 9.5, 1.2)), emeraldMat);
      spire.position.set(sx, 4.4, -15.5);
      this.root.add(spire);
    }

    const cyanMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0xd0fbff, emissive: 0x22d3ee, emissiveIntensity: 0.55 })
    );
    for (let s = 0; s < 8; s++) {
      const step = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.8, 0.12, 0.42)), cyanMat);
      step.position.set(0, s * 0.18, -2.5 - s * 0.65);
      this.root.add(step);
    }
  }

  private buildAllSevenCores(): void {
    FRAGMENTS.forEach((frag) => {
      const orb = new THREE.Mesh(
        this.track(new THREE.OctahedronGeometry(0.42, 0)),
        this.track(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(frag.color),
            emissive: new THREE.Color(frag.color),
            emissiveIntensity: 1.65,
            roughness: 0.1,
            metalness: 0.85,
            flatShading: true,
          })
        )
      );
      this.root.add(orb);
      this.orbitingCores.push(orb);
    });
  }

  private buildContactDoorway(): void {
    this.contactBeam = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.18, 0.08, 42, 16)),
      this.track(
        new THREE.MeshBasicMaterial({
          color: 0xfff3c4,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    this.contactBeam.rotation.x = Math.PI / 2;
    this.contactBeam.position.set(0, 3.8, -22);
    this.root.add(this.contactBeam);
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const m = reducedMotion ? 0.2 : 1.0;
    this.oceanMat.uniforms.uTime.value = t;
    this.clockRing.rotation.z -= dt * 0.24 * m;

    this.orbitingCores.forEach((orb, idx) => {
      const a = t * 0.42 * m + (idx / this.orbitingCores.length) * Math.PI * 2;
      orb.position.set(
        Math.cos(a) * 3.9,
        3.8 + Math.sin(a * 1.5) * 1.6,
        -11.5 + Math.sin(a) * 1.9
      );
      orb.rotation.y += dt * 1.1 * m;
    });

    if (this.messageBeamProgress > 0 && this.messageBeamProgress < 1) {
      this.messageBeamProgress = Math.min(1, this.messageBeamProgress + dt * 0.55);
      (this.contactBeam.material as THREE.MeshBasicMaterial).opacity =
        Math.sin(this.messageBeamProgress * Math.PI) * 0.92;
      this.contactBeam.position.z = THREE.MathUtils.lerp(-2, -32, this.messageBeamProgress);
    } else {
      (this.contactBeam.material as THREE.MeshBasicMaterial).opacity = 0;
    }
  }

  public dispose(): void {
    this.reflector.dispose?.();
    this.disposables.forEach((d) => d.dispose());
  }
}
