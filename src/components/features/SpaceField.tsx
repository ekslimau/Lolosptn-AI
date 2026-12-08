"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/config/copy";
import { CUBE_SIZE, createWorld, shipAt, step, type World } from "@/lib/spaceField";
import { cn, focusRing } from "@/components/ui";

// Kapal dot-matrix, senada dengan toga di beranda
const SHIP = ["...#...", "..###..", "..###..", ".#####.", "#######", "##.#.##", "#.....#"];
const DOT = 4;
const TOKENS = [
  "fg",
  "fg-muted",
  "line-strong",
  "link",
  "tower-reach-top",
  "tower-reach-left",
  "tower-reach-right",
] as const;
type Palette = Record<(typeof TOKENS)[number], string> & { dark: boolean };

function readPalette(): Palette {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const colors = Object.fromEntries(
    TOKENS.map((t) => [t, style.getPropertyValue(`--color-${t}`).trim()])
  ) as Record<(typeof TOKENS)[number], string>;
  return { ...colors, dark: root.dataset.theme === "dark" };
}

function polygon(ctx: CanvasRenderingContext2D, color: string, points: [number, number][]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.fill();
}

// Gelap: langit berbintang. Terang: coretan tinta di kertas, lebih samar agar teks tetap bersih.
function draw(ctx: CanvasRenderingContext2D, world: World, color: Palette) {
  ctx.clearRect(0, 0, world.width, world.height);

  if (color.dark) {
    ctx.globalAlpha = 0.7;
    const starColors = [color["line-strong"], color["fg-muted"], color.link];
    for (const star of world.stars) {
      ctx.fillStyle = starColors[star.layer];
      ctx.fillRect(star.x, star.y, star.layer + 1, star.layer + 1);
    }
  } else {
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = color["line-strong"];
    for (const star of world.stars) {
      if (star.layer !== 0) continue;
      ctx.fillRect(star.x - 3, star.y, 7, 1);
      ctx.fillRect(star.x, star.y - 3, 1, 7);
    }
  }

  ctx.globalAlpha = color.dark ? 0.55 : 0.45;
  const r = CUBE_SIZE / 2 + 2;
  for (const { x, y } of world.cubes) {
    polygon(ctx, color["tower-reach-top"], [[x, y - r], [x + r, y - r / 2], [x, y], [x - r, y - r / 2]]);
    polygon(ctx, color["tower-reach-left"], [[x - r, y - r / 2], [x, y], [x, y + r], [x - r, y + r / 2]]);
    polygon(ctx, color["tower-reach-right"], [[x + r, y - r / 2], [x, y], [x, y + r], [x + r, y + r / 2]]);
  }

  ctx.fillStyle = color.dark ? color["tower-reach-top"] : color["fg-muted"];
  for (const spark of world.sparks) ctx.fillRect(spark.x, spark.y, 3, 3);

  ctx.fillStyle = color.link;
  for (const bolt of world.bolts) ctx.fillRect(bolt.x - 1.5, bolt.y, 3, 12);

  ctx.fillStyle = color.dark ? color.link : color.fg;
  const ship = shipAt(world);
  SHIP.forEach((row, y) =>
    [...row].forEach((dot, x) => {
      if (dot === ".") return;
      ctx.beginPath();
      ctx.arc(ship.x + (x - 3) * DOT, ship.y + (y - 3) * DOT, DOT / 2, 0, Math.PI * 2);
      ctx.fill();
    })
  );
}

/** Latar animasi beranda. Diam bila pengguna meminta gerak dikurangi. */
export function SpaceField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const syncRef = useRef(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let color = readPalette();
    let world = createWorld(0, 0);
    let frame = 0;
    let last = 0;
    let visible = true;

    const tick = (now: number) => {
      // Jeda panjang (tab disembunyikan) tidak boleh melempar objek jauh
      step(world, Math.min((now - last) / 1000, 0.05));
      last = now;
      draw(ctx, world, color);
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (!visible || pausedRef.current || reduced.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    syncRef.current = sync;

    const resize = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      world = createWorld(width, height);
      draw(ctx, world, color);
      sync();
    });
    resize.observe(canvas);

    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    view.observe(canvas);

    const theme = new MutationObserver(() => {
      color = readPalette();
      draw(ctx, world, color);
    });
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    reduced.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      theme.disconnect();
      reduced.removeEventListener("change", sync);
    };
  }, []);

  function toggle() {
    pausedRef.current = !paused;
    setPaused(!paused);
    syncRef.current();
  }

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 -z-10 size-full" />
      <button
        type="button"
        aria-pressed={paused}
        aria-label={copy.hero.pauseBackground}
        title={copy.hero.pauseBackground}
        onClick={toggle}
        className={cn(
          "absolute top-2 right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-line bg-surface text-fg motion-reduce:hidden",
          focusRing
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4">
          {paused ? <path d="M6 4l10 6-10 6z" /> : <path d="M5 4h4v12H5zM11 4h4v12h-4z" />}
        </svg>
      </button>
    </>
  );
}
