import {
  Card,
  Container,
  PaddingView,
  RateStars,
  Skeleton,
  Text
} from "@/comman";
import { useProviderRates } from "@/hooks/Queries";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useLocalSearchParams } from "expo-router";
import { Image, View } from 'react-native';

const RateCardSkeleton = ({ last }: { last?: boolean }) => (
  <View className={`flex-row mt-4 items-center ${!last && "border-b border-b-lightGray pb-4"}`}>
    <Skeleton width={60} height={60} rounded={30} style={{ marginEnd: 12 }} />
    <View className="flex-1">
      <View className="flex-1 flex-row items-center mb-1">
        <Skeleton width="40%" height={14} />
        <View className="flex-1" />
        <Skeleton width={50} height={12} />
      </View>
      <Skeleton width={80} height={12} rounded={4} style={{ marginBottom: 6 }} />
      <Skeleton width="70%" height={12} />
    </View>
  </View>
);

const Rates = () => {
  const { id } = useLocalSearchParams();
  const { data: rates, isPending } = useProviderRates(Number(id))
  const isOnline = useIsOnline();
  useScreenStatusBar({ style: 'dark' });

  return (
    <Container className={`flex-1 ${isOnline ? "mt-28" : "mt-36"}`}>
      <PaddingView className="mb-12">
        <Card backgroundColor={Colors.white}>
          {
            isPending ? (
              <>
                <RateCardSkeleton />
                <RateCardSkeleton />
                <RateCardSkeleton />
                <RateCardSkeleton last />
              </>
            ) : (
              rates && rates?.map((rate: any, i: number) => (
                <View key={i} className={`flex-row mt-4 items-center ${rates?.length !== i + 1 && "border-b border-b-lightGray pb-4"}`}>
                  <View className="w-[60] h-[60] rounded rounded-[50] overflow-hidden me-3">
                    <Image source={{ uri: rate?.user?.avatar }} className="w-[60] h-[60] me-2 rounded rounded-[50]" />
                  </View>
                  <View className="flex-1">
                    <View className="flex-1 flex-row items-center">
                      <Text type='p3' className="flex-1">{rate?.user?.name}</Text>
                      <View className="flex-row items-center">
                        <FontAwesome6 name="clock" size={13} color={Colors.lightTextGray} className="me-1" />
                        <Text type="p5" className="text-lightTextGray min-w-[50]">{rate.created_at}</Text>
                      </View>
                    </View>
                    <RateStars
                      maxStars={5}
                      size={12}
                      color="#FF9900"
                      initialRating={rate.rating}
                    />
                    <Text type="p5" className="text-lightTextGray">{rate.comment}</Text>
                  </View>
                </View>
              ))
            )
          }
        </Card>
      </PaddingView>
    </Container>
  );
};

export default Rates;
