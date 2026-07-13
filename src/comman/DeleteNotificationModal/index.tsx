import Colors from '@/themes/colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';
import { Modal, Platform, Pressable, View } from 'react-native';
import Text from '../Text';

export type ConfirmModalProps = {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void
};

const DeleteNotificationModal = ({
  visible,
  onConfirm,
  onCancel,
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
      <Pressable className="flex-1 items-center justify-center bg-black/50" onPress={onCancel} />
      <BlurView
        experimentalBlurMethod={Platform.OS === 'android' ? "dimezisBlurView" : "none"}
        intensity={10}
        style={{ backgroundColor: Colors.transparentWhite }}
        className="absolute bottom-0 w-full rounded-t-2xl bg-white px-5 pt-6 pb-12 overflow-hidden">
        <View className='flex-row items-center mb-4'>
          <FontAwesome name="trash-o" size={24} color={Colors.error} className='me-2' />
          <Text type='p2' className='flex-1 text-mainTextColor mt-1'>{t("general.deleteNotify")}</Text>
          <Pressable onPress={onConfirm}>
            <FontAwesome name="window-close" size={24} color={Colors.textDarkGray} />
          </Pressable>

        </View>

      </BlurView>
    </Modal>
  );
};

export default DeleteNotificationModal;
