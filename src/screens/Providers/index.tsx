import { Container, FilterModal, Input, PaddingView, } from "@/comman";
import { AppBottomSheetRef } from '@/comman/AppBottomSheetModal';
import { ProvidersList } from "@/components";
import { currentLocation, getDefaultAddress } from '@/features/General/locationSlice';
import { useProviders } from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useIsOnline } from '@/hooks/useIsOnline';
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from 'react-native-safe-area-context';

const Providers = () => {
  const [filters, setFilters] = useState<any>(null)
  const [search, setSearch] = useState<string>('');
  const [isReadyToFetch, setIsReadyToFetch] = useState<boolean>(false);
  const { data: providers, isPending: isProvidersPending, refetch: refreshProvider } = useProviders(filters, isReadyToFetch)
  const savedLocation = useAppSelector(state => state.location);
  const { t } = useTranslation();
  const filterModalRef = useRef<AppBottomSheetRef>(null);
  const dispatch = useAppDispatch();
  const { location, error, loading } = useCurrentLocation();
  const isOnline = useIsOnline();
  useScreenStatusBar({ style: 'dark' });

  const updateCurrentLocation = useCallback((currLoc: any) => {
    if (!currLoc?.latitude || !currLoc?.longitude) return;
    const hasChanged =
      !savedLocation ||
      savedLocation.latitude !== currLoc.latitude ||
      savedLocation.longitude !== currLoc.longitude;
    if (hasChanged) {
      dispatch(currentLocation(currLoc));
    }
  }, [dispatch, savedLocation]);

  useEffect(() => {
    // `savedLocation` is the whole location slice — it gets a new reference
    // (and re-runs this effect) whenever `defaultAddress` updates too, e.g.
    // from the getDefaultAddress() dispatch below. A previous version did
    // `setFilters(coords)` here, replacing the whole filters object and
    // silently wiping out any sort_by/sort_order/city_id/search the user had
    // already applied via the filter modal. Merge instead, and only react to
    // actual lat/lng changes.
    if (savedLocation?.latitude && savedLocation?.longitude) {
      setFilters((prev: any) => ({
        ...(prev ?? {}),
        latitude: savedLocation.latitude,
        longitude: savedLocation.longitude,
      }));
      setIsReadyToFetch(true);
    }
  }, [savedLocation?.latitude, savedLocation?.longitude])

  const onFilter = (filters: any) => {
    const { cityId, distance, rating } = filters;
    // The API takes a single sort_by/sort_order pair (see ProvidersParamsType),
    // not a combined "key:value" string. Distance and rating are separate radio
    // groups in the modal so both can end up selected at once — distance wins
    // since it's the primary criterion (and the one driven by the user's location).
    const sortBy: "distance" | "rating" | undefined = distance
      ? "distance"
      : rating
        ? "rating"
        : undefined;
    const sortOrder = sortBy === "distance" ? distance : rating;

    setFilters((prev: any) => {
      const next: any = { ...(prev ?? {}) };
      if (cityId != null) next.city_id = cityId;
      else delete next.city_id;

      if (sortBy) {
        next.sort_by = sortBy;
        next.sort_order = sortOrder;
      } else {
        delete next.sort_by;
        delete next.sort_order;
      }
      next.search = search.trim() || undefined;

      return next;
    });
    filterModalRef?.current?.close();
  };

  useEffect(() => {
    if (!loading && !error && location?.latitude && location?.longitude) {
      updateCurrentLocation(location);
    }
  }, [loading, error, location, updateCurrentLocation]);

  useEffect(() => {
    dispatch(getDefaultAddress())
  }, [dispatch])

  const openSheet = useCallback(() => {
    filterModalRef.current?.present();
  }, []);

  // The `providers` endpoint silently ignores sort_by/sort_order — verified
  // directly against the API: requesting sort_by=rating (or distance) with
  // sort_order=asc vs desc returns the exact same order both times. We still
  // send those params (free if the backend ever starts honoring them), but
  // sort client-side here so the filter modal actually does something.
  const sortedProviders = useMemo(() => {
    const list: any[] = providers?.providers ?? [];
    const sortBy = filters?.sort_by as "rating" | "distance" | undefined;
    const sortOrder = filters?.sort_order as "asc" | "desc" | undefined;
    if (!sortBy) return list;

    const getValue = (p: any): number | null =>
      sortBy === "rating"
        ? (p?.rating?.average ?? 0)
        : (p?.distance?.value_km ?? null);

    return [...list].sort((a, b) => {
      const va = getValue(a);
      const vb = getValue(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1; // unknown distance always sorts last
      if (vb == null) return -1;
      return sortOrder === "desc" ? vb - va : va - vb;
    });
  }, [providers, filters?.sort_by, filters?.sort_order]);

  const handleRefresh = useCallback(async () => {
    await refreshProvider();
  }, [refreshProvider]);

  return (
    <SafeAreaView className='flex-1 bg-white'>
      <Container
        onRefresh={handleRefresh}
        refreshingExternal={isProvidersPending}
        className={isOnline ? "mt-16" : "mt-28"}
      >
        <PaddingView>
          <Input
            containerClassName='my-4'
            icon={<Ionicons name="search-outline" size={24} color="#171A1C" />}
            placeholder={t('home.search')}
            value={search}
            onChangeText={(text: string) => {
              setSearch(text);
              setFilters((prev: any) => ({ ...prev, search: text }));
            }}
            isFilter
            openFilterModal={openSheet}
          />
          <ProvidersList providers={sortedProviders} />
        </PaddingView>
        <FilterModal
          ref={filterModalRef}
          onConfirm={onFilter}
        />
      </Container>
    </SafeAreaView>
  )
}

export default Providers