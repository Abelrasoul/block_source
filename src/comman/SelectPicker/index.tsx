import Colors from '@/themes/colors';
import AntDesign from '@expo/vector-icons/AntDesign';
import { BlurView } from 'expo-blur';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  TouchableOpacity,
  View
} from 'react-native';
import AppBottomSheetModal, { AppBottomSheetRef } from '../AppBottomSheetModal';
import Radio from '../Radio';
import Text from "../Text";

interface PickerProps {
  label: string;
  placeholder: string;
  cancelLabel?: string;
  doneLabel?: string;
  onChange: (value: any) => void;
  data: any[];
  value?: string | number | null
}

const Picker = ({ label, placeholder, data, onChange, value }: PickerProps) => {
  const sheetRef = useRef<AppBottomSheetRef>(null);
  const [selected, setSelected] = useState(value);
  const { t } = useTranslation()

  useEffect(() => {
    setSelected(value)
  }, [value])

  const openSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const renderItem = useCallback(({ item }: any) => (
    <View className='flex-1'>
      <Radio
        label={item?.name ?? item?.label}
        checked={selected === item?.id}
        onChange={() => setSelected(item?.id)}
        className='mb-3'
      />
    </View>
  ), [selected]);

  const onConfirm = () => {
    onChange(selected)
    sheetRef?.current?.close();
  }

  const onClose = () => {
    setSelected(null)
    sheetRef?.current?.close();
  }

  const selectedName = () => {
    if (selected) {
      const found = data?.find((item: any) => item?.id === selected)
      return found ? found?.name ?? found?.label : placeholder
    }
    return placeholder
  }

  return (
    <View className="flex-1">
      <Text type="p2">{label}</Text>
      <TouchableOpacity onPress={openSheet} className='flex-row bg-white h-[56] border border-lightGray rounded-2xl justify-center p-4 items-center'>
        <Text type="p3" className='flex-1'>{selectedName()}</Text>
        <AntDesign name="caret-down" size={20} color={Colors.mainTextColor} />
      </TouchableOpacity>
      <AppBottomSheetModal ref={sheetRef} snapPoints={['70%']}>
        <BlurView
          intensity={10}
          style={{ backgroundColor: Colors.transparentWhite }}
          className="w-full border-t border-t-gray rounded-t-2xl px-5 pt-6 pb-12 overflow-hidden">
          <View className='flex-row items-center justify-between mb-6'>
            <TouchableOpacity className='bg-secondary w-[70] py-2 items-center rounded' onPress={onClose}>
              <Text type='p3' className='text-white'>{t('general.cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity className='bg-green w-[70] py-2 items-center rounded' onPress={onConfirm}>
              <Text type='p3' className='text-white'>{t('general.confirm')}</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={data}
            numColumns={1}
            renderItem={(item) => renderItem(item)}
          />
        </BlurView>
      </AppBottomSheetModal>
    </View>
  )
};

export default Picker;