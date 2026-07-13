import { logout } from "@/features/Auth";
import { logoutAction } from "@/features/Auth/actions";
import { resetCart } from "@/features/Cart";
import { queryClient, resetCacheForNewUser } from "@/hooks/Queries/queryClient";
import { useAppDispatch } from "@/hooks/reduxHooks";
import { useCallback } from "react";

/**
 * useSessionLogout
 * ----------------
 * Single source of truth for tearing down a session locally. Guarantees that
 * every logout path (manual logout, account deletion, expired session) clears
 * the *same* set of state, so no stale data leaks between sessions/users:
 *
 *   - in-memory React Query cache (+ any in-flight requests)
 *   - persisted React Query cache in AsyncStorage
 *   - stale auth-related AsyncStorage keys (token / user / location)
 *   - redux auth state
 *   - redux cart mirror (`productsQuantities`)
 *
 * The redux dispatch is done last so the cache is already empty by the time
 * the navigation guards react to `isAuthed` flipping to false.
 */
export function useSessionLogout() {
  const dispatch = useAppDispatch();

  const clearSession = useCallback(async () => {
    try {
      queryClient.cancelQueries();
      queryClient.clear();
    } catch {
      // ignore — clearing cache must never block logout
    }
    await resetCacheForNewUser().catch(() => {});
    await logoutAction().catch(() => {});
    dispatch(logout());
    dispatch(resetCart());
  }, [dispatch]);

  return { clearSession };
}
