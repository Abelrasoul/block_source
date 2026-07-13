import Colors from '@/themes/colors';
import { useTranslation } from 'react-i18next';
import { Modal, Platform, View } from 'react-native';
import Input from '../Input';
import KeyboardAvoidingView from '../KeyboardAvoidingView';
import Pressable from '../Pressable';

export type ConfirmModalProps = {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onChange: (val: string) => void;
  loader?: boolean
};

const CancelOrderModal = ({
  visible,
  onConfirm,
  onCancel,
  onChange,
  loader
}: ConfirmModalProps) => {
  const { t } = useTranslation()

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView className='flex-1' screenName='Product'>
        <Pressable className="flex-1 items-center justify-center opacity-30" backgroundColor={Colors?.black} onPress={onCancel} rounded={0} />
        <View
          style={{ backgroundColor: Colors.screenBG }}
          className={`${Platform.OS === "ios" ? "bottom-0" : "bottom-10"} w-full rounded-t-2xl bg-white px-5 pt-6 overflow-hidden`}>
          <View className='items-center mb-4'>
            <Input
              multiline
              onChangeText={onChange}
              placeholder={t("orders.cancelReason")}
              placeholderTextColor={Colors.lightGray}
            />
            <Pressable
              loader={loader}
              text={t("orders.confirmCancelOrder")}
              onPress={onConfirm}
              backgroundColor={Colors.secondary}
              textStyle={{ color: Colors?.white }}
              className='h-[56] w-full mt-4'
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default CancelOrderModal;
