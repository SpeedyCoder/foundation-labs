import { useSyncExternalStore } from "react";

const noSubscription = () => () => undefined;

/** False in the prerendered HTML and while hydrating, true from then on. */
export function useIsHydrated() {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}
