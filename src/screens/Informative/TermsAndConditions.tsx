import { LogoImage } from '@/assets';
import {
  Card,
  Container,
  HTMLReader,
  PaddingView,
  Skeleton
} from '@/comman';
import { useInformative } from '@/hooks/Queries';
import { useAppSelector } from '@/hooks/reduxHooks';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import { Dimensions, Image, View } from 'react-native';

const { height } = Dimensions.get("window")

const PARAGRAPH_WIDTHS = ["100%", "100%", "90%", "100%", "70%", "100%", "95%", "60%"] as const;

const ParagraphSkeleton = () => (
  <View>
    {PARAGRAPH_WIDTHS.map((w, i) => (
      <Skeleton key={i} width={w} height={13} style={{ marginBottom: 10 }} />
    ))}
  </View>
);

const TermsAndConditions = () => {
  const { data: terms, isPending } = useInformative("terms_and_conditions")
  useScreenStatusBar({ style: 'dark' });
  const { current: lang } = useAppSelector(state => state.language); // ← use lang from store
  const isRTL = lang === 'ar';

  return (
    <Container scrollEnabled={true}>
      <PaddingView className='flex-1 bg-secondBackground py-14'>
        <Card backgroundColor={Colors.background} className='bg-background p-6 mt-20'>
    <View style={{ alignItems: 'flex-start' }}>
  <Image
    source={LogoImage}
    className='w-40 h-40'
    resizeMode='contain'
  />
</View>
          <View className='mt-6' style={{ height: height * 0.6 }}>
            {isPending ? <ParagraphSkeleton /> : <HTMLReader content={terms?.value ?? ""} />}
          </View>
        </Card>
      </PaddingView>
    </Container>
  );
};
export default TermsAndConditions;
