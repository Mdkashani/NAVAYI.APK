import { View } from "react-native";
import { CourtyardHouse } from "@/components/navayi/courtyard-house";
import type { HouseFeature } from "@/lib/scene/house-scene";

type Props = { onFeaturePress?: (feature: HouseFeature) => void; height?: number };

export default function ThreeHouseScene({ height = 340 }: Props) {
  return <View style={{ height, width: "100%" }}><CourtyardHouse /></View>;
}
