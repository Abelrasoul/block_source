import {
  DeleteGIF,
  EditIcon,
  TrashIcon
} from '@/assets';
import { Card, ConfirmationModal, Container, PaddingView, Pressable, Skeleton, Text, } from '@/comman';
import { useBankAccounts, useDeleteBankAccount } from '@/hooks/Queries';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import { SCREENS_PATHS } from '@/utils/screensPaths';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const BankAccounts = () => {
  const { t } = useTranslation();
  const { data: bankAccounts, isPending, refetch } = useBankAccounts();
  const [showModal, setShowModal] = useState(false);
  const [defaultBankAccount, setDefaultBankAccount] = useState<any>(null);
  const [selectedBankAccount, setSelectedBankAccount] = useState(0);
  const { mutate: deleteBankAccount, isPending: isDeletePending } = useDeleteBankAccount();
  const { amount } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  useScreenStatusBar({ style: 'dark' });

  const handleRefresh = async () => {
    await refetch();
  }

  useEffect(() => {
    if (bankAccounts) {
      const defaultBankAccount = bankAccounts.find((bankAccount: any) => bankAccount.is_default);
      setDefaultBankAccount(defaultBankAccount);
    } else {
      setDefaultBankAccount(null);
    }
  }, [bankAccounts])

  const onOpenModal = (id: number) => {
    setShowModal(true);
    setSelectedBankAccount(id)
  }
  const oncancelModal = () => {
    setShowModal(false);
    setSelectedBankAccount(0)
  }

  const onDeleteBankAccount = () => {
    deleteBankAccount(selectedBankAccount);
    setShowModal(false);
    setSelectedBankAccount(0)
  }

  const goToBankAccount = (id: number) => {
    router.navigate({
      pathname: SCREENS_PATHS.APP.EDIT_BANK_ACCOUNT,
      params: { id }
    })
  }

  const BankAccountCardSkeleton = () => (
    <Card backgroundColor={Colors.white} shadow className="mb-4 border border-gray">
      <View className='flex-row items-center'>
        <Skeleton width="40%" height={18} style={{ marginBottom: 0 }} />
        <View className='flex-1' />
        <Skeleton width={36} height={36} rounded={8} style={{ marginHorizontal: 8 }} />
        <Skeleton width={36} height={36} rounded={8} />
      </View>
      <View className='my-2'>
        <Skeleton width="60%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="70%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="55%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="80%" height={14} />
      </View>
    </Card>
  );

  return (
    <>
      <Container
        noData={!bankAccounts?.length}
        onRefresh={handleRefresh}
        refreshingExternal={isPending}
        className='mt-32'
      >
        <PaddingView>
          {isPending ? (
            <>
              <BankAccountCardSkeleton />
              <BankAccountCardSkeleton />
              <BankAccountCardSkeleton />
            </>
          ) : (
            bankAccounts && bankAccounts.map((bankAccount: any, i: number) => (
              <Card
                key={i}
                onPress={() => setDefaultBankAccount(bankAccount)}
                backgroundColor={Colors.white}
                shadow
                className={`mb-4 ${bankAccount?.id === defaultBankAccount?.id ? "border border-secondary" : "border border-gray"}`}
              >
                <View className='flex-row items-center'>
                  <Text type='h4' className='flex-1'>{bankAccount.label}</Text>
                  <View className='flex-row items-center'>
                    <Pressable
                      onPress={() => goToBankAccount(bankAccount?.id)}
                      icon={<EditIcon width={20} height={20} />}
                      backgroundColor={Colors.btnBG}
                      className='p-2 mx-2'
                    />
                    <Pressable
                      onPress={() => onOpenModal(bankAccount?.id)}
                      icon={<TrashIcon width={22} height={22} />}
                      backgroundColor={Colors.btnBG}
                      className='p-2'
                    />
                  </View>
                </View>
                <View className='flex-row items-center my-1'>
                  <Text type="p3" className='text-mainTextColor'>{t('bankAccounts.accountNumber')}:</Text>
                  <Text type='p3' className='text-textDarkGray mx-2 mt-1'>{bankAccount.account_number}</Text>
                </View>
                <View className='flex-row items-center mb-1'>
                  <Text type="p3" className='text-mainTextColor'>{t('bankAccounts.accountName')}:</Text>
                  <Text type='p3' className='text-textDarkGray mx-2 mt-1'>{bankAccount.account_name}</Text>
                </View>
                <View className='flex-row items-center mb-1'>
                  <Text type="p3" className='text-mainTextColor'>{t('bankAccounts.bankName')}:</Text>
                  <Text type='p3' className='text-textDarkGray mx-2 mt-1'>{bankAccount.bank_name}</Text>
                </View>
                <View className='flex-row items-center mb-1'>
                  <Text type="p3" className='text-mainTextColor'>{t('bankAccounts.iban')}:</Text>
                  <Text type='p3' className='text-textDarkGray mx-2 mt-1'>{bankAccount.iban}</Text>
                </View>
              </Card>
            ))
          )}
        </PaddingView>
      </Container>
 <View
   className='absolute left-4 z-10'
   style={{ bottom: (bankAccounts?.length > 0 ? 130 : 50) + insets.bottom }}
 >
<TouchableOpacity
  onPress={() => router.navigate(SCREENS_PATHS.APP.ADD_NEW_BANK_ACCOUNT)}
  className='h-[48] px-4 items-center justify-center flex-row gap-2 rounded-full'
  style={{ backgroundColor: Colors.secondary }}
>
  <Ionicons name="add-circle-outline" size={22} color={Colors.white} />
  <Text type="p3" style={{ color: Colors.white }}>{t('wallet.addNewBankAccount')}</Text>
</TouchableOpacity>
</View>
      {
        bankAccounts?.length > 0 && (
          <View
            className='flex-row bg-background w-full px-6 py-4 gap-3 shadow-md h-[125]'
          >
            <Pressable
              onPress={() => router.replace({
                pathname: SCREENS_PATHS.APP.WALLET,
                params: {
                  accountId: defaultBankAccount?.id,
                  label: defaultBankAccount?.label,
                  accountNumber: defaultBankAccount?.account_number,
                  amount
                }
              })}
              text={t('bankAccounts.selectBankAccount')}
              backgroundColor={Colors.secondary}
              textStyle={{ color: Colors.background }}
              textSize='p1'
              className='flex-1 h-[56px]'
              rounded={30}
            />
          </View>
        )
      }
      <ConfirmationModal
        title={t('general.doYouWantToDelete')}
        description={t('general.areYouSureToDelete')}
        visible={showModal}
        onCancel={oncancelModal}
        onConfirm={onDeleteBankAccount}
        icon={<Image source={DeleteGIF} />}
        confirmText={t('general.confirm')}
        cancelText={t('general.cancel')}
        loader={isDeletePending}
      />
    </>
  )
}

export default BankAccounts