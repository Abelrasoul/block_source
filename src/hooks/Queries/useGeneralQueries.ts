import { postMessage } from '@/features/General/requests';
import { useMutation } from '@tanstack/react-query';

const useSendMessage = () => {
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postMessage(payload)
      return data;
    },
  });
};

export { useSendMessage };
