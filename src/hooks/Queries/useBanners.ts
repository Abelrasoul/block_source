import { getBanners } from '@/features/General/requests';
import { useQuery } from '@tanstack/react-query';

const useBanners = () => {
  return useQuery({
    queryKey: ["banners"],
    queryFn: async () => {
      const res = await getBanners();      
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

export default useBanners;