import { NoDataIcon } from '@/assets';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Text from '../Text';

const NoData = () => {
  const { t } = useTranslation();
  
  return (
    <View className='flex-1 justify-center items-center'>
      <NoDataIcon width={"30%"} />
      <Text type="p2">{t("general.noData")}</Text>
    </View>
  );
};

export default NoData;
