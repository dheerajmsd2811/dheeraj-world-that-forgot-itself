import * as THREE from "three";
import { EXPERIENCE, ExperienceItem } from "@/data/experience";
import { ProceduralTextures } from "../textures";

export interface TimelineStation {
  item: ExperienceItem;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  pos: THREE.Vector3;
  lampMat: THREE.MeshStandardMaterial;
}

/**
 * Chapter 03 — The Collapsed Timeline (Time Core · #f5a524)
 * Giant clock tower, mountain ranges of interlocking brass gears, aerial railway,
 * moving kinetic train, and 4 physical career stations matching Dheeraj's live verified roles.
 */
export class TimelineWorld {
  readonly root = new THREE.Group();
  readonly stations: TimelineStation[] = [];
  public visitedIds = new Set<string>();
  public hoveredId: string | null = null;
  public selectedId: string | null = null;
  public repaired = false;
  public repairAmount = 0;

  private mountainGears: { mesh: THREE.Mesh; speed: number }[] = [];
  private hourHand!: THREE.Object3D;
  private minuteHand!: THREE.Object3D;
  private secondHand!: THREE.Object3D;
  private centralGear!: THREE.Mesh;
  private trainGroup = new THREE.Group();
  private railCurve!: THREE.CatmullRomCurve3;
  private timeCoreMesh!: THREE.Mesh;
  private clockAngle = 0;
  private disposables: { dispose: () => void }[] = [];

  constructor(private textures: ProceduralTextures) {
    this.buildLights();
    this.buildClockTower();
    this.buildGearMountains();
    this.buildAerialRailwayAndStations();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.root.add(new THREE.HemisphereLight(0xffb55a, 0x1a1e2e, 1.35));
    const sun = new THREE.DirectionalLight(0xffc97a, 2.3);
    sun.position.set(16, 18, 10);
    this.root.add(sun);
    const cool = new THREE.DirectionalLight(0x5288b8, 1.1);
    cool.position.set(-14, 10, -16);
    this.root.add(cool);
    const pt = new THREE.PointLight(0xf5a524, 9, 28, 1.2);
    pt.position.set(0, 5.2, -10.0);
    this.root.add(pt);
  }

  private buildClockTower(): void {
    const tower = new THREE.Group();
    tower.position.set(0, 4.8, -11.5);

    const brassMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xd9a152,
        roughness: 0.28,
        metalness: 0.9,
      })
    );
    const stoneMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1d1c24,
        roughness: 0.65,
        metalness: 0.4,
      })
    );

    const spire = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(5.6, 18, 3.2)),
      stoneMat
    );
    spire.position.set(0, -1.5, -2.0);
    tower.add(spire);

    const ring = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(3.8, 0.24, 16, 64)),
      brassMat
    );
    tower.add(ring);

    const dial = new THREE.Mesh(
      this.track(new THREE.CircleGeometry(3.65, 64)),
      this.track(
        new THREE.MeshStandardMaterial({
          map: this.textures.clockDial,
          emissive: 0x4d3110,
          emissiveIntensity: 0.4,
          roughness: 0.3,
        })
      )
    );
    dial.position.z = 0.08;
    tower.add(dial);

    // Hands run erratically backwards until gear is restored!
    const handMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xffd088,
        emissive: 0xb86f18,
        emissiveIntensity: 0.55,
        metalness: 0.85,
      })
    );
    this.hourHand = new THREE.Group();
    const hm = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.18, 1.85, 0.08)), handMat);
    hm.position.y = 0.82;
    this.hourHand.add(hm);
    this.hourHand.position.z = 0.22;
    tower.add(this.hourHand);

    this.minuteHand = new THREE.Group();
    const mm = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.12, 2.75, 0.08)), handMat);
    mm.position.y = 1.25;
    this.minuteHand.add(mm);
    this.minuteHand.position.z = 0.3;
    tower.add(this.minuteHand);

    this.secondHand = new THREE.Group();
    const sm = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.06, 3.05, 0.06)),
      this.track(new THREE.MeshBasicMaterial({ color: 0x62e6ff }))
    );
    sm.position.y = 1.38;
    this.secondHand.add(sm);
    this.secondHand.position.z = 0.38;
    tower.add(this.secondHand);

    // Missing Central Gear (flies into socket when repaired!)
    this.centralGear = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(0.85, 0.22, 8, 12)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xf5a524,
          emissive: 0xf5a524,
          emissiveIntensity: 1.25,
          metalness: 0.9,
          roughness: 0.2,
        })
      )
    );
    this.centralGear.position.set(0, -1.6, 4.5);
    tower.add(this.centralGear);

    // Time Core emerging from center once stabilized
    this.timeCoreMesh = new THREE.Mesh(
      this.track(new THREE.OctahedronGeometry(0.72, 0)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xffe4ad,
          emissive: 0xf5a524,
          emissiveIntensity: 1.8,
          roughness: 0.1,
          metalness: 0.85,
          flatShading: true,
        })
      )
    );
    this.timeCoreMesh.position.set(0, 4.6, 1.2);
    this.timeCoreMesh.visible = false;
    tower.add(this.timeCoreMesh);

    this.root.add(tower);
  }

  private buildGearMountains(): void {
    const gearMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x5c4224,
        roughness: 0.38,
        metalness: 0.86,
      })
    );
    const specs: [number, number, number, number, number][] = [
      [-14, 1.2, -16, 4.8, 0.22],
      [15, 2.0, -18, 5.6, -0.18],
      [-21, 5.2, -24, 6.2, 0.14],
      [22, 6.2, -26, 6.8, -0.12],
      [-8, -1.8, -18, 3.6, -0.28],
      [9, -1.4, -19, 4.0, 0.26],
    ];
    specs.forEach(([x, y, z, r, spd]) => {
      const m = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(r, r * 0.14, 6, 16)),
        gearMat
      );
      m.position.set(x, y, z);
      this.root.add(m);
      this.mountainGears.push({ mesh: m, speed: spd });
    });

    const floor = new THREE.Mesh(
      this.track(new THREE.CircleGeometry(90, 48)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x10111a,
          roughness: 0.4,
          metalness: 0.65,
        })
      )
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.5;
    this.root.add(floor);
  }

  private buildAerialRailwayAndStations(): void {
    // 4 Career Stations matching verified live work history (oldest -> newest)
    const chronological = [...EXPERIENCE].reverse();
    const positions = [
      new THREE.Vector3(-8.2, 0.6, -1.5),
      new THREE.Vector3(-3.0, 1.4, -4.6),
      new THREE.Vector3(3.0, 1.8, -4.6),
      new THREE.Vector3(8.2, 2.6, -1.5),
    ];

    this.railCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-12.5, 0.4, 2.0),
        ...positions,
        new THREE.Vector3(12.5, 2.8, 2.0),
      ],
      false
    );
    const railTube = new THREE.Mesh(
      this.track(new THREE.TubeGeometry(this.railCurve, 64, 0.08, 8, false)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xf5a524,
          emissive: 0x804c10,
          emissiveIntensity: 0.6,
          metalness: 0.9,
          roughness: 0.25,
        })
      )
    );
    this.root.add(railTube);

    // Moving kinetic brass train car gliding along the aerial rail!
    const carMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1b2030,
        emissive: 0x6b4512,
        emissiveIntensity: 0.5,
        metalness: 0.85,
        roughness: 0.25,
      })
    );
    const car = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.6, 0.55, 0.65)),
      carMat
    );
    const glowWin = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.2, 0.16, 0.68)),
      this.track(new THREE.MeshBasicMaterial({ color: 0xffd078 }))
    );
    glowWin.position.y = 0.06;
    this.trainGroup.add(car, glowWin);
    this.root.add(this.trainGroup);

    const frameMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x202230,
        roughness: 0.3,
        metalness: 0.85,
      })
    );

    chronological.forEach((exp, i) => {
      const g = new THREE.Group();
      const pos = positions[i];
      g.position.copy(pos);

      const arch = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(2.3, 2.7, 0.55)),
        frameMat
      );
      arch.position.y = 1.3;
      arch.userData.expId = exp.id;
      g.add(arch);

      const lampMat = this.track(
        new THREE.MeshStandardMaterial({
          color: 0xffcc70,
          emissive: 0xf5a524,
          emissiveIntensity: 0.65,
        })
      );
      const beacon = new THREE.Mesh(
        this.track(new THREE.OctahedronGeometry(0.42, 0)),
        lampMat
      );
      beacon.position.y = 3.2;
      g.add(beacon);

      const plinth = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(1.5, 1.0, 0.45, 8)),
        frameMat
      );
      plinth.position.y = -0.22;
      g.add(plinth);

      this.root.add(g);
      this.stations.push({ item: exp, group: g, hitMesh: arch, pos, lampMat });
    });
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const m = reducedMotion ? 0.25 : 1.0;
    const dir = this.repaired ? -1 : 1; // Stabilizes forward clockwise when repaired!
    this.repairAmount = THREE.MathUtils.lerp(this.repairAmount, this.repaired ? 1 : 0, dt * 1.8);

    this.clockAngle += dt * (this.repaired ? 0.6 : 1.35) * dir * m;
    this.secondHand.rotation.z = this.clockAngle * 2.2;
    this.minuteHand.rotation.z = this.clockAngle * 0.35;
    this.hourHand.rotation.z = this.clockAngle * 0.05;

    // Missing gear flies smoothly into clock center upon repair
    this.centralGear.position.lerp(
      new THREE.Vector3(0, this.repaired ? 0 : -1.8, this.repaired ? 0.28 : 4.2),
      dt * 2.5
    );
    this.centralGear.rotation.z += dt * (this.repaired ? -1.4 : 0.4) * m;

    this.timeCoreMesh.visible = this.repairAmount > 0.25;
    this.timeCoreMesh.rotation.y += dt * 0.85 * m;
    this.timeCoreMesh.scale.setScalar(Math.max(0.01, this.repairAmount * 1.2));

    this.mountainGears.forEach((g) => {
      g.mesh.rotation.z += dt * g.speed * (this.repaired ? -1.0 : 0.6) * m;
    });

    // Moving train glides gracefully along aerial rail
    const u = (t * 0.08 * m) % 1;
    const pt = this.railCurve.getPointAt(u);
    const tangent = this.railCurve.getTangentAt(u);
    this.trainGroup.position.copy(pt).add(new THREE.Vector3(0, 0.38, 0));
    this.trainGroup.lookAt(pt.clone().add(tangent));

    this.stations.forEach((st) => {
      const active = this.hoveredId === st.item.id || this.selectedId === st.item.id;
      const visited = this.visitedIds.has(st.item.id);
      st.lampMat.emissiveIntensity = active ? 2.2 : visited ? 1.4 : 0.55;
      st.group.position.y = st.pos.y + Math.sin(t * 0.7 + st.pos.x) * 0.12 * m;
    });
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
