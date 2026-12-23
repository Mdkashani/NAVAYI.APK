export type HouseGeometry = "floor" | "box" | "water" | "glass" | "arch" | "cylinder" | "roof" | "garden";
export type HouseFeature =
  | "living-light" | "soundscapes" | "live-conversation" | "sleep" | "living-memory"
  | "memories-album" | "vip" | "library" | "create";
export type HouseObject = {
  id: string;
  geometry: HouseGeometry;
  position: { x: number; y: number; z: number };
  size: { width: number; height: number; depth: number };
  material: "stone" | "water" | "stained-glass" | "wood" | "tile" | "greenery" | "metal";
  color: string;
  opacity?: number;
  feature?: HouseFeature;
  label?: string;
};

export const HOUSE_SCENE = {
  floors: 1,
  cutaway: true,
  courtyardCenter: { x: 0, y: 0, z: 0 },
  inspiration: "Iranian courtyard house; Nasir al-Mulk reference is light and color only; no floor plan or religious layout is copied.",
  objects: [
    { id: "ground", geometry: "floor", position: { x: 0, y: -0.12, z: 0 }, size: { width: 15, height: 0.24, depth: 12 }, material: "stone", color: "#B99D7D" },
    { id: "courtyard", geometry: "floor", position: { x: 0, y: 0, z: 0 }, size: { width: 7.8, height: 0.12, depth: 6.6 }, material: "tile", color: "#153C62" },
    { id: "central-pool", geometry: "water", position: { x: 0, y: 0.08, z: 0 }, size: { width: 3.2, height: 0.08, depth: 1.65 }, material: "water", color: "#42C6C3" },
    { id: "north-iwan", geometry: "arch", position: { x: 0, y: 0.12, z: -4.25 }, size: { width: 4.1, height: 3.1, depth: 1.35 }, material: "stone", color: "#D6B36A" },
    { id: "west-room-floor", geometry: "floor", position: { x: -5.15, y: 0.04, z: 0 }, size: { width: 3.3, height: 0.12, depth: 5.2 }, material: "tile", color: "#EFE5D2" },
    { id: "west-outer-wall", geometry: "box", position: { x: -6.78, y: 1.45, z: 0 }, size: { width: 0.16, height: 2.9, depth: 5.2 }, material: "stone", color: "#EFE5D2" },
    { id: "west-north-wall", geometry: "box", position: { x: -5.15, y: 1.45, z: -2.58 }, size: { width: 3.3, height: 2.9, depth: 0.16 }, material: "stone", color: "#EFE5D2" },
    { id: "west-south-wall", geometry: "box", position: { x: -5.15, y: 1.45, z: 2.58 }, size: { width: 3.3, height: 2.9, depth: 0.16 }, material: "stone", color: "#EFE5D2" },
    { id: "west-inner-wall-north", geometry: "box", position: { x: -3.52, y: 1.45, z: -1.8 }, size: { width: 0.16, height: 2.9, depth: 1.55 }, material: "stone", color: "#EFE5D2" },
    { id: "west-inner-wall-south", geometry: "box", position: { x: -3.52, y: 1.45, z: 2.0 }, size: { width: 0.16, height: 2.9, depth: 1.15 }, material: "stone", color: "#EFE5D2" },
    { id: "east-room-floor", geometry: "floor", position: { x: 5.15, y: 0.04, z: 0 }, size: { width: 3.3, height: 0.12, depth: 5.2 }, material: "tile", color: "#EFE5D2" },
    { id: "east-outer-wall", geometry: "box", position: { x: 6.78, y: 1.45, z: 0 }, size: { width: 0.16, height: 2.9, depth: 5.2 }, material: "stone", color: "#EFE5D2" },
    { id: "east-north-wall", geometry: "box", position: { x: 5.15, y: 1.45, z: -2.58 }, size: { width: 3.3, height: 2.9, depth: 0.16 }, material: "stone", color: "#EFE5D2" },
    { id: "east-south-wall", geometry: "box", position: { x: 5.15, y: 1.45, z: 2.58 }, size: { width: 3.3, height: 2.9, depth: 0.16 }, material: "stone", color: "#EFE5D2" },
    { id: "east-inner-wall-north", geometry: "box", position: { x: 3.52, y: 1.45, z: -1.8 }, size: { width: 0.16, height: 2.9, depth: 1.55 }, material: "stone", color: "#EFE5D2" },
    { id: "east-inner-wall-south", geometry: "box", position: { x: 3.52, y: 1.45, z: 2.0 }, size: { width: 0.16, height: 2.9, depth: 1.15 }, material: "stone", color: "#EFE5D2" },
    { id: "south-room-floor", geometry: "floor", position: { x: 0, y: 0.04, z: 4.75 }, size: { width: 8.2, height: 0.12, depth: 2.2 }, material: "tile", color: "#EFE5D2" },
    { id: "south-back-wall", geometry: "box", position: { x: 0, y: 1.45, z: 5.82 }, size: { width: 8.2, height: 2.9, depth: 0.16 }, material: "stone", color: "#EFE5D2" },
    { id: "south-west-wall", geometry: "box", position: { x: -4.08, y: 1.45, z: 4.75 }, size: { width: 0.16, height: 2.9, depth: 2.2 }, material: "stone", color: "#EFE5D2" },
    { id: "south-east-wall", geometry: "box", position: { x: 4.08, y: 1.45, z: 4.75 }, size: { width: 0.16, height: 2.9, depth: 2.2 }, material: "stone", color: "#EFE5D2" },
    { id: "west-roof", geometry: "roof", position: { x: -5.15, y: 3.02, z: 0 }, size: { width: 3.55, height: 0.2, depth: 5.45 }, material: "wood", color: "#6E4D3B", opacity: 0.22 },
    { id: "east-roof", geometry: "roof", position: { x: 5.15, y: 3.02, z: 0 }, size: { width: 3.55, height: 0.2, depth: 5.45 }, material: "wood", color: "#6E4D3B", opacity: 0.22 },
    { id: "south-roof", geometry: "roof", position: { x: 0, y: 3.02, z: 4.75 }, size: { width: 8.45, height: 0.2, depth: 2.45 }, material: "wood", color: "#6E4D3B", opacity: 0.22 },
    { id: "west-stained-window", geometry: "glass", position: { x: -3.48, y: 1.85, z: 0.35 }, size: { width: 0.12, height: 1.55, depth: 1.35 }, material: "stained-glass", color: "#42C6C3", feature: "living-light", label: "Living Light" },
    { id: "east-stained-window", geometry: "glass", position: { x: 3.48, y: 1.85, z: 0.35 }, size: { width: 0.12, height: 1.55, depth: 1.35 }, material: "stained-glass", color: "#C98286", feature: "living-light", label: "Living Light" },
    { id: "garden", geometry: "garden", position: { x: -4.2, y: 0.08, z: -4.2 }, size: { width: 2.6, height: 0.3, depth: 2.2 }, material: "greenery", color: "#426B53", feature: "soundscapes", label: "Soundscapes" },
    { id: "gramophone", geometry: "cylinder", position: { x: -5.05, y: 0.65, z: -0.8 }, size: { width: 0.8, height: 1.1, depth: 0.8 }, material: "metal", color: "#D6B36A", feature: "live-conversation", label: "Live Conversation" },
    { id: "bed", geometry: "box", position: { x: 5.1, y: 0.42, z: -0.6 }, size: { width: 1.7, height: 0.65, depth: 2.1 }, material: "wood", color: "#6E4D3B", feature: "sleep", label: "Sleep" },
    { id: "memory-wall", geometry: "box", position: { x: -5.2, y: 1.45, z: 1.6 }, size: { width: 0.18, height: 1.6, depth: 1.5 }, material: "wood", color: "#6E4D3B", feature: "living-memory", label: "Living Memory" },
    { id: "memories-album", geometry: "box", position: { x: -4.55, y: 0.8, z: 1.7 }, size: { width: 0.65, height: 0.12, depth: 0.85 }, material: "wood", color: "#D6B36A", feature: "memories-album", label: "Memories Album" },
    { id: "vip-chest", geometry: "box", position: { x: 5.45, y: 0.45, z: 1.75 }, size: { width: 0.9, height: 0.75, depth: 0.7 }, material: "wood", color: "#6E4D3B", feature: "vip", label: "VIP" },
    { id: "library-shelf", geometry: "box", position: { x: 4.35, y: 1.35, z: 1.75 }, size: { width: 0.25, height: 1.7, depth: 1.3 }, material: "wood", color: "#6E4D3B", feature: "library", label: "Library" },
    { id: "create-desk", geometry: "box", position: { x: 0, y: 0.75, z: 5.25 }, size: { width: 1.8, height: 0.15, depth: 0.85 }, material: "wood", color: "#6E4D3B", feature: "create", label: "Create" },
  ] satisfies HouseObject[],
};

const OBJECT_INDEX = new Map(HOUSE_SCENE.objects.map((object) => [object.id, object]));
export function getHouseObject(id: string): HouseObject | undefined {
  return OBJECT_INDEX.get(id);
}
export function getFeatureObject(feature: HouseFeature): HouseObject | undefined {
  return HOUSE_SCENE.objects.find((object) => object.feature === feature);
}
