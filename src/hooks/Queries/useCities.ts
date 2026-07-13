import { getCities } from '@/features/General/requests';
import { useQuery } from '@tanstack/react-query';

const useBanners = () => {
  return useQuery({
    queryKey: ["cities"],
    queryFn: async () => {
      const res = await getCities();
      return res?.data?.data?.cities ?? [];
    },
  });
};

export default useBanners;