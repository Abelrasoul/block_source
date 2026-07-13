import { getProviderDetails, getProviderRates, getProviders } from '@/features/Providers/requests';
import { ProvidersParamsType } from '@/features/Providers/Types';
import { useQuery } from '@tanstack/react-query';

interface LocationType { latitude: number | null; longitude: number | null;}

const useProviders = (params: ProvidersParamsType | null, isReadyToFetch: boolean) => {
  return useQuery({
    queryKey: ["providers", params],
    queryFn: async () => {
      const res = await getProviders(params);
      return res?.data?.data ?? res?.data ?? res;
    },
    enabled: isReadyToFetch
  });
};

const useProviderDetails = (id: number, location: LocationType) => {
  return useQuery({
    queryKey: ["provider", id],
    queryFn: async () => {
      const res = await getProviderDetails(id, location);
      return res?.data?.data?.provider ?? res?.data ?? res;
    }
  });
};

const useProviderRates = (id: number) => {
  return useQuery({
    queryKey: ["providerRates", id],
    queryFn: async () => {
      const res = await getProviderRates(id);
      return res?.data?.data?.ratings ?? res?.data ?? res;
    }
  });
};

export { useProviderDetails, useProviderRates, useProviders };

