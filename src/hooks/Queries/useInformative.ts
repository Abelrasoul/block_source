import { getInformative } from '@/features/Settings/requests';
import { useQuery } from '@tanstack/react-query';

const useInformative = (type: string) => {
  return useQuery({
    queryKey: ["informative", type],
    queryFn: async () => {
      const res = await getInformative(type);
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

export default useInformative;