import * as THREE from "three";
import { ARTICLES, ArticleItem } from "@/data/articles";

export interface VaultNode {
  article: ArticleItem;
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  baseY: number;
}

/**
 * Chapter 06 — The Memory Vault (Memory Core · #22c55e)
 * Infinite obsidian-emerald archive corridor, rotating data helices,
 * and floating discoverable article monoliths tied to the real blog system.
 */
export class MemoryVaultWorld {
  readonly root = new THREE.Group();
  readonly nodes: VaultNode[] = [];
  public hoveredSlug: string | null = null;
  public restored = false;
  public restoreAmount = 0;

  private helices: THREE.Mesh[] = [];
  private memoryCore!: THREE.Mesh;
  private disposables: { dispose: () => void }[] = [];

  constructor() {
    this.buildLights();
    this.buildCorridor();
    this.buildDataHelixAndCore();
    this.buildArticleMonoliths();
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildLights(): void {
    this.root.add(new THREE.HemisphereLight(0x4ef59e, 0x091614, 1.35));
    const key = new THREE.DirectionalLight(0xaaffd2, 1.8);
    key.position.set(10, 12, 10);
    this.root.add(key);
    const pt = new THREE.PointLight(0x22c55e, 9, 30, 1.2);
    pt.position.set(0, 3.2, -9.0);
    this.root.add(pt);
  }

  private buildCorridor(): void {
    const pillarMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x0d1b18,
        emissive: 0x0c3824,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    for (let i = 0; i < 8; i++) {
      const z = 1.5 - i * 4.4;
      const left = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.9, 10, 0.9)), pillarMat);
      left.position.set(-7.2, 2.5, z);
      const right = left.clone();
      right.position.x = 7.2;
      this.root.add(left, right);

      const arch = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(15.2, 0.22, 0.28)),
        this.track(
          new THREE.MeshBasicMaterial({
            color: 0x22c55e,
            transparent: true,
            opacity: 0.28,
          })
        )
      );
      arch.position.set(0, 7.2, z);
      this.root.add(arch);
    }

    const floor = new THREE.Mesh(
      this.track(new THREE.PlaneGeometry(18, 55)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0x081312,
          roughness: 0.14,
          metalness: 0.9,
        })
      )
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.6, -12);
    this.root.add(floor);
  }

  private buildDataHelixAndCore(): void {
    const nodeGeo = this.track(new THREE.OctahedronGeometry(0.18, 0));
    const mat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x86efac,
        emissive: 0x22c55e,
        emissiveIntensity: 1.25,
      })
    );
    for (let i = 0; i < 36; i++) {
      const a = i * 0.45;
      const m = new THREE.Mesh(nodeGeo, mat);
      m.position.set(Math.cos(a) * 1.45, -1.0 + i * 0.22, -10.5 + Math.sin(a) * 1.45);
      this.root.add(m);
      this.helices.push(m);
    }

    this.memoryCore = new THREE.Mesh(
      this.track(new THREE.DodecahedronGeometry(0.75, 0)),
      this.track(
        new THREE.MeshStandardMaterial({
          color: 0xd1fae5,
          emissive: 0x22c55e,
          emissiveIntensity: 1.8,
          roughness: 0.08,
          metalness: 0.85,
          flatShading: true,
        })
      )
    );
    this.memoryCore.position.set(0, 3.0, -10.5);
    this.memoryCore.visible = false;
    this.root.add(this.memoryCore);
  }

  private buildArticleMonoliths(): void {
    const positions = [
      [-4.2, 2.2, -3.5],
      [0, 2.8, -5.8],
      [4.2, 2.2, -3.5],
    ];
    ARTICLES.forEach((article, i) => {
      const pos = positions[i] ?? [0, 2.4, -4.5];
      const accent = new THREE.Color(article.accentHex);
      const mat = this.track(
        new THREE.MeshStandardMaterial({
          color: 0x10221e,
          emissive: accent,
          emissiveIntensity: 0.55,
          roughness: 0.16,
          metalness: 0.88,
        })
      );
      const mesh = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.9, 2.5, 0.18)), mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.rotation.y = pos[0] * -0.09;
      mesh.userData.articleSlug = article.slug;
      this.root.add(mesh);
      this.nodes.push({ article, mesh, mat, baseY: pos[1] });
    });
  }

  public update(t: number, dt: number, reducedMotion: boolean): void {
    const m = reducedMotion ? 0.2 : 1.0;
    this.restoreAmount = THREE.MathUtils.lerp(
      this.restoreAmount,
      this.restored ? 1 : 0,
      dt * 1.8
    );

    this.helices.forEach((h, i) => {
      const a = i * 0.45 + t * (0.55 + this.restoreAmount * 1.1) * m;
      h.position.x = Math.cos(a) * (1.45 - this.restoreAmount * 0.3);
      h.position.z = -10.5 + Math.sin(a) * (1.45 - this.restoreAmount * 0.3);
    });

    this.memoryCore.visible = this.restoreAmount > 0.2;
    this.memoryCore.rotation.y += dt * 0.85 * m;
    this.memoryCore.scale.setScalar(Math.max(0.01, this.restoreAmount * 1.2));

    this.nodes.forEach((n, idx) => {
      const hovered = this.hoveredSlug === n.article.slug;
      n.mesh.position.y = n.baseY + Math.sin(t * 0.85 + idx * 1.2) * 0.18 * m;
      n.mat.emissiveIntensity = hovered ? 1.5 : 0.48 + this.restoreAmount * 0.45;
      n.mesh.scale.setScalar(THREE.MathUtils.lerp(n.mesh.scale.x, hovered ? 1.1 : 1.0, dt * 6));
    });
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
