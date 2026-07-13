import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import React, { useMemo } from 'react';
import { AppState, Platform } from 'react-native';

// 1) Track connectivity (online/offline)
onlineManager.setEventListener(setOnline => {
  return NetInfo.addEventListener(state => {
    // Handle null values for isInternetReachable
    const isConnected = state.isConnected === true;
    const isReachable = state.isInternetReachable ?? true; // Treat null as reachable
    setOnline(isConnected && isReachable);
  });
});

// 2) Track app focus (foreground/background)
focusManager.setEventListener(handleFocus => {
  const sub = AppState.addEventListener('change', state => {
    handleFocus(state === 'active');
  });
  return () => sub.remove();
});

// 3) Build the QueryClient
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache duration
      staleTime: 2 * 60 * 1000, // 2 minutes
      gcTime: 24 * 60 * 60 * 1000, // 24 hours

      // CRITICAL: Use offlineFirst to return cached data when offline
      networkMode: 'offlineFirst', // ✅ Returns cache immediately when offline

      // Refetch behavior
      refetchOnMount: true, // ✅ Respects staleTime, refetches if stale
      refetchOnReconnect: true, // Refetch when connection restored
      refetchOnWindowFocus: true, // Refetch when app comes to foreground

      // Retry logic
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.status >= 400 && error?.status < 500) {
          return false;
        }
        // Retry up to 2 times for network/server errors
        return failureCount < 2;
      },
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Remove global placeholderData - handle per query if needed
      // placeholderData: undefined,
    },
    mutations: {
      // Mutations should queue when offline
      networkMode: 'offlineFirst', // ✅ Queue mutations when offline
      retry: 2,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

type PersistedQueryProviderProps = {
  userKey?: string | null;
  children: React.ReactNode;
};

export const PersistedQueryProvider = ({ userKey, children }: PersistedQueryProviderProps) => {
  const cacheKey = useMemo(() => `RQ_CACHE_V1_${userKey ?? 'anon'}`, [userKey]);
  const buster = useMemo(() => `${Platform.OS}:v1:${userKey ?? 'anon'}`, [userKey]);

  const userPersister = useMemo(
    () =>
      createAsyncStoragePersister({
        storage: AsyncStorage,
        key: cacheKey,
        throttleTime: 1000,
      }),
    [cacheKey]
  );

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: userPersister,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        buster,
        // Only persist successful queries
        dehydrateOptions: {
          shouldDehydrateQuery: query => {
            return query.state.status === 'success';
          },
        },
      }}
      onSuccess={() => {
        // Resume any mutations that were paused while offline
        queryClient.resumePausedMutations().then(() => {
          // Invalidate queries after mutations succeed
          queryClient.invalidateQueries();
        });
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
};

export const resetCacheForNewUser = async () => {
  try {
    // Optional: Clear persisted cache from AsyncStorage
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(key => key.startsWith('RQ_CACHE_V1_'));
    if (cacheKeys.length > 0) {
      await AsyncStorage.multiRemove(cacheKeys);
    }
  } catch (error) {
    console.error('Error resetting cache:', error);
    throw error;
  }
};

// Utility: Check if we're online
export const isOnline = () => onlineManager.isOnline();

// Utility: Force refetch all queries
export const refetchAllQueries = () => {
  return queryClient.refetchQueries({ type: 'active' });
};

// Utility: Clear cache for specific user
export const clearUserCache = async (userKey: string) => {
  const cacheKey = `RQ_CACHE_V1_${userKey}`;
  await AsyncStorage.removeItem(cacheKey);
};