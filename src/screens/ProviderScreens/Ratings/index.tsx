import { Card, Container, PaddingView, Skeleton, Text } from "@/comman";
import useProviderRatings from "@/hooks/Queries/Provider/useProviderRatings";
import { useIsOnline } from "@/hooks/useIsOnline";
import Colors from "@/themes/colors";
import { FontAwesome, FontAwesome6 } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Image, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Stars = ({ rating, size = 14 }: { rating: number; size?: number }) => (
  <View className="flex-row">
    {Array.from({ length: 5 }, (_, i) => (
      <FontAwesome
        key={i}
        name={i < Math.floor(rating) ? "star" : "star-o"}
        size={size}
        color="#FFD700"
        style={{ marginRight: 2 }}
      />
    ))}
  </View>
);

const SummaryCardSkeleton = () => (
  <Card
    backgroundColor={Colors.white}
    className="mb-5 border border-gray items-center"
    rounded={16}
  >
    <Skeleton width={48} height={28} style={{ marginBottom: 8 }} />
    <Skeleton width={120} height={22} style={{ marginBottom: 8 }} />
    <Skeleton width={90} height={14} />
  </Card>
);

const ReviewCardSkeleton = () => (
  <Card backgroundColor={Colors.white} className="mb-3 border border-gray" rounded={12}>
    <View className="flex-row items-center mb-2">
      <Skeleton width={40} height={40} rounded={20} style={{ marginRight: 12 }} />
      <View className="flex-1">
        <Skeleton width="50%" height={14} style={{ marginBottom: 6 }} />
        <Skeleton width={90} height={12} />
      </View>
      <Skeleton width={50} height={12} />
    </View>
    <Skeleton width="100%" height={12} style={{ marginTop: 4 }} />
  </Card>
);

const Ratings = () => {
  const { t } = useTranslation();
  const { data, isPending, isFetching, refetch, page, setPage } = useProviderRatings();
  const isOnline = useIsOnline();

  const avgRating: number = data?.avg_rating ?? 0;
  const reviewsCount: number = data?.reviews_count ?? 0;
  const reviews: any[] = data?.data ?? [];
  const lastPage: number = data?.last_page ?? 1;

  return (
    <SafeAreaView className="flex-1 bg-screenBG">
      <Container
        className={isOnline ? "mt-[60]" : "mt-[85]"}
        onRefresh={() => { refetch(); }}
        refreshingExternal={isFetching}
        noData={!reviews.length}
      >
        <PaddingView className="pb-8">
          {isPending ? (
            <>
              <SummaryCardSkeleton />
              <ReviewCardSkeleton />
              <ReviewCardSkeleton />
              <ReviewCardSkeleton />
              <ReviewCardSkeleton />
            </>
          ) : (
            <>
              {/* Summary card */}
              <Card
                backgroundColor={Colors.white}
                className="mb-5 border border-gray items-center"
                rounded={16}
              >
                <Text type="h2" className="text-mainTextColor font-bold">
                  {avgRating.toFixed(1)}
                </Text>
                <Stars rating={avgRating} size={22} />
                <Text type="p4" className="text-lightTextGray mt-2">
                  {reviewsCount} {t("providerRatings.reviews")}
                </Text>
              </Card>

              {/* Review list */}
              {reviews.map((review: any, i: number) => (
                <Card
                  key={i}
                  backgroundColor={Colors.white}
                  className="mb-3 border border-gray"
                  rounded={12}
                >
                  <View className="flex-row items-center mb-2">
                    {review.user?.avatar ? (
                      <Image
                        source={{ uri: review.user.avatar }}
                        className="w-10 h-10 rounded-full me-3"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-10 h-10 rounded-full bg-screenBG items-center justify-center me-3">
                        <FontAwesome name="user" size={20} color={Colors.lightTextGray} />
                      </View>
                    )}
                    <View className="flex-1">
                      <Text type="p3" className="text-mainTextColor font-bold">
                        {review.user?.name ?? t("providerRatings.anonymous")}
                      </Text>
                      <Stars rating={review.rating} />
                    </View>
                    <View className="flex-row items-center">
                      <FontAwesome6 name="clock" size={11} color={Colors.lightTextGray} />
                      <Text type="p5" className="text-lightTextGray ms-1">
                        {review.created_at}
                      </Text>
                    </View>
                  </View>
                  {review.comment && (
                    <Text type="p4" className="text-textDarkGray mt-1">
                      {review.comment}
                    </Text>
                  )}
                </Card>
              ))}
            </>
          )}

          {/* Pagination */}
          {!isPending && lastPage > 1 && (
            <View className="flex-row items-center justify-center mt-2 gap-4">
              <TouchableOpacity
                disabled={page <= 1}
                onPress={() => setPage(page - 1)}
                className="px-4 py-2 rounded-lg bg-white border border-gray"
              >
                <Text type="p3" className={page <= 1 ? "text-lightGray" : "text-secondary"}>
                  {t("general.prev")}
                </Text>
              </TouchableOpacity>
              <Text type="p3" className="text-mainTextColor">
                {page} / {lastPage}
              </Text>
              <TouchableOpacity
                disabled={page >= lastPage}
                onPress={() => setPage(page + 1)}
                className="px-4 py-2 rounded-lg bg-white border border-gray"
              >
                <Text type="p3" className={page >= lastPage ? "text-lightGray" : "text-secondary"}>
                  {t("general.next")}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </PaddingView>
      </Container>
    </SafeAreaView>
  );
};

export default Ratings;
