import { DirectionIcon, LocationPinIcon, YellowStartIcon } from '@/assets';
import { Card, ImageWithLoader, Text } from '@/comman';
import { TextTypes } from '@/comman/Text/TextTypes';
import { ProviderType } from '@/features/Providers/Types';
import { useAppSelector } from '@/hooks/reduxHooks';
import Colors from '@/themes/colors';
import { SCREENS_PATHS } from '@/utils/screensPaths';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, TouchableOpacity, View } from 'react-native';


interface FactoryItemProps {
  containerClassName?: string;
  imageClassName?: string;
  titleClassName?: string;
  titleSize?: TextTypes;
  disabled?: boolean
}

const FactoryItem = ({
  containerClassName,
  imageClassName,
  titleClassName,
  titleSize,
  disabled,
  ...provider
}: FactoryItemProps & ProviderType) => {
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const location = useAppSelector(state => state.location)

  const goToFactoryProfile = () => {
    queryClient.setQueryData(['provider', provider?.id], provider)
    router.navigate({
      pathname: SCREENS_PATHS.APP.FACTORY,
      params: {
        id: provider?.id,
        name: provider?.business_name
      }
    })
  }

  const goToProviderRates = () => {
    router.navigate({
      pathname: SCREENS_PATHS.APP.RATES,
      params: { id: provider?.id }
    })
  }

  const navigationToProviderLocation = async () => {
    const origin = `${location?.latitude},${location?.longitude}`
    const destination = `${provider?.latitude},${provider?.longitude}`

    const gmAppUrl = `comgooglemaps://?saddr=${encodeURIComponent(origin)}&daddr=${encodeURIComponent(destination)}&directionsmode=driving`;
    const gmWebUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;

    if (Platform.OS === 'ios') {
      const canOpen = await Linking.canOpenURL(gmAppUrl);
      if (canOpen) {
        await Linking.openURL(gmAppUrl);
        return;
      }
    }

    await Linking.openURL(gmWebUrl);
  }

  return (
    <Card
      disabled={disabled}
      backgroundColor={Colors.background}
      style={{ padding: 0, paddingVertical: 10 }}
      className={`w-full border border-lightGray ${containerClassName}`}
      onPress={goToFactoryProfile}
    >
      <View className='flex-row items-center px-3 pb-2 border-b border-b-gray'>
        <View className='border border-gray rounded rounded-lg overflow-hidden bg-screenBG me-3'>
          <ImageWithLoader
              source={{ uri: provider?.logo }}
              className={`w-[75] h-[75] ${imageClassName}`}
              resizeMode='contain'
          />
        </View>
        <View>
          <Text
            type={titleSize ?? 'p3'}
            className={`flex-wrap mb-2 ${titleClassName}`}
            numberOfLines={2}
            ellipsizeMode="tail"
            style={{ flexShrink: 1 }}
          >
            {provider?.business_name}
          </Text>
          <View className='flex-row items-center'>
            <LocationPinIcon />
            <Text type="p4" className='ms-1 mt-1 text-textDarkGray'>{provider?.city?.name}</Text>
          </View>
        </View>
      </View>
      <View className='flex-row items-center justify-around mt-2'>
        <TouchableOpacity
          onPress={provider?.rating?.average ? goToProviderRates : undefined}
          className='flex-row items-center justify-center w-[33%]'
          style={{ borderEndWidth: 1, borderEndColor: Colors.gray }}
        >
          <YellowStartIcon />
          <Text type='p3' className='ms-1 mt-1'>{provider?.rating?.average}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={navigationToProviderLocation}
          className='flex-row items-center justify-center w-[33%]'
          style={{ borderEndWidth: 1, borderEndColor: Colors.gray }}
        >
          <DirectionIcon />
          <Text type='p3' className='ms-1 mt-1'>{provider?.distance?.value_km} {t('general.metar')}</Text>
        </TouchableOpacity>
        <TouchableOpacity className='flex-row items-center justify-center w-[33%]'>
          <View className='w-2 h-2 bg-green rounded-lg' />
          <Text type='p3' className='ms-1 mt-1'>{t('general.active')}</Text>
        </TouchableOpacity>
      </View>
    </Card>
  )
}

export default FactoryItem;
