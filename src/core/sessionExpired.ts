import { store } from "@/core/store";
import { logout } from "@/features/Auth";
import { resetCart } from "@/features/Cart";
import { queryClient, resetCacheForNewUser } from "@/hooks/Queries/queryClient";

/**
 * Centralized "session expired" handler.
 *
 * Called by the API client when the backend rejects the token (HTTP 401).
 * It is intentionally guarded so that a burst of parallel 401 responses
 * results in a single, clean logout instead of repeated dispatches.
 */

let handling = false;

export async function handleSessionExpired(): Promise<void> {
  const { auth } = store.getState();

  // Nothing to do if we were never authenticated, or a logout is already
  // in progress (prevents a 401 storm from thrashing state / navigation).
  if (!auth?.token || handling) return;

  handling = true;
  try {
    queryClient.cancelQueries();
    queryClient.clear();
    await resetCacheForNewUser().catch(() => {});
    store.dispatch(logout());
    store.dispatch(resetCart());
  } finally {
    // Brief cooldown so trailing 401s from the same expiry are ignored,
    // while still allowing a genuine future expiry to be handled.
    setTimeout(() => {
      handling = false;
    }, 1500);
  }
}
