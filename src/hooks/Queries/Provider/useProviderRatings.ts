import { client } from "@/core/ClientConnection";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

/**
 * Provider ratings / reviews (paginated).
 *
 *   GET provider/ratings?page=N
 *
 * The API returns { average_rating, reviews_count, ratings: [...], last_page }.
 * We normalise it here to the shape the Ratings screen consumes
 * ({ avg_rating, reviews_count, data: [...], last_page }).
 * Inlines the request (our hook pattern) and adds retry:1 per our conventions.
 * keepPreviousData + next-page prefetch keep pagination transitions instant.
 */
const fetchRatings = async (page: number) => {
  const res = await client().get(`provider/ratings?page=${page}`);
  return res?.data?.data ?? res?.data ?? res;
};

const useProviderRatings = () => {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["provider-ratings", page],
    queryFn: () => fetchRatings(page),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const goToPage = (next: number) => {
    setPage(next);
    queryClient.prefetchQuery({
      queryKey: ["provider-ratings", next + 1],
      queryFn: () => fetchRatings(next + 1),
      staleTime: 5 * 60 * 1000,
    });
  };

  return {
    ...query,
    data: {
      avg_rating: query.data?.average_rating ?? 0,
      reviews_count: query.data?.reviews_count ?? 0,
      data: query.data?.ratings ?? [],
      last_page: query.data?.last_page ?? 1,
    },
    page,
    setPage: goToPage,
  };
};

export default useProviderRatings;
