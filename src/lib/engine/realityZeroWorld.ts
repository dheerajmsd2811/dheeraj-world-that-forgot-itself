import * as THREE from "three";
import { ProceduralTextures } from "./textures";
import {
  GOD_RAY_FRAG,
  GOD_RAY_VERT,
  WINDOW_DISTORT_FRAG,
  WINDOW_DISTORT_VERT,
} from "./shaders";

export interface InteractiveHandle {
  id: "lamp" | "clock" | "water" | "window" | "door";
  label: string;
  mesh: THREE.Object3D;
}

export class RealityZeroWorld {
  readonly root = new THREE.Group();
  readonly roomGroup = new THREE.Group();
  readonly exteriorGroup = new THREE.Group();
  readonly interactives: InteractiveHandle[] = [];

  // Key animated nodes
  private chairGroup = new THREE.Group();
  private deskGroup = new THREE.Group();
  private waterGroup = new THREE.Group();
  private waterDrops: { mesh: THREE.Mesh; base: THREE.Vector3; phase: number }[] = [];
  private waterSurface!: THREE.Mesh;
  private hourHand!: THREE.Object3D;
  private minuteHand!: THREE.Object3D;
  private secondHand!: THREE.Object3D;
  private doorGroup = new THREE.Group();
  private doorPivot = new THREE.Group();
  private doorPortalPlane!: THREE.Mesh;
  private doorSeamLight!: THREE.PointLight;
  private doorHandlePivot = new THREE.Group();
  private doorRimMat!: THREE.MeshStandardMaterial;
  private sigilMesh!: THREE.Mesh;
  private lampLight!: THREE.SpotLight;
  private lampBulbMat!: THREE.MeshStandardMaterial;
  private lampPoint!: THREE.PointLight;
  private roomFill!: THREE.PointLight;
  private windowKeyLight!: THREE.DirectionalLight;
  private clockFillLight!: THREE.PointLight;
  private windowDistortMat!: THREE.ShaderMaterial;
  private godRayMat!: THREE.ShaderMaterial;
  private dustPoints!: THREE.Points;
  private dustBase!: Float32Array;
  private distantTower!: THREE.Group;
  private megaTower!: THREE.Group;
  private megaShards!: THREE.InstancedMesh;
  private megaShardSeeds: {
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    rot: THREE.Vector3;
    scale: THREE.Vector3;
    delay: number;
  }[] = [];
  private observerGroup = new THREE.Group();
  private observerRings: THREE.Mesh[] = [];
  private floatingIslands: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];

  // State params driven smoothly by Engine
  public awakeAmount = 0; // 0 = blackout, 1 = fully lit room
  public anomalyProgress = 0; // 0 = intact, 1 = shattered mega-tower
  public vanishProgress = 0; // 0 = visible, 1 = distant tower gone
  public observerPresence = 0; // 0..1 silhouette outside window
  public sigilOpacity = 0; // 0..1 burned onto frame
  public doorMaterialize = 0; // 0..1 door appearing behind visitor
  public doorOpenAmount = 0; // 0..1 door swinging open
  public clockSpeedMult = 1; // accelerates backwards
  public dissolveAmount = 0; // 0 = solid room, 1 = room vanished into transition

  private dummy = new THREE.Object3D();
  private clockAngle = 0.8;
  private disposables: { dispose: () => void }[] = [];

  constructor(private textures: ProceduralTextures) {
    this.root.add(this.roomGroup);
    this.root.add(this.exteriorGroup);

    this.buildLights();
    this.buildRoomShell();
    this.buildDeskAndLamp();
    this.buildFloatingChair();
    this.buildSuspendedWater();
    this.buildWallClock();
    this.buildIndependentDoor();
    this.buildGodRaysAndDust();
    this.buildExteriorLandscape();
    this.buildShatteringMegaTower();
    this.buildObserverSilhouette();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.lampLight = new THREE.SpotLight(0xffb56b, 0, 12, Math.PI * 0.36, 0.65, 1.4);
    this.lampLight.position.set(0.75, 1.72, -1.68);
    this.lampLight.target.position.set(0.05, 0.85, -1.48);
    this.lampLight.castShadow = true;
    this.lampLight.shadow.mapSize.set(1024, 1024);
    this.lampLight.shadow.bias = -0.0005;
    this.roomGroup.add(this.lampLight);
    this.roomGroup.add(this.lampLight.target);

    this.lampPoint = new THREE.PointLight(0xffaa55, 0, 7, 1.6);
    this.lampPoint.position.set(0.72, 1.42, -1.62);
    this.roomGroup.add(this.lampPoint);

    this.roomFill = new THREE.PointLight(0x63a6d4, 0, 18, 1.2);
    this.roomFill.position.set(-1.3, 2.55, 0.4);
    this.roomGroup.add(this.roomFill);

    // Subtle cool-warm accent dedicated to revealing the backwards clock & left wall sigil!
    this.clockFillLight = new THREE.PointLight(0xffcf94, 0, 7.5, 1.4);
    this.clockFillLight.position.set(-2.3, 2.4, -1.65);
    this.roomGroup.add(this.clockFillLight);

    this.windowKeyLight = new THREE.DirectionalLight(0x9bd7f2, 0);
    this.windowKeyLight.position.set(-2.5, 4.8, -10);
    this.windowKeyLight.castShadow = true;
    this.windowKeyLight.shadow.mapSize.set(1024, 1024);
    this.windowKeyLight.shadow.camera.near = 1;
    this.windowKeyLight.shadow.camera.far = 28;
    const d = 5.5;
    this.windowKeyLight.shadow.camera.left = -d;
    this.windowKeyLight.shadow.camera.right = d;
    this.windowKeyLight.shadow.camera.top = d;
    this.windowKeyLight.shadow.camera.bottom = -d;
    this.roomGroup.add(this.windowKeyLight);
  }

  private buildRoomShell(): void {
    const floorMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.walnutMap,
        bumpMap: this.textures.walnutBump,
        bumpScale: 0.015,
        color: 0x3b2c25,
        roughness: 0.62,
        metalness: 0.14,
      })
    );
    const rimMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x161b26,
        roughness: 0.48,
        metalness: 0.55,
      })
    );
    const wallMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.plasterMap,
        color: 0x262e3d,
        roughness: 0.82,
        metalness: 0.08,
      })
    );
    const steelMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x141923,
        roughness: 0.34,
        metalness: 0.82,
      })
    );
    const brassMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xcfa062,
        roughness: 0.28,
        metalness: 0.88,
      })
    );

    // Floating thick floor slab (no walls at back -> suspended in sky!)
    const floor = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(7.2, 0.24, 6.8)),
      floorMat
    );
    floor.position.set(0, -0.12, -0.2);
    floor.receiveShadow = true;
    this.roomGroup.add(floor);

    const underRim = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(7.4, 0.1, 7.0)),
      rimMat
    );
    underRim.position.set(0, -0.29, -0.2);
    this.roomGroup.add(underRim);

    // Subtle brass inlay strip along floor threshold toward door
    const inlay = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.035, 0.008, 6.2)),
      brassMat
    );
    inlay.position.set(0, 0.004, -0.15);
    this.roomGroup.add(inlay);

    // Left wall (holds clock & sigil space)
    const leftWall = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.24, 3.85, 5.4)),
      wallMat
    );
    leftWall.position.set(-3.55, 1.925, -0.9);
    leftWall.receiveShadow = true;
    this.roomGroup.add(leftWall);

    // Subtle horizontal brass wainscot trim on left wall
    const wainscot = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.28, 0.045, 5.45)),
      brassMat
    );
    wainscot.position.set(-3.53, 1.15, -0.9);
    this.roomGroup.add(wainscot);

    // Far window wall built cleanly from 4 surround slabs around a 3.6m x 2.6m cutout!
    const winLeft = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.9, 3.85, 0.26)),
      wallMat
    );
    winLeft.position.set(-2.72, 1.925, -3.52);
    this.roomGroup.add(winLeft);

    const winRight = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.9, 3.85, 0.26)),
      wallMat
    );
    winRight.position.set(2.72, 1.925, -3.52);
    this.roomGroup.add(winRight);

    const winBottom = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(3.6, 0.65, 0.26)),
      wallMat
    );
    winBottom.position.set(0, 0.325, -3.52);
    this.roomGroup.add(winBottom);

    const winTop = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(3.6, 0.6, 0.26)),
      wallMat
    );
    winTop.position.set(0, 3.55, -3.52);
    this.roomGroup.add(winTop);

    // Right partial architectural fin wall (leaves side open to sky!)
    const rightFin = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.22, 3.85, 2.3)),
      wallMat
    );
    rightFin.position.set(3.55, 1.925, -2.42);
    this.roomGroup.add(rightFin);

    // Partial suspended ceiling beam canopy
    const ceiling = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(7.3, 0.18, 3.9)),
      rimMat
    );
    ceiling.position.set(0, 3.92, -1.68);
    ceiling.castShadow = true;
    this.roomGroup.add(ceiling);

    // Sleek steel window mullions & sill
    const sill = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(3.72, 0.08, 0.44)),
      steelMat
    );
    sill.position.set(0, 0.67, -3.48);
    this.roomGroup.add(sill);

    for (const mx of [-1.77, -0.58, 0.58, 1.77]) {
      const m = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(0.05, 2.6, 0.12)),
        steelMat
      );
      m.position.set(mx, 1.95, -3.5);
      this.roomGroup.add(m);
    }
    const transom = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(3.6, 0.05, 0.12)),
      steelMat
    );
    transom.position.set(0, 2.32, -3.5);
    this.roomGroup.add(transom);

    // Window glass distortion + Observer signal shader pane
    this.windowDistortMat = this.track(
      new THREE.ShaderMaterial({
        vertexShader: WINDOW_DISTORT_VERT,
        fragmentShader: WINDOW_DISTORT_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uDistortion: { value: 0 },
          uGlitch: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const windowGlass = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(3.52, 2.58)),
      this.windowDistortMat
    );
    windowGlass.position.set(0, 1.95, -3.49);
    this.roomGroup.add(windowGlass);

    this.interactives.push({
      id: "window",
      label: "Impossible Window",
      mesh: windowGlass,
    });

    // Observer Sigil engraved decal cleanly on left window pier (visible during Observer shot!)
    const sigilMat = this.track(
      new THREE.MeshBasicMaterial({
        map: this.textures.sigilMap,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    this.sigilMesh = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(0.92, 0.92)),
      sigilMat
    );
    this.sigilMesh.position.set(-2.48, 2.38, -3.37);
    this.roomGroup.add(this.sigilMesh);
  }

  private buildDeskAndLamp(): void {
    const deskMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.walnutMap,
        bumpMap: this.textures.walnutBump,
        bumpScale: 0.02,
        color: 0x704a32,
        roughness: 0.42,
        metalness: 0.1,
      })
    );
    const brassMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xd9a864,
        roughness: 0.25,
        metalness: 0.88,
      })
    );
    const darkMetal = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x161a24,
        roughness: 0.36,
        metalness: 0.82,
      })
    );

    // Suspended wooden desk hovering 0.16m above floor!
    const top = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(2.35, 0.09, 0.96)),
      deskMat
    );
    top.castShadow = true;
    top.receiveShadow = true;
    this.deskGroup.add(top);

    // Brass trim edge
    const trim = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(2.37, 0.02, 0.98)),
      brassMat
    );
    trim.position.y = -0.04;
    this.deskGroup.add(trim);

    // Suspended legs that stop mysteriously short of the floor!
    const legGeo = this.track(new THREE.CylinderGeometry(0.025, 0.018, 0.62, 12));
    for (const [lx, lz] of [
      [-1.02, -0.34],
      [1.02, -0.34],
      [-1.02, 0.34],
      [1.02, 0.34],
    ]) {
      const leg = new THREE.Mesh(legGeo, darkMetal);
      leg.position.set(lx, -0.35, lz);
      leg.castShadow = true;
      this.deskGroup.add(leg);

      const foot = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 12)),
        brassMat
      );
      foot.position.set(lx, -0.66, lz);
      this.deskGroup.add(foot);
    }

    // Open architectural blueprint sketchbook on desk
    const pageMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.blueprintMap,
        roughness: 0.85,
      })
    );
    const book = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.56, 0.018, 0.42)),
      pageMat
    );
    book.position.set(-0.08, 0.056, 0.08);
    book.rotation.y = -0.14;
    book.receiveShadow = true;
    this.deskGroup.add(book);

    // Sculpted small brass desk lamp
    const lampGroup = new THREE.Group();
    lampGroup.position.set(0.76, 0.045, -0.12);
    const base = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.12, 0.14, 0.035, 24)),
      brassMat
    );
    lampGroup.add(base);

    const stem = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 12)),
      darkMetal
    );
    stem.position.set(0.04, 0.28, -0.02);
    stem.rotation.z = 0.22;
    lampGroup.add(stem);

    const arm = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 12)),
      darkMetal
    );
    arm.position.set(-0.1, 0.56, 0.02);
    arm.rotation.z = Math.PI * 0.42;
    lampGroup.add(arm);

    const shade = new THREE.Mesh(
      this.track(new THREE.ConeGeometry(0.15, 0.16, 24, 1, true)),
      darkMetal
    );
    shade.position.set(-0.22, 0.5, 0.04);
    shade.rotation.z = 0.24;
    lampGroup.add(shade);

    this.lampBulbMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xffd296,
        emissive: 0xff9f45,
        emissiveIntensity: 0,
        roughness: 0.2,
      })
    );
    const bulb = new THREE.Mesh(
      this.track(new THREE.SphereGeometry(0.055, 16, 16)),
      this.lampBulbMat
    );
    bulb.position.set(-0.22, 0.45, 0.04);
    lampGroup.add(bulb);

    this.deskGroup.add(lampGroup);
    this.interactives.push({
      id: "lamp",
      label: "Tungsten Desk Lamp",
      mesh: lampGroup,
    });

    // Small matte-black journal stack
    const journal = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.32, 0.04, 0.22)),
      darkMetal
    );
    journal.position.set(0.38, 0.066, 0.16);
    journal.rotation.y = 0.22;
    this.deskGroup.add(journal);

    this.deskGroup.position.set(0.08, 0.94, -1.62);
    this.roomGroup.add(this.deskGroup);
  }

  private buildFloatingChair(): void {
    const woodMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.walnutMap,
        color: 0x5c3a26,
        roughness: 0.48,
      })
    );
    const cushionMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1b2029,
        roughness: 0.72,
      })
    );
    const metalMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x181d26,
        roughness: 0.35,
        metalness: 0.85,
      })
    );

    const seat = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.56, 0.07, 0.54)),
      cushionMat
    );
    seat.castShadow = true;
    this.chairGroup.add(seat);

    const back = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.54, 0.36, 0.06)),
      woodMat
    );
    back.position.set(0, 0.34, 0.24);
    back.rotation.x = -0.14;
    back.castShadow = true;
    this.chairGroup.add(back);

    for (const sx of [-0.22, 0.22]) {
      const post = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 10)),
        metalMat
      );
      post.position.set(sx, 0.18, 0.22);
      post.rotation.x = -0.14;
      this.chairGroup.add(post);
    }
    const legGeo = this.track(new THREE.CylinderGeometry(0.016, 0.012, 0.42, 10));
    for (const [lx, lz] of [
      [-0.22, -0.2],
      [0.22, -0.2],
      [-0.22, 0.2],
      [0.22, 0.2],
    ]) {
      const leg = new THREE.Mesh(legGeo, metalMat);
      leg.position.set(lx, -0.22, lz);
      leg.castShadow = true;
      this.chairGroup.add(leg);
    }

    // Floating clearly above the floor!
    this.chairGroup.position.set(0.08, 0.72, -0.62);
    this.chairGroup.rotation.y = 0.24;
    this.roomGroup.add(this.chairGroup);
  }

  private buildSuspendedWater(): void {
    const glassMat = this.track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdff6ff,
        roughness: 0.06,
        metalness: 0.05,
        transmission: 0.88,
        thickness: 0.12,
        transparent: true,
        opacity: 0.52,
        ior: 1.48,
      })
    );
    const tumbler = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.095, 0.08, 0.26, 28, 1, true)),
      glassMat
    );
    this.waterGroup.add(tumbler);

    const glassRim = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(0.095, 0.006, 8, 28)),
      glassMat
    );
    glassRim.rotation.x = Math.PI / 2;
    glassRim.position.y = 0.13;
    this.waterGroup.add(glassRim);

    const waterMat = this.track(
      new THREE.MeshPhysicalMaterial({
        color: 0x56d8f0,
        emissive: 0x165e78,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.12,
        transparent: true,
        opacity: 0.84,
      })
    );
    const waterBody = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.086, 0.075, 0.15, 24)),
      waterMat
    );
    waterBody.position.y = -0.04;
    this.waterGroup.add(waterBody);

    this.waterSurface = new THREE.Mesh(
      this.track(new THREE.CircleGeometry(0.087, 24)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x9cf0ff,
          emissive: 0x3ec8e8,
          emissiveIntensity: 0.55,
          roughness: 0.05,
        })
      )
    );
    this.waterSurface.rotation.x = -Math.PI / 2;
    this.waterSurface.position.y = 0.036;
    this.waterGroup.add(this.waterSurface);

    // Suspended vibrating water droplets rising above the glass!
    const dropGeo = this.track(new THREE.SphereGeometry(0.015, 12, 12));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rad = 0.035 + (i % 4) * 0.032;
      const drop = new THREE.Mesh(dropGeo, waterMat);
      const base = new THREE.Vector3(
        Math.cos(a) * rad,
        0.16 + (i % 5) * 0.065,
        Math.sin(a) * rad
      );
      drop.position.copy(base);
      const s = 0.55 + Math.random() * 1.15;
      drop.scale.setScalar(s);
      this.waterGroup.add(drop);
      this.waterDrops.push({ mesh: drop, base, phase: i * 0.72 });
    }

    this.waterGroup.position.set(-0.74, 1.48, -1.52);
    this.roomGroup.add(this.waterGroup);
    this.interactives.push({
      id: "water",
      label: "Suspended Water",
      mesh: this.waterGroup,
    });
  }

  private buildWallClock(): void {
    const clockGroup = new THREE.Group();
    const brassMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xd9a864,
        roughness: 0.25,
        metalness: 0.9,
      })
    );
    const dialMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.clockDial,
        emissive: 0x3a2a14,
        emissiveIntensity: 0.25,
        roughness: 0.35,
        metalness: 0.2,
      })
    );

    const frame = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(0.56, 0.045, 16, 48)),
      brassMat
    );
    clockGroup.add(frame);

    const dial = new THREE.Mesh(
      this.track(new THREE.CircleGeometry(0.54, 48)),
      dialMat
    );
    dial.position.z = 0.01;
    clockGroup.add(dial);

    const back = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 36)),
      brassMat
    );
    back.rotation.x = Math.PI / 2;
    back.position.z = -0.04;
    clockGroup.add(back);

    const handMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xf4d29b,
        emissive: 0x996528,
        emissiveIntensity: 0.3,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    const secondMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x6ce3ff,
        emissive: 0x2ec8f0,
        emissiveIntensity: 1.2,
      })
    );

    this.hourHand = new THREE.Group();
    const hMesh = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.026, 0.26, 0.01)),
      handMat
    );
    hMesh.position.y = 0.11;
    this.hourHand.add(hMesh);
    this.hourHand.position.z = 0.028;
    clockGroup.add(this.hourHand);

    this.minuteHand = new THREE.Group();
    const mMesh = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.018, 0.38, 0.01)),
      handMat
    );
    mMesh.position.y = 0.16;
    this.minuteHand.add(mMesh);
    this.minuteHand.position.z = 0.036;
    clockGroup.add(this.minuteHand);

    this.secondHand = new THREE.Group();
    const sMesh = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.008, 0.43, 0.008)),
      secondMat
    );
    sMesh.position.y = 0.18;
    this.secondHand.add(sMesh);
    this.secondHand.position.z = 0.044;
    clockGroup.add(this.secondHand);

    clockGroup.position.set(-3.38, 2.38, -1.78);
    clockGroup.rotation.y = Math.PI / 2;
    this.roomGroup.add(clockGroup);

    this.interactives.push({
      id: "clock",
      label: "Backwards Clock",
      mesh: clockGroup,
    });
  }

  private buildIndependentDoor(): void {
    // Stands completely alone with NO wall at the open rear threshold!
    const frameMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x151923,
        roughness: 0.42,
        metalness: 0.72,
      })
    );
    const doorWoodMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.walnutMap,
        bumpMap: this.textures.walnutBump,
        bumpScale: 0.015,
        color: 0x452d22,
        roughness: 0.48,
        metalness: 0.18,
      })
    );
    this.doorRimMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xffd09c,
        emissive: 0x8b5cf6,
        emissiveIntensity: 0,
        roughness: 0.25,
      })
    );
    const brassMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xe3b875,
        roughness: 0.22,
        metalness: 0.92,
      })
    );

    // Architectural door casing (left, right, header)
    const leftPost = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.18, 2.58, 0.26)),
      frameMat
    );
    leftPost.position.set(-0.74, 1.29, 0);
    this.doorGroup.add(leftPost);

    const rightPost = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.18, 2.58, 0.26)),
      frameMat
    );
    rightPost.position.set(0.74, 1.29, 0);
    this.doorGroup.add(rightPost);

    const header = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.74, 0.22, 0.3)),
      frameMat
    );
    header.position.set(0, 2.62, 0);
    this.doorGroup.add(header);

    // Luminous inner seam strip lighting up around doorway
    const seamLeft = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.03, 2.48, 0.04)),
      this.doorRimMat
    );
    seamLeft.position.set(-0.635, 1.24, 0);
    this.doorGroup.add(seamLeft);
    const seamRight = seamLeft.clone();
    seamRight.position.x = 0.635;
    this.doorGroup.add(seamRight);
    const seamTop = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.3, 0.03, 0.04)),
      this.doorRimMat
    );
    seamTop.position.set(0, 2.5, 0);
    this.doorGroup.add(seamTop);

    // Richer architectural portal vista directly inside the freestanding doorway!
    const portalMat = this.track(
      new THREE.ShaderMaterial({
        vertexShader: WINDOW_DISTORT_VERT,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            vec2 p = vUv;
            float horizon = 0.36;
            vec3 sky = mix(vec3(0.76, 0.31, 0.20), vec3(0.08, 0.48, 0.56), smoothstep(horizon, 0.58, p.y));
            sky = mix(sky, vec3(0.28, 0.14, 0.56), smoothstep(0.54, 0.90, p.y));
            sky = mix(sky, vec3(0.05, 0.06, 0.16), smoothstep(0.84, 1.0, p.y));

            // Black obsidian mirror floor below horizon reflecting the twilight sky
            if (p.y < horizon) {
              float ry = horizon + (horizon - p.y) * 0.9;
              vec3 refl = mix(vec3(0.68, 0.28, 0.18), vec3(0.07, 0.44, 0.54), smoothstep(horizon, 0.62, ry));
              refl = mix(refl, vec3(0.24, 0.12, 0.48), smoothstep(0.56, 0.92, ry));
              float rip = sin(p.y * 95.0 - uTime * 3.5 + p.x * 12.0) * 0.5 + 0.5;
              sky = refl * (0.48 + 0.18 * rip);
            }

            // Distant monolith silhouettes flanking portal horizon
            float m1 = step(0.10, p.x) * step(p.x, 0.22) * step(horizon, p.y) * step(p.y, 0.80);
            float m2 = step(0.78, p.x) * step(p.x, 0.90) * step(horizon, p.y) * step(p.y, 0.74);
            sky = mix(sky, vec3(0.04, 0.05, 0.11), max(m1, m2) * 0.88);

            // Crisp slender circular mirror ring portal centered ahead
            vec2 cp = (p - vec2(0.5, 0.56)) * vec2(0.92, 1.38);
            float ringDist = abs(length(cp) - 0.23);
            float outerRing = smoothstep(0.018, 0.002, ringDist);
            float innerGlow = exp(-ringDist * 26.0);
            sky += vec3(0.68, 0.50, 1.0) * outerRing * 1.4;
            sky += vec3(0.32, 0.88, 0.96) * innerGlow * 0.55 * (0.85 + 0.15 * sin(uTime * 2.8));

            // Inner mirror dark liquid reflection
            float innerMask = step(length(cp), 0.215);
            sky = mix(sky, mix(sky * 0.75, vec3(0.08, 0.18, 0.30), 0.35), innerMask);

            // Subtle portal shimmer vignette inside doorway frame
            float edge = smoothstep(0.0, 0.08, p.x) * smoothstep(1.0, 0.92, p.x);
            sky *= mix(0.68, 1.0, edge);
            gl_FragColor = vec4(sky, 1.0);
          }
        `,
        uniforms: { uTime: { value: 0 } },
        side: THREE.DoubleSide,
      })
    );
    this.doorPortalPlane = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(1.26, 2.48)),
      portalMat
    );
    this.doorPortalPlane.position.set(0, 1.24, 0.02);
    this.doorGroup.add(this.doorPortalPlane);

    // Door slab pivoted on its left hinge
    this.doorPivot.position.set(-0.62, 0, -0.04);
    const slab = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.24, 2.46, 0.085)),
      doorWoodMat
    );
    slab.position.set(0.62, 1.23, 0);
    slab.castShadow = true;
    this.doorPivot.add(slab);

    // Recessed architectural panels on door
    const panelGeo = this.track(new THREE.BoxGeometry(0.84, 0.86, 0.025));
    const pTop = new THREE.Mesh(panelGeo, frameMat);
    pTop.position.set(0.62, 1.72, -0.045);
    this.doorPivot.add(pTop);
    const pBot = new THREE.Mesh(panelGeo, frameMat);
    pBot.position.set(0.62, 0.68, -0.045);
    this.doorPivot.add(pBot);

    // Brass handle lever
    this.doorHandlePivot.position.set(1.06, 1.12, -0.07);
    const plate = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.055, 0.16, 0.02)),
      brassMat
    );
    this.doorHandlePivot.add(plate);
    const lever = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.14, 0.022, 0.024)),
      brassMat
    );
    lever.position.set(-0.055, 0, -0.032);
    this.doorHandlePivot.add(lever);
    this.doorPivot.add(this.doorHandlePivot);

    this.doorGroup.add(this.doorPivot);

    this.doorSeamLight = new THREE.PointLight(0x9b72ff, 0, 10, 1.4);
    this.doorSeamLight.position.set(0, 1.35, -0.75);
    this.doorGroup.add(this.doorSeamLight);

    // Positioned freestanding at open rear edge facing -Z (into the room)
    this.doorGroup.position.set(0, 0, 2.75);
    this.doorGroup.visible = false;
    this.roomGroup.add(this.doorGroup);

    this.interactives.push({
      id: "door",
      label: "The Independent Door",
      mesh: this.doorGroup,
    });
  }

  private buildGodRaysAndDust(): void {
    // Soft Fresnel-feathered volumetric light shafts (no hard polygonal edges!)
    this.godRayMat = this.track(
      new THREE.ShaderMaterial({
        vertexShader: GOD_RAY_VERT,
        fragmentShader: GOD_RAY_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(0x8bd8f5) },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(0.42 + i * 0.16, 1.65 + i * 0.35, 6.2, 24, 1, true)),
        this.godRayMat
      );
      cone.position.set(-0.65 + i * 0.68, 1.48, -1.68);
      cone.rotation.x = Math.PI * 0.36;
      cone.rotation.z = -0.14;
      this.roomGroup.add(cone);
    }

    // 420 subtle floating dust motes (delicate cinematic scale)
    const count = 420;
    const positions = new Float32Array(count * 3);
    this.dustBase = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 9.5;
      const y = Math.random() * 4.4;
      const z = (Math.random() - 0.5) * 9.5;
      positions[i * 3] = this.dustBase[i * 3] = x;
      positions[i * 3 + 1] = this.dustBase[i * 3 + 1] = y;
      positions[i * 3 + 2] = this.dustBase[i * 3 + 2] = z;
    }
    const geo = this.track(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = this.track(
      new THREE.PointsMaterial({
        map: this.textures.glowSprite,
        color: 0xffdfba,
        size: 0.048,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.dustPoints = new THREE.Points(geo, mat);
    this.roomGroup.add(this.dustPoints);
  }

  private buildExteriorLandscape(): void {
    const rockMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1a2638,
        roughness: 0.88,
        metalness: 0.15,
        flatShading: true,
      })
    );
    const crownMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x2a455a,
        roughness: 0.72,
        metalness: 0.25,
        flatShading: true,
      })
    );

    // Upside-down floating mountain peaks & monolith archipelagos outside window & sides
    const islandSpecs: { x: number; y: number; z: number; r: number; h: number }[] = [
      { x: -10.5, y: 5.5, z: -26, r: 4.5, h: 9.5 },
      { x: 11.2, y: 6.2, z: -29, r: 5.2, h: 11 },
      { x: -20, y: 1.5, z: -18, r: 4.2, h: 8.5 },
      { x: 20, y: 2.2, z: -14, r: 3.8, h: 8.0 },
      { x: 0.5, y: -6.5, z: -34, r: 6.8, h: 10 },
      { x: -16, y: 8.8, z: -10, r: 2.6, h: 5.5 },
      { x: 15, y: 9.2, z: 6, r: 3.2, h: 6.2 },
    ];
    islandSpecs.forEach((sp, i) => {
      const cone = new THREE.Mesh(
        this.track(new THREE.ConeGeometry(sp.r, sp.h, 7)),
        i % 2 === 0 ? rockMat : crownMat
      );
      cone.rotation.x = Math.PI; // Upside down!
      cone.position.set(sp.x, sp.y, sp.z);
      this.exteriorGroup.add(cone);
      this.floatingIslands.push({ mesh: cone, baseY: sp.y, phase: i * 1.1 });
    });

    // Distant suspended ocean shimmer plane far above the sky!
    const skyOceanMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0x1ca3ba,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      })
    );
    const skyOcean = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(160, 120)),
      skyOceanMat
    );
    skyOcean.position.set(0, 26, -32);
    skyOcean.rotation.x = Math.PI * 0.5;
    this.exteriorGroup.add(skyOcean);

    // Distant architectural tower that vanishes silently in Scene 2!
    this.distantTower = new THREE.Group();
    const tMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x202d40,
        emissive: 0x102838,
        emissiveIntensity: 0.6,
        roughness: 0.5,
      })
    );
    const base = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(2.8, 12, 2.8)),
      tMat
    );
    this.distantTower.add(base);
    const spire = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.1, 6, 1.1)),
      tMat
    );
    spire.position.y = 8.6;
    this.distantTower.add(spire);
    this.distantTower.position.set(-5.8, 2.2, -25);
    this.exteriorGroup.add(this.distantTower);
  }

  private buildShatteringMegaTower(): void {
    this.megaTower = new THREE.Group();
    this.megaTower.position.set(1.6, 2.8, -22);

    const monoMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x141b28,
        emissive: 0x0c2438,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.78,
      })
    );
    const seamMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x7ce6ff,
        emissive: 0x38c2eb,
        emissiveIntensity: 1.6,
      })
    );
    const coreSlab = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(3.4, 15.5, 3.4)),
      monoMat
    );
    this.megaTower.add(coreSlab);

    for (const sy of [-4.2, 0.2, 4.4]) {
      const band = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(3.65, 0.14, 3.65)),
        seamMat
      );
      band.position.y = sy;
      this.megaTower.add(band);
    }
    this.exteriorGroup.add(this.megaTower);

    // 240 instanced sculpted dark obsidian shards replacing the mega-tower during Scene 3 anomaly!
    const shardGeo = this.track(new THREE.OctahedronGeometry(0.62, 0));
    const shardMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x162436,
        emissive: 0x1a5f82,
        emissiveIntensity: 0.35,
        roughness: 0.16,
        metalness: 0.94,
        flatShading: true,
      })
    );
    this.megaShards = new THREE.InstancedMesh(shardGeo, shardMat, 240);
    this.megaShards.visible = false;
    this.megaShards.position.copy(this.megaTower.position);
    for (let i = 0; i < 240; i++) {
      this.megaShardSeeds.push({
        pos: new THREE.Vector3(
          (Math.random() - 0.5) * 3.4,
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 3.4
        ),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          3 + Math.random() * 11,
          (Math.random() - 0.5) * 10
        ),
        rot: new THREE.Vector3(
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 4
        ),
        scale: new THREE.Vector3(
          0.4 + Math.random() * 1.4,
          0.6 + Math.random() * 2.1,
          0.3 + Math.random() * 0.9
        ),
        delay: Math.random() * 0.28,
      });
    }
    this.exteriorGroup.add(this.megaShards);
  }

  private buildObserverSilhouette(): void {
    // Haunting abstract dark faceted monolith with glowing interior slit
    const obsMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x05070c,
        roughness: 0.08,
        metalness: 0.96,
      })
    );
    const body = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(0.18, 1.35, 11.5, 4)),
      obsMat
    );
    body.rotation.y = Math.PI * 0.25;
    this.observerGroup.add(body);

    const slitMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0xfff0c9,
        transparent: true,
        opacity: 0.9,
      })
    );
    const slit = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(0.14, 5.2, 1.7)),
      slitMat
    );
    slit.position.y = 0.6;
    this.observerGroup.add(slit);

    const ringMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x99d9ff,
        emissive: 0x7c5cff,
        emissiveIntensity: 1.5,
        roughness: 0.15,
        metalness: 0.9,
      })
    );
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(
        this.track(new THREE.TorusGeometry(2.1 + i * 0.7, 0.035, 12, 48)),
        ringMat
      );
      ring.position.y = 1.4;
      this.observerGroup.add(ring);
      this.observerRings.push(ring);
    }

    this.observerGroup.position.set(0.2, 3.6, -15.5);
    this.observerGroup.visible = false;
    this.exteriorGroup.add(this.observerGroup);
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const motion = reducedMotion ? 0.2 : 1.0;

    // 1. Lights smoothly awaken
    const flicker =
      this.awakeAmount > 0.02 && this.awakeAmount < 0.7
        ? 0.8 + 0.2 * Math.sin(t * 28.0)
        : 1.0;
    this.lampLight.intensity = this.awakeAmount * 12.0 * flicker;
    this.lampPoint.intensity = this.awakeAmount * 3.8 * flicker;
    this.lampBulbMat.emissiveIntensity = this.awakeAmount * 2.2 * flicker;
    this.roomFill.intensity = this.awakeAmount * 4.4;
    this.clockFillLight.intensity = this.awakeAmount * 4.8;
    this.windowKeyLight.intensity = this.awakeAmount * 2.1;
    this.godRayMat.uniforms.uOpacity.value = this.awakeAmount * 0.125;

    // 2. Gentle gravity-defying bobbing on desk, chair, water glass
    this.deskGroup.position.y = 0.94 + Math.sin(t * 0.75) * 0.028 * motion;
    this.chairGroup.position.y = 0.72 + Math.sin(t * 1.15 + 1.1) * 0.065 * motion;
    this.chairGroup.rotation.z = Math.sin(t * 0.65) * 0.04 * motion;
    this.chairGroup.rotation.y = 0.24 + Math.sin(t * 0.4) * 0.08 * motion;

    // Suspended water vibrating more strongly after awakening!
    const vibAmp = (0.008 + this.awakeAmount * 0.022 + this.anomalyProgress * 0.03) * motion;
    this.waterGroup.position.y = 1.48 + Math.sin(t * 1.8) * 0.04 * motion;
    this.waterSurface.position.y = 0.036 + Math.sin(t * 14.0) * vibAmp * 0.28;
    this.waterDrops.forEach((d) => {
      d.mesh.position.set(
        d.base.x + Math.sin(t * 3.2 + d.phase) * vibAmp * 1.6,
        d.base.y + Math.sin(t * 2.4 + d.phase * 1.3) * 0.045 * motion,
        d.base.z + Math.cos(t * 2.9 + d.phase) * vibAmp * 1.6
      );
    });

    // 3. Backwards-running clock!
    this.clockAngle += dt * 0.65 * this.clockSpeedMult * (reducedMotion ? 0.35 : 1);
    this.secondHand.rotation.z = this.clockAngle * 2.4; // Counter-clockwise (+Z in right-handed facing +Z)
    this.minuteHand.rotation.z = this.clockAngle * 0.28;
    this.hourHand.rotation.z = this.clockAngle * 0.035;

    // 4. Drifting dust motes
    const dustAttr = this.dustPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < dustAttr.count; i++) {
      const bx = this.dustBase[i * 3];
      const by = this.dustBase[i * 3 + 1];
      const bz = this.dustBase[i * 3 + 2];
      dustAttr.setXYZ(
        i,
        bx + Math.sin(t * 0.35 + i * 0.5) * 0.22 * motion,
        ((by + t * 0.09 * motion) % 4.4),
        bz + Math.cos(t * 0.28 + i * 0.7) * 0.22 * motion
      );
    }
    dustAttr.needsUpdate = true;

    // 5. Window distortion & Observer glitch shader
    this.windowDistortMat.uniforms.uTime.value = t;
    this.windowDistortMat.uniforms.uDistortion.value =
      Math.max(this.awakeAmount * 0.22, this.anomalyProgress * 0.9);
    this.windowDistortMat.uniforms.uGlitch.value = this.observerPresence;

    // 6. Floating islands bob & distant tower vanishes
    this.floatingIslands.forEach((isl) => {
      isl.mesh.position.y = isl.baseY + Math.sin(t * 0.3 + isl.phase) * 0.65 * motion;
      isl.mesh.rotation.y += dt * 0.03 * motion;
    });
    const ts = Math.max(0.001, 1 - this.vanishProgress);
    this.distantTower.scale.set(ts, ts, ts);
    this.distantTower.visible = this.vanishProgress < 0.99;

    // 7. Shattering giant monolith outside window (Scene 3)
    if (this.anomalyProgress <= 0.01) {
      this.megaTower.visible = true;
      this.megaShards.visible = false;
      this.megaTower.position.y = 2.8 + Math.sin(t * 0.4) * 0.35 * motion;
    } else {
      this.megaTower.visible = false;
      this.megaShards.visible = true;
      for (let i = 0; i < 240; i++) {
        const seed = this.megaShardSeeds[i];
        const p = Math.max(0, Math.min(1, (this.anomalyProgress - seed.delay) / (1 - seed.delay)));
        const ease = 1 - Math.pow(1 - p, 2.2);
        this.dummy.position.set(
          seed.pos.x + seed.vel.x * ease * 1.45,
          seed.pos.y + seed.vel.y * ease * 1.65,
          seed.pos.z + seed.vel.z * ease * 1.2
        );
        this.dummy.rotation.set(
          seed.rot.x * ease * 2.5,
          seed.rot.y * ease * 2.5,
          seed.rot.z * ease * 2.5
        );
        const fade = Math.max(0, 1 - p * 0.96);
        this.dummy.scale.set(
          seed.scale.x * fade,
          seed.scale.y * fade,
          seed.scale.z * fade
        );
        this.dummy.updateMatrix();
        this.megaShards.setMatrixAt(i, this.dummy.matrix);
      }
      this.megaShards.instanceMatrix.needsUpdate = true;
    }

    // 8. Observer silhouette outside window (Scene 4)
    this.observerGroup.visible = this.observerPresence > 0.02;
    if (this.observerGroup.visible) {
      this.observerGroup.position.y = 3.2 + Math.sin(t * 0.9) * 0.45;
      this.observerGroup.scale.setScalar(0.55 + this.observerPresence * 0.55);
      this.observerRings[0].rotation.x = t * 0.9;
      this.observerRings[0].rotation.y = t * 0.45;
      this.observerRings[1].rotation.x = -t * 0.7;
      this.observerRings[1].rotation.z = t * 0.6;
    }

    // 9. Sigil decal on wall
    (this.sigilMesh.material as THREE.MeshBasicMaterial).opacity =
      this.sigilOpacity * (0.85 + 0.15 * Math.sin(t * 3.0));

    // 10. Freestanding independent door materialization, handle turn & swing!
    this.doorGroup.visible = this.doorMaterialize > 0.02;
    if (this.doorGroup.visible) {
      const ds = THREE.MathUtils.lerp(0.86, 1.0, this.doorMaterialize);
      this.doorGroup.scale.setScalar(ds);
      this.doorGroup.position.y = (1 - this.doorMaterialize) * -0.45;
      this.doorRimMat.emissiveIntensity =
        0.55 + this.doorMaterialize * 1.45 + this.doorOpenAmount * 1.8;
      this.doorSeamLight.intensity =
        this.doorMaterialize * 2.5 + this.doorOpenAmount * 14.0;
      // Handle depresses first, then door swings open cleanly!
      const handleTurn = Math.min(1, this.doorOpenAmount * 3.2);
      this.doorHandlePivot.rotation.z = handleTurn * 0.55;
      this.doorPivot.rotation.y = -this.doorOpenAmount * Math.PI * 0.62;
      (this.doorPortalPlane.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
    }

    // 11. Room dissolving cleanly during portal transition
    const roomScale = Math.max(0.001, 1 - this.dissolveAmount * 0.35);
    this.roomGroup.visible = this.dissolveAmount < 0.96;
    this.exteriorGroup.visible = this.dissolveAmount < 0.92;
    this.roomGroup.scale.setScalar(roomScale);
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
