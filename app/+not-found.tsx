import { useRouter } from "expo-router";

import { NavayiScreen } from "@/components/navayi/ui";
import { StatePanel } from "@/components/navayi/design-system";

/** Route fallback: unknown paths and broken deep links land here, never on a blank screen. */
export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <NavayiScreen scroll={false} contentStyle={{ flex: 1, justifyContent: "center" }}>
      <StatePanel kind="error" title="This place is not in the house" message="The link may be old. Let us take you home." onRetry={() => router.replace("/")} />
    </NavayiScreen>
  );
}
