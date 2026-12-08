import { describe, expect, it } from "vitest";
import { createWorld, step } from "./spaceField";

describe("latar space shooter", () => {
  it("tembakan yang kena menghapus tembakan dan kubus", () => {
    const world = createWorld(400, 400, () => 0.5);
    world.nextBolt = world.nextCube = 99;
    world.bolts = [{ x: 100, y: 200 }];
    world.cubes = [{ x: 100, y: 195 }];
    step(world, 0.016);
    expect(world.bolts).toHaveLength(0);
    expect(world.cubes).toHaveLength(0);
    expect(world.sparks).toHaveLength(8);
  });

  it("objek tidak menumpuk tanpa batas", () => {
    const world = createWorld(800, 600, () => 0.5);
    for (let i = 0; i < 60 * 120; i++) step(world, 1 / 60, () => 0.9);
    expect(world.bolts.length).toBeLessThan(10);
    expect(world.cubes.length).toBeLessThan(15);
  });
});
