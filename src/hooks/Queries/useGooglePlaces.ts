import {
  getAddressViaCoords,
  getCityPlace,
  getPlaceCoords,
  getPlaces,
} from "@/features/General/requests";
import { useQuery } from "@tanstack/react-query";

const useGooglePlaces = (search: string, language: string = "ar") => {
  return useQuery({
    queryKey: ["places", search],
    queryFn: async () => {
      const res = await getPlaces(search, language);
      return res?.data?.predictions ?? res?.data ?? res;
    },
    enabled: !!search,
  });
};

const useAddressViaCoords = (
  lat: number | null,
  lng: number | null,
  language: string = "ar",
) => {
  return useQuery({
    queryKey: ["address_via_coords", lat, lng],
    queryFn: async () => {
      try {
        const res = await getAddressViaCoords(lat, lng, language);
        console.log("API RESPONSE:", res?.data);
        if (!res?.data) return null;

        if (res.data.results?.length) {
          return res.data.results[0];
        }

        return res.data ?? null;
      } catch (error) {
        console.log("address_via_coords error:", error);
        return null; // NEVER return undefined
      }
    },
    enabled: lat !== null && lng !== null,
    staleTime: 60 * 60 * 1000,
  });
};
// const useAddressViaCoords = (
//   lat: number | null,
//   lng: number | null,
//   language: string = "ar",
// ) => {
//   return useQuery({
//     queryKey: ["address_via_coords", `${lat},${lng}`],
//     queryFn: async () => {
//       const res = await getAddressViaCoords(lat, lng, language);
//       return res?.data?.results[0];
//     },
//     enabled: !!lat && !!lng,
//     staleTime: 60 * 60 * 1000,
//   });
// };

const useCityPlace = (placeId: string | null, language: string = "ar") => {
  return useQuery({
    queryKey: ["city_place", placeId],
    queryFn: async () => {
      const res = await getCityPlace(placeId, language);
      return res?.data?.result;
    },
    enabled: !!placeId,
    staleTime: 60 * 60 * 1000,
  });
};

const usePlaceCoords = (placeId: string | undefined) => {
  return useQuery({
    queryKey: ["placeCoords", placeId],
    queryFn: async () => {
      const res = await getPlaceCoords(placeId);
      return res?.data?.result?.geometry?.location ?? res?.data ?? res;
    },
    enabled: !!placeId,
    staleTime: 60 * 60 * 1000,
  });
};

export { useAddressViaCoords, useCityPlace, useGooglePlaces, usePlaceCoords };
