// Simulasi latar beranda ala space shooter: bintang turun, kapal menembak kubus.

export interface Point {
  x: number;
  y: number;
}

export interface Star extends Point {
  layer: 0 | 1 | 2;
}

export interface World {
  width: number;
  height: number;
  time: number;
  stars: Star[];
  bolts: Point[];
  cubes: Point[];
  sparks: (Point & { vx: number; vy: number; life: number })[];
  nextBolt: number;
  nextCube: number;
}

export const CUBE_SIZE = 14;
const STAR_SPEED = [10, 24, 48];

export function createWorld(width: number, height: number, random = Math.random): World {
  const stars = Array.from({ length: Math.round((width * height) / 9000) }, (_, i) => ({
    x: random() * width,
    y: random() * height,
    layer: (i % 3) as Star["layer"],
  }));
  return { width, height, time: 0, stars, bolts: [], cubes: [], sparks: [], nextBolt: 0, nextCube: 0.5 };
}

/** Kapal meluncur bolak-balik di dasar bidang. */
export function shipAt(world: World): Point {
  return { x: world.width * (0.5 + 0.42 * Math.sin(world.time * 0.35)), y: world.height - 34 };
}

export function step(world: World, dt: number, random = Math.random): void {
  world.time += dt;

  for (const star of world.stars) {
    star.y += STAR_SPEED[star.layer] * dt;
    if (star.y > world.height) {
      star.y = 0;
      star.x = random() * world.width;
    }
  }

  world.nextBolt -= dt;
  if (world.nextBolt <= 0) {
    world.nextBolt = 0.55;
    const ship = shipAt(world);
    world.bolts.push({ x: ship.x, y: ship.y - 16 });
  }

  world.nextCube -= dt;
  if (world.nextCube <= 0) {
    world.nextCube = 1.3;
    world.cubes.push({ x: 20 + random() * Math.max(world.width - 40, 0), y: -CUBE_SIZE });
  }

  for (const bolt of world.bolts) bolt.y -= 420 * dt;
  for (const cube of world.cubes) cube.y += 45 * dt;

  for (const bolt of [...world.bolts]) {
    const hit = world.cubes.findIndex(
      (c) => Math.abs(c.x - bolt.x) < CUBE_SIZE && Math.abs(c.y - bolt.y) < CUBE_SIZE
    );
    if (hit < 0) continue;
    const [cube] = world.cubes.splice(hit, 1);
    world.bolts.splice(world.bolts.indexOf(bolt), 1);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      world.sparks.push({ x: cube.x, y: cube.y, vx: Math.cos(angle) * 90, vy: Math.sin(angle) * 90, life: 0.45 });
    }
  }

  for (const spark of world.sparks) {
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.life -= dt;
  }

  world.bolts = world.bolts.filter((b) => b.y > -20);
  world.cubes = world.cubes.filter((c) => c.y < world.height + CUBE_SIZE);
  world.sparks = world.sparks.filter((s) => s.life > 0);
}
