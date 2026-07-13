import { useIsOnline } from '@/hooks/useIsOnline';
import Octicons from '@expo/vector-icons/Octicons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Text from '../Text';

const OfflineBar = () => {
  const { t } = useTranslation();
  const isOnline = useIsOnline();

  if (isOnline) return null;

  return (
    <View className='flex-row absolute top-0 left-0 right-0 z-50 items-center justify-center bg-secondary py-2 pt-12'>
      <Octicons name="cloud-offline" size={20} color="white" />
      <Text type='p3' className='text-white ms-2'>{t('general.offline')}</Text>
    </View>
  );
};

export default OfflineBar;
