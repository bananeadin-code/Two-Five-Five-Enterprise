import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { type Theme, ThemeService } from '@core/theme/theme';

type Sphere = readonly [x: number, y: number, z: number, radius: number];

const CLOUD_SPHERES: readonly Sphere[] = [
  [-1.25, -0.25, 0, 0.95],
  [0, 0.35, 0, 1.2],
  [1.2, -0.2, 0, 0.9],
  [0.45, -0.55, 0, 0.85],
  [-0.5, -0.6, 0, 0.8],
];
const NODE_COUNT = 170;
const SHELL_THICKNESS = 0.35;
const DEPTH_SCALE = 0.6;
const LINK_DISTANCE = 0.62;
const MAX_LINKS_PER_NODE = 4;
const THEME_DAMPING = 5;

interface CloudPalette {
  readonly low: number;
  readonly high: number;
  readonly link: number;
  readonly linkOpacity: number;
  readonly size: number;
}

const PALETTES: Record<Theme, CloudPalette> = {
  light: { low: 0x1663df, high: 0x5fa8ff, link: 0x5fa8ff, linkOpacity: 0.4, size: 0.075 },
  dark: { low: 0x4a88f0, high: 0xd6e9ff, link: 0x6fb2ff, linkOpacity: 0.5, size: 0.085 },
};

function supportsWebGl(): boolean {
  if (
    typeof WebGL2RenderingContext === 'undefined' &&
    typeof WebGLRenderingContext === 'undefined'
  ) {
    return false;
  }
  try {
    const probe = document.createElement('canvas');
    return !!(probe.getContext('webgl2') ?? probe.getContext('webgl'));
  } catch {
    return false;
  }
}

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distanceTo(sphere: Sphere, x: number, y: number, z: number): number {
  const [cx, cy, cz] = sphere;
  return Math.hypot(x - cx, y - cy, (z - cz) / DEPTH_SCALE);
}

function cloudShellPoints(count: number): number[][] {
  const random = seededRandom(255);
  const points: number[][] = [];
  while (points.length < count) {
    const x = random() * 4.6 - 2.35;
    const y = random() * 3.2 - 1.6;
    const z = (random() * 2 - 1) * DEPTH_SCALE * 1.2;
    const inside = CLOUD_SPHERES.some((s) => distanceTo(s, x, y, z) <= s[3]);
    const deep = CLOUD_SPHERES.some((s) => distanceTo(s, x, y, z) <= s[3] - SHELL_THICKNESS);
    if (inside && !deep) {
      points.push([x, y, z]);
    }
  }
  return points;
}

function linkSegments(points: number[][]): number[] {
  const links = new Array<number>(points.length).fill(0);
  const segments: number[] = [];
  points.forEach((a, i) => {
    for (let j = i + 1; j < points.length; j++) {
      const b = points[j];
      if (!b || (links[i] ?? 0) >= MAX_LINKS_PER_NODE || (links[j] ?? 0) >= MAX_LINKS_PER_NODE) {
        continue;
      }
      const distance = Math.hypot(
        (a[0] ?? 0) - (b[0] ?? 0),
        (a[1] ?? 0) - (b[1] ?? 0),
        (a[2] ?? 0) - (b[2] ?? 0),
      );
      if (distance < LINK_DISTANCE) {
        segments.push(...a, ...b);
        links[i] = (links[i] ?? 0) + 1;
        links[j] = (links[j] ?? 0) + 1;
      }
    }
  });
  return segments;
}

@Component({
  selector: 'app-infra-cloud',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (supported()) {
      <canvas #canvas class="block h-full w-full" aria-hidden="true"></canvas>
    } @else {
      <img
        src="brand/logo-mark.png"
        alt=""
        width="534"
        height="355"
        class="pointer-events-none h-full w-full object-contain select-none"
      />
    }
  `,
  host: { class: 'block aspect-[4/3]' },
})
export class InfraCloud {
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private readonly theme = inject(ThemeService).theme;
  private applyTheme: ((theme: Theme) => void) | null = null;

  protected readonly supported = signal(true);

  constructor() {
    effect(() => {
      const theme = this.theme();
      this.applyTheme?.(theme);
    });
    afterNextRender(() => void this.start());
  }

  private async start(): Promise<void> {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas || !supportsWebGl()) {
      this.supported.set(false);
      return;
    }

    const THREE = await import('three');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const points = cloudShellPoints(NODE_COUNT);
    const gradient = (palette: CloudPalette) => {
      const low = new THREE.Color(palette.low);
      const high = new THREE.Color(palette.high);
      const mixed = new THREE.Color();
      return Float32Array.from(
        points.flatMap(([, y]) => {
          mixed.lerpColors(low, high, THREE.MathUtils.clamp(((y ?? 0) + 1.2) / 2.6, 0, 1));
          return [mixed.r, mixed.g, mixed.b];
        }),
      );
    };
    const lightColors = gradient(PALETTES.light);
    const darkColors = gradient(PALETTES.dark);
    const colorAttribute = new THREE.Float32BufferAttribute(lightColors.slice(), 3);

    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    nodeGeometry.setAttribute('color', colorAttribute);
    const nodeMaterial = new THREE.PointsMaterial({
      size: PALETTES.light.size,
      vertexColors: true,
    });

    const linkGeometry = new THREE.BufferGeometry();
    linkGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(linkSegments(points), 3),
    );
    const linkMaterial = new THREE.LineBasicMaterial({
      color: PALETTES.light.link,
      transparent: true,
      opacity: PALETTES.light.linkOpacity,
    });
    const lightLink = new THREE.Color(PALETTES.light.link);
    const darkLink = new THREE.Color(PALETTES.dark.link);

    let mix = 0;
    let mixTarget = 0;
    let running = false;
    const paint = (amount: number) => {
      const target = colorAttribute.array;
      for (let i = 0; i < target.length; i++) {
        target[i] = THREE.MathUtils.lerp(lightColors[i] ?? 0, darkColors[i] ?? 0, amount);
      }
      colorAttribute.needsUpdate = true;
      linkMaterial.color.lerpColors(lightLink, darkLink, amount);
      linkMaterial.opacity = THREE.MathUtils.lerp(
        PALETTES.light.linkOpacity,
        PALETTES.dark.linkOpacity,
        amount,
      );
      nodeMaterial.size = THREE.MathUtils.lerp(PALETTES.light.size, PALETTES.dark.size, amount);
    };

    const cloud = new THREE.Group();
    cloud.add(new THREE.LineSegments(linkGeometry, linkMaterial));
    cloud.add(new THREE.Points(nodeGeometry, nodeMaterial));
    cloud.rotation.x = 0.12;
    scene.add(cloud);

    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      if (clientWidth === 0 || clientHeight === 0) {
        return;
      }
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    this.applyTheme = (theme) => {
      mixTarget = theme === 'dark' ? 1 : 0;
      if (running) {
        return;
      }
      mix = mixTarget;
      paint(mix);
      renderer.render(scene, camera);
    };
    this.applyTheme(this.theme());
    resize();

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const timer = new THREE.Timer();
    timer.connect(document);
    const animate = () => {
      timer.update();
      const delta = timer.getDelta();
      const elapsed = timer.getElapsed();
      if (mix !== mixTarget) {
        mix = THREE.MathUtils.damp(mix, mixTarget, THEME_DAMPING, delta);
        if (Math.abs(mix - mixTarget) < 0.002) {
          mix = mixTarget;
        }
        paint(mix);
      }
      cloud.rotation.y = THREE.MathUtils.damp(
        cloud.rotation.y,
        Math.sin(elapsed * 0.15) * 0.45 + pointer.x * 0.3,
        2.5,
        delta,
      );
      cloud.rotation.x = THREE.MathUtils.damp(
        cloud.rotation.x,
        0.12 + pointer.y * 0.15,
        2.5,
        delta,
      );
      renderer.render(scene, camera);
    };

    let visibility: IntersectionObserver | null = null;
    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      visibility = new IntersectionObserver(([entry]) => {
        running = !!entry?.isIntersecting;
        if (!running && mix !== mixTarget) {
          mix = mixTarget;
          paint(mix);
        }
        renderer.setAnimationLoop(running ? animate : null);
      });
      visibility.observe(canvas);
    }

    this.destroyRef.onDestroy(() => {
      this.applyTheme = null;
      renderer.setAnimationLoop(null);
      visibility?.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      timer.dispose();
      nodeGeometry.dispose();
      nodeMaterial.dispose();
      linkGeometry.dispose();
      linkMaterial.dispose();
      renderer.dispose();
    });
  }
}
