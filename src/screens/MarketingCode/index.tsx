import { Card, PaddingView, Text } from '@/comman';
import { showToast } from '@/features/toaster';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { TouchableOpacity, View } from 'react-native';

const MarketingCode = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const marketingCode = user?.marketing_code;
  useScreenStatusBar({ style: 'dark' });

  const handleCopy = async () => {
    if (!marketingCode) return;
    await Clipboard.setStringAsync(marketingCode);
    dispatch(showToast(t("marketingCode.copied")));
  }

  return (
    <PaddingView className='flex-1 bg-secondBackground justify-center'>
      <Card backgroundColor={Colors.white} className='border border-lightGray' shadow>
        <View className='py-6'>
          {marketingCode ? (
            <>
              <Text type='h1' className='text-center text-secondary mb-4'>{marketingCode}</Text>
              <Text type="p4" className='text-center text-textDarkGray max-w-[250px] mx-auto'>{t("marketingCode.description")}</Text>
              <TouchableOpacity
                className='flex-row items-center justify-center mt-4 gap-2 border-b border-secondary max-w-[100px] mx-auto'
                onPress={handleCopy}
              >
                <Ionicons name="copy" size={20} color={Colors.secondary} />
                <Text
                  type="p2"
                  className='text-center text-secondary'
                  style={{ fontFamily: "Azer_Bold" }}
                >
                  {t("marketingCode.copy")}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text type="p4" className='text-center text-textDarkGray max-w-[250px] mx-auto py-4'>
              {t("marketingCode.noCode")}
            </Text>
          )}
        </View>
      </Card>
    </PaddingView>
  )
}

export default MarketingCode