import { client } from "@/core/ClientConnection";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

/**
 * Provider statistics (paginated delivered-orders list + summary).
 *
 *   GET provider/statistics?page=N
 *
 * The API returns `delivered_orders` as a bare array and the pagination meta
 * (current_page/last_page/...) as a SEPARATE top-level `pagination` object
 * (see Api/Provider/HomeController::statistics) — not the nested
 * `{ data, last_page }` shape screens want to consume. Normalised here so
 * `financials`/`order_counts` pass straight through (already the right
 * field names) while `delivered_orders` gets the `{ data, last_page }` shape.
 */
const fetchStats = async (page: number) => {
  const res = await client().get(`provider/statistics?page=${page}`);
  const data = res?.data?.data ?? res?.data ?? res;

  return {
    ...data,
    delivered_orders: {
      data: data?.delivered_orders ?? [],
      last_page: data?.pagination?.last_page ?? 1,
    },
  };
};

const useProviderStats = () => {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["provider-statistics", page],
    queryFn: () => fetchStats(page),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const goToPage = (next: number) => {
    setPage(next);
    queryClient.prefetchQuery({
      queryKey: ["provider-statistics", next + 1],
      queryFn: () => fetchStats(next + 1),
      staleTime: 5 * 60 * 1000,
    });
  };

  return { ...query, page, setPage: goToPage };
};

export default useProviderStats;
