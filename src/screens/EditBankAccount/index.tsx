import { CheckBoxInput, Container, Input, KeyboardAvoidingView, PaddingView, Pressable } from '@/comman';
import { showToast } from '@/features/toaster';
import { useGetBankAccount, usePutBankAccount } from '@/hooks/Queries';
import { useAppDispatch } from '@/hooks/reduxHooks';
import Colors from '@/themes/colors';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

const EditBankAccount = () => {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const dispatch = useAppDispatch();
  const { mutate: putBankAccount, isPending } = usePutBankAccount(Number(id));
  const { data: bankAccount } = useGetBankAccount(Number(id));
  const [isDefault, setIsDefault] = useState(false);
  const [requiredFields, setRequiredFields] = useState({
    label: "",
    accountNumber: "",
    accountName: "",
    bankName: "",
    iban: "",
  });

  useEffect(() => {
    if (bankAccount) {
      setIsDefault(bankAccount?.is_default);
      setRequiredFields({
        label: bankAccount?.label,
        accountNumber: bankAccount?.account_number,
        accountName: bankAccount?.account_name,
        bankName: bankAccount?.bank_name,
        iban: bankAccount?.iban,
      });
    }
  }, [bankAccount]);

  const validateForm = () => {
    return Object.values(requiredFields).every(value => value.trim() !== '');
  };

  const handleSubmit = () => {
    const request = {
      type: "bank",
      label: requiredFields.label,
      account_number: requiredFields.accountNumber,
      account_name: requiredFields.accountName,
      bank_name: requiredFields.bankName,
      iban: requiredFields.iban,
      is_default: isDefault,
    }
    putBankAccount(request, {
      onSuccess: () => {
        dispatch(showToast(t('bankAccounts.bankAccountAddedSuccessfully')));
        router.back();
      },
    });
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1">
        <Container className='mt-32'>
          <PaddingView>
            <Input
              label={t('bankAccounts.label')}
              placeholder={t('bankAccounts.labelPlaceholder')}
              value={requiredFields.label}
              onChangeText={(text) => setRequiredFields({ ...requiredFields, label: text })}
              required
              mainViewClassName='mb-4'
            />
            <Input
              label={t('bankAccounts.accountNumber')}
              placeholder={t('bankAccounts.accountNumberPlaceholder')}
              value={requiredFields.accountNumber}
              onChangeText={(text) => setRequiredFields({ ...requiredFields, accountNumber: text })}
              required
              mainViewClassName='mb-4'
            />
            <Input
              label={t('bankAccounts.accountName')}
              placeholder={t('bankAccounts.accountNamePlaceholder')}
              value={requiredFields.accountName}
              onChangeText={(text) => setRequiredFields({ ...requiredFields, accountName: text })}
              required
              mainViewClassName='mb-4'
            />
            <Input
              label={t('bankAccounts.bankName')}
              placeholder={t('bankAccounts.bankNamePlaceholder')}
              value={requiredFields.bankName}
              onChangeText={(text) => setRequiredFields({ ...requiredFields, bankName: text })}
              required
              mainViewClassName='mb-4'
            />
            <Input
              label={t('bankAccounts.iban')}
              placeholder={t('bankAccounts.ibanPlaceholder')}
              value={requiredFields.iban}
              onChangeText={(text) => setRequiredFields({ ...requiredFields, iban: text })}
              required
              mainViewClassName='mb-4'
            />
            <CheckBoxInput checked={isDefault} onChange={() => setIsDefault(!isDefault)} label={t('bankAccounts.isDefault')} />
          </PaddingView>
        </Container>
      <View
        className='flex-row bg-background w-full px-6 py-4 gap-3 shadow-md h-[125]'
      >
        <Pressable
          onPress={handleSubmit}
          text={t('general.edit')}
          backgroundColor={Colors.secondary}
          textStyle={{ color: Colors.background }}
          textSize='p1'
          className='flex-1 h-[56px]'
          rounded={30}
          disabled={!validateForm()}
          loader={isPending}
        />
      </View>
    </KeyboardAvoidingView>
  )
}

export default EditBankAccount