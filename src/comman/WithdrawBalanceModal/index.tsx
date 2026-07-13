import { usePostWithdrawWallet } from '@/hooks/Queries';
import Colors from '@/themes/colors';
import { SCREENS_PATHS } from '@/utils/screensPaths';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { forwardRef, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, TouchableOpacity, View } from 'react-native';
import AppBottomSheetModal, { AppBottomSheetRef } from '../AppBottomSheetModal';
import Input from '../Input';
import Pressable from '../Pressable';
import Text from '../Text';

export type ConfirmModalProps = {
  onConfirm: () => void;
  accountId?: any;
  label?: any;
  accountNumber?: any;
  balanceAmount?: any;
};

const     WithdrawBalanceModal = forwardRef<AppBottomSheetRef, ConfirmModalProps>((
  { onConfirm, accountId, label, accountNumber, balanceAmount },
  ref
) => {
  const { t } = useTranslation();
  const [amount, setAmount] = useState<string>('');
  const { mutate: withdrawBalance, isPending } = usePostWithdrawWallet();

  useEffect(() => {
    if (balanceAmount) {
      setAmount(String(balanceAmount));
    }
  }, [balanceAmount]);

  const goToBankAccounts = () => {
    (ref as React.RefObject<AppBottomSheetRef>)?.current?.close();
    router.navigate({
      pathname: SCREENS_PATHS.APP.BANK_ACCOUNTS,
      params: {
        amount
      }
    });
  }

  const onWithdrawBalance = () => {
    withdrawBalance({
      amount: amount,
      payout_account_id: accountId,
    }, {
      onSuccess: () => {
        onConfirm();
      }
    });
  }

  return (
    <AppBottomSheetModal
      ref={ref}
      snapPoints={[Platform.OS === 'android' ? '43%' : '33%']}>
      <BlurView
        intensity={10}
        style={{ backgroundColor: Colors.transparentWhite }}
        tint='extraLight'
        className="w-full border-t border-t-gray rounded-t-2xl px-5 pt-6 pb-12 overflow-hidden">
        <View>
          <Text type='h4' className='mb-2 text-center'>{t('wallet.withdraw')}</Text>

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

          <TouchableOpacity
            onPress={goToBankAccounts}
            className='w-full h-[56] mb-4 bg-background border border-lightGray rounded-2xl justify-center p-4 items-center'
          >
            {
              accountId && label && accountNumber ? (
                <Text type='p3'>{`${label} - ${accountNumber}`}</Text>
              ) : (
                <Text type='p3'>{t('wallet.selectBankAccount')}</Text>
              )
            }
          </TouchableOpacity>

          <Pressable
            text={t('wallet.withdraw')}
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.white }}
            onPress={onWithdrawBalance}
            className='w-full h-[56] mb-4'
            rounded={50}
            disabled={amount === '' || isPending || !accountId || !label || !accountNumber}
            loader={isPending}
          />
        </View>
      </BlurView>
    </AppBottomSheetModal>
  )
});

WithdrawBalanceModal.displayName = 'WithdrawBalanceModal';

export default WithdrawBalanceModal;