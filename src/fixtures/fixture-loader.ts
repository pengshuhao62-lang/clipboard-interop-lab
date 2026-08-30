import type { Fixture, FixtureManifest } from "./fixture-schema";

export async function loadFixtureManifest(baseUrl = "fixtures/"): Promise<FixtureManifest> {
  const response = await fetch(`${baseUrl}manifest.json`, { cache: "no-store" });
  if (!response.ok) throw new Error(`fixture manifest request failed: ${response.status}`);
  const manifest = await response.json() as FixtureManifest;
  if (manifest.schemaVersion !== "0.1" || !Array.isArray(manifest.fixtures)) {
    throw new Error("invalid fixture manifest");
  }
  return manifest;
}

export function getFixture(manifest: FixtureManifest, id: string): Fixture {
  const fixture = manifest.fixtures.find((item) => item.id === id);
  if (!fixture) throw new Error(`fixture not found: ${id}`);
  return fixture;
}
