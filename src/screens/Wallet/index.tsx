import { SARIcon, WalletIcon } from '@/assets';
import { Card, Container, PaddingView, Pressable, Skeleton, Text, WalletChargingModal, WithdrawBalanceModal } from '@/comman';
import { AppBottomSheetRef } from '@/comman/AppBottomSheetModal';
import { showToast } from '@/features/toaster';
import { useWallet, useWalletTransactions } from '@/hooks/Queries';
import { useAppDispatch } from '@/hooks/reduxHooks';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import { formatMoney } from '@/utils/formatMoney';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

const TransactionRowSkeleton = () => (
  <Card backgroundColor={Colors.white}>
    <View className='flex-row items-center justify-between'>
      <Skeleton width="20%" height={14} />
      <Skeleton width="20%" height={14} />
      <Skeleton width="25%" height={14} />
      <Skeleton width="25%" height={14} />
    </View>
  </Card>
);

const Wallet = () => {
  const { t } = useTranslation();
  const { data: wallet, refetch: refreshWallet } = useWallet();
  const { data: walletTransactions, isPending: isWalletTransactionsPending, isFetching: isWalletTransactionsFetching, refetch: refreshWalletTransactions } = useWalletTransactions();
  const transactions = walletTransactions?.transactions;
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  useScreenStatusBar({ style: 'dark' });
  const walletChargingModalRef = useRef<AppBottomSheetRef>(null);
  const withdrawBalanceModalRef = useRef<AppBottomSheetRef>(null);
  const { accountId, label, accountNumber, amount } = useLocalSearchParams();
  const dispatch = useAppDispatch();

  const displayedTransactions = showAllTransactions ? transactions : transactions?.slice(0, 5);
  const hasMoreTransactions = transactions && transactions.length > 5;

  useEffect(() => {
    if (accountId && label && accountNumber) {
      withdrawBalanceModalRef.current?.present();
    }else{
      withdrawBalanceModalRef.current?.close();
    }
  }, [accountId, label, accountNumber])

  const openWalletChargingModal = () => {
    walletChargingModalRef.current?.present();
  }

  const handleTopupWallet = () => {
    dispatch(showToast(t('wallet.topupSuccess')));
    walletChargingModalRef.current?.close();
  }

  const openWithdrawBalanceModal = () => {
    withdrawBalanceModalRef.current?.present();
  }

  const handleWithdrawBalance = () => {
    dispatch(showToast(t('wallet.withdrawSuccess')));
    withdrawBalanceModalRef.current?.close();
  }
  const onRefresh = async () => {
    await refreshWallet();
    await refreshWalletTransactions();
  }

  return (
    <>
      <Container
        className='mt-28'
        onRefresh={onRefresh}
        refreshingExternal={isWalletTransactionsFetching}
      >
        <PaddingView>
          <View className='flex-row items-center mt-10'>
            <WalletIcon width={width * 0.9} height={height * 0.4} />
            <View className='absolute top-[75%] w-full items-center'>
              <Text type="p3" className='text-center text-textDarkGray'>{t('wallet.currentBalance')}</Text>
              {isWalletTransactionsPending ? (
                <Skeleton width={120} height={28} style={{ marginTop: 8 }} />
              ) : (
                <View className='flex-row items-center justify-center mt-2'>
                  <Text type='h1' className='text-center text-secondary me-2'>{formatMoney(wallet?.wallet?.balance)}</Text>
                  <SARIcon color={Colors.secondary} width={25} height={25} />
                </View>
              )}
            </View>
          </View>
          <View className='mt-4 gap-2'>
            {
              isWalletTransactionsPending ? (
                <>
                  <TransactionRowSkeleton />
                  <TransactionRowSkeleton />
                  <TransactionRowSkeleton />
                  <TransactionRowSkeleton />
                  <TransactionRowSkeleton />
                </>
              ) : (
                displayedTransactions && displayedTransactions.map((transaction: any, index: number) => (
                  <Card key={index} backgroundColor={ transaction.type === 'withdraw' ? Colors.lightRed : Colors.lightGreen}>
                    <View className='flex-row items-center justify-between'>
                      <Text type='p3'>{t(`wallet.${transaction.type}`)}</Text>
                      <Text type='p3'>{t(`wallet.${transaction.status}`)}</Text>
                      <Text type='p3'>{formatMoney(transaction.amount)} {t('wallet.sar')}</Text>
                      <Text type='p3'>{transaction.created_at}</Text>
                    </View>
                  </Card>
                ))
              )
            }
            {hasMoreTransactions && !showAllTransactions && (
              <TouchableOpacity
                onPress={() => setShowAllTransactions(true)}
                className='items-center justify-center py-3 mt-2'
              >
                <Text type='p2' className='text-secondary'>{t('wallet.showAll')}</Text>
              </TouchableOpacity>
            )}
            {showAllTransactions && hasMoreTransactions && (
              <TouchableOpacity
                onPress={() => setShowAllTransactions(false)}
                className='items-center justify-center py-3 mt-2'
              >
                <Text type='p2' className='text-secondary'>{t('wallet.showLess')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </PaddingView>
      </Container>
      <View
        className='flex-row bg-background w-full px-6 py-4 gap-3 shadow-md h-[125]'
      >
        <Pressable
          onPress={openWalletChargingModal}
          text={t('wallet.topup')}
          backgroundColor={Colors.tabsHeaderBackground}
          textStyle={{ color: Colors.background }}
          textSize='p1'
          className='flex-1 h-[56px]'
          rounded={30}
        />

        <Pressable
          onPress={openWithdrawBalanceModal}
          text={t('wallet.withdraw')}
          backgroundColor={Colors.secondary}
          textStyle={{ color: Colors.background }}
          textSize='p1'
          className='flex-1 h-[56px]'
          rounded={30}
        />
      </View>
      <WalletChargingModal ref={walletChargingModalRef} onConfirm={handleTopupWallet} />
      <WithdrawBalanceModal
        ref={withdrawBalanceModalRef}
        onConfirm={handleWithdrawBalance}
        accountId={accountId}
        label={label}
        accountNumber={accountNumber}
        balanceAmount={amount}
      />
    </>
  )
}

export default Wallet