import { getAllSettings } from "@/features/Settings/requests";
import { useQuery } from "@tanstack/react-query";

const useSettings = () => {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await getAllSettings();
      return res?.data;
    },
  });
};


export { useSettings };
