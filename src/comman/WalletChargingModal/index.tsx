import { usePostTopupWallet } from '@/hooks/Queries';
import { useAppSelector } from '@/hooks/reduxHooks';
import Colors from '@/themes/colors';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { forwardRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Linking, Platform, TouchableOpacity, View } from 'react-native';
import AppBottomSheetModal, { AppBottomSheetRef } from '../AppBottomSheetModal';
import Input from '../Input';
import Pressable from '../Pressable';
import Radio from '../Radio';
import Text from '../Text';
export type ConfirmModalProps = { onConfirm: () => void; };

type SelectedFile = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

const WalletChargingModal = forwardRef<AppBottomSheetRef, ConfirmModalProps>((
  { onConfirm },
  ref
) => {
  
  const { t } = useTranslation();
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('bank_transfer');
  const [onlineMethod, setOnlineMethod] = useState<string>('visa');
  const [amount, setAmount] = useState<string>('');
  const { mutate: topupWallet, isPending: isTopupPending } = usePostTopupWallet();
 const { user, token } = useAppSelector((state) => state.auth);
 
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('orders.permissionRequired'), t('orders.permissionRequiredDescription'));
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedFile({
          uri: asset.uri,
          name: asset.fileName || `receipt_${Date.now()}.jpg`,
          type: asset.type === 'image' ? 'image/jpeg' : 'image/png',
          size: asset.fileSize,
        });
      }
    } catch (error) {
      Alert.alert(t('orders.error'), t('orders.errorPickingFile'));
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setSelectedFile({
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType || 'application/pdf',
          size: asset.size,
        });
      }
    } catch (error) {
      Alert.alert(t('orders.error'), t('orders.errorPickingFile'));
    }
  };

  const showFilePicker = () => {
    Alert.alert(
      t('orders.selectFileType'),
      t('orders.selectFileTypeDescription'),
      [
        { text: t('orders.chooseImage'), onPress: pickImage },
        { text: t('orders.choosePDF'), onPress: pickDocument },
        { text: t('general.cancel'), style: 'cancel' },
      ]
    );
  };

 

const handleUpload = async () => {
  if (!amount) {
    Alert.alert(t('orders.error'), t('wallet.amountPlaceholder'));
    return;
  }

  // Online payment → redirect to payment page
  if (paymentMethod === 'visa') {
    try {
      const res = await fetch('https://block-ksa.com/api/payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          payment_method: onlineMethod, // visa / tamaraInstallments / tabbyInstallments
          amount,
          platform: 'mobile',
        }),
      });

      const data = await res.json();
      const paymentUrl = data.payment_url || data.checkout_url;

      if (paymentUrl) {
        const paymentReference = data.reference || data.order_id || data.checkout_id;
        if (paymentReference) {
          await AsyncStorage.setItem('last_payment_reference', String(paymentReference));
        }
        await Linking.openURL(paymentUrl);
        onConfirm();
      } else {
        Alert.alert('Payment Error', 'Unable to create payment');
      }
    } catch (error) {
      Alert.alert('Error', 'Payment failed');
    }
    return;
  }

  // Bank transfer → upload receipt
  if (!selectedFile) {
    Alert.alert(t('orders.error'), t('orders.pleaseSelectFile'));
    return;
  }

  const formData = new FormData();
  formData.append('amount', amount);
  formData.append('payment_method', 'bank_transfer');
  formData.append('receipt', {
    uri: selectedFile.uri,
    name: selectedFile.name,
    type: selectedFile.type,
  } as any);

   topupWallet(formData, {
    onSuccess: () => {
      setSelectedFile(null);
      setAmount('');
      Alert.alert(
        t('wallet.pendingTitle') || 'طلب قيد المراجعة',
        t('wallet.pendingMessage') || 'سيتم مراجعة الإيصال وإضافة الرصيد خلال 24 ساعة',
        [{ text: t('general.ok') || 'حسناً', onPress: onConfirm }]
      );
    },
    onError: (error) => {
      console.error('Error uploading receipt:', error);
      Alert.alert(t('orders.error'), t('orders.uploadFailed'));
    },
  });
};

  const removeFile = () => setSelectedFile(null);

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const isImage = selectedFile?.type.startsWith('image/');

  return (
    <AppBottomSheetModal
      ref={ref}
      snapPoints={[Platform.OS === 'android' ? '75%' : '65%']}>
      <BlurView
        intensity={10}
        style={{ backgroundColor: Colors.transparentWhite }}
        tint='extraLight'
        className="w-full border-t border-t-gray rounded-t-2xl px-5 pt-6 pb-12 overflow-hidden">
        <View>
          <Text type='h4' className='mb-2 text-center'>{t('wallet.topup')}</Text>

          {/* Payment Method */}
          <View>
            <Text type="p3">{t('wallet.paymentMethod')}</Text>
            <View className='flex-row items-center gap-2'>
              <Radio
                disabled={false}
                label={t('wallet.onlinePayment')}
                checked={paymentMethod === 'visa'}
                onChange={() => setPaymentMethod('visa')}
              />
              <Radio
                label={t('wallet.bankTransfer')}
                checked={paymentMethod === 'bank_transfer'}
                onChange={() => setPaymentMethod('bank_transfer')}
              />
            </View>
          </View>

          {/* Online payment sub-options */}
          {paymentMethod === 'visa' && (
            <View className='mt-3 gap-2'>
              <Text type="p3">{t('orders.payMethods')}</Text>
              <Radio
                label={t('orders.visa')}
                checked={onlineMethod === 'visa'}
                onChange={() => setOnlineMethod('visa')}
                icon={require('@/assets/images/n.webp')}
                iconStyle={{ width: 150, height: 50 }}
              />
              <Radio
                label={t('orders.tamaraPayment')}
                checked={onlineMethod === 'tamaraInstallments'}
                onChange={() => setOnlineMethod('tamaraInstallments')}
                icon={require('@/assets/images/tamara.png')}
                iconStyle={{ width: 50, height: 50 }}
              />
              <Radio
                label={t('orders.tabbyPayment')}
                checked={onlineMethod === 'tabbyInstallments'}
                onChange={() => setOnlineMethod('tabbyInstallments')}
                icon={require('@/assets/images/tabby.png')}
                iconStyle={{ width: 50, height: 50 }}
              />
            </View>
          )}

          {/* Amount */}
          <View className='mt-3'>
            <Text type="p3">{t('wallet.amount')}</Text>
            <Input
              icon={<FontAwesome6 name="money-bill-1-wave" size={24} color="black" />}
              placeholder={t('wallet.amountPlaceholder')}
              onChangeText={setAmount}
              keyboardType='numeric'
              inputHeight={45}
              containerClassName='mb-4'
              value={amount}
              isInsideModal
            />
          </View>

          {/* File upload — only for bank transfer */}
          {paymentMethod === 'bank_transfer' && (
            <TouchableOpacity
              onPress={showFilePicker}
              className='bg-background border border-lightGray rounded-2xl p-4 w-full min-h-[100] items-center justify-center my-4'
            >
              {selectedFile ? (
                <View className='w-full items-center'>
                  {isImage && (
                    <Image
                      source={{ uri: selectedFile.uri }}
                      className='w-20 h-20 rounded-lg mb-2'
                      resizeMode='cover'
                    />
                  )}
                  {!isImage && (
                    <AntDesign name="file-pdf" size={48} color={Colors.secondary} className='mb-2' />
                  )}
                  <Text type='p2' className='text-dark font-medium text-center' numberOfLines={1}>
                    {selectedFile.name}
                  </Text>
                  {selectedFile.size && (
                    <Text type='p3' className='text-lightTextGray mt-1'>
                      {formatFileSize(selectedFile.size)}
                    </Text>
                  )}
                  <TouchableOpacity onPress={removeFile} className='mt-2'>
                    <Text type='p3' className='text-red-500'>{t('general.remove')}</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <AntDesign name="cloud-upload" size={24} color={Colors.lightTextGray} />
                  <Text type='p2' className='text-lightTextGray mt-1'>{t('orders.browse')}</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          <Pressable
            text={t('wallet.topup')}
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.white }}
            onPress={handleUpload}
            className='w-full h-[56] mb-4'
            rounded={50}
            disabled={
              !amount ||
              (paymentMethod === 'bank_transfer' && !selectedFile) ||
              isTopupPending
            }
            loader={isTopupPending}
          />
        </View>
      </BlurView>
    </AppBottomSheetModal>
  );
});

WalletChargingModal.displayName = 'WalletChargingModal';

export default WalletChargingModal;