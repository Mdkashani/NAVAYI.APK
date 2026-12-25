import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo } from "react";
import { errorReporter } from "@/lib/observability/error-reporter";
import { createErrorPersistence } from "@/lib/observability/error-persistence";

export function ErrorDiagnosticsManager() {
  const persistence = useMemo(
    () => createErrorPersistence(AsyncStorage, errorReporter),
    [],
  );

  useEffect(() => {
    void persistence.start();
    return () => { void persistence.stop(); };
  }, [persistence]);

  return null;
}
