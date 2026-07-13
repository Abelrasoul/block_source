import { AvatarImagePicker, Input, PaddingView, Pressable } from '@/comman';
import { updateUser } from '@/features/Auth';
import { UserType } from '@/features/Auth/types';
import { showToast } from '@/features/toaster';
import { useUpdateProfile } from '@/hooks/Queries';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { useIsOnline } from '@/hooks/useIsOnline';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

const Profile = () => {
  const { screenName } = useLocalSearchParams()
  const router = useRouter();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [imgMultiPart, setImgMultiPart] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { userType } = user;
  const isOnline = useIsOnline();
  useScreenStatusBar({ style: 'dark' });
  
  const onUpdatProfile = () => {
    const formData = new FormData();
    if(imgMultiPart)
      formData.append('avatar', imgMultiPart);

    formData.append('_method', 'PUT');
    formData.append('name', name);
    // Email changes go through the OTP flow in Settings (profile/email/change
    // + confirm) — the backend silently ignores `email` on this generic
    // update endpoint, so it's never sent here.

    updateProfile(formData, {
      onSuccess: (data: { success: boolean; message: string; data: UserType }) => {
        dispatch(showToast(data?.message));
        if(data?.data)
          dispatch(updateUser({...data.data, userType}));

        if(screenName) router.back();
      }
    })
  }

  useEffect(() => {
    setName(user?.name);
    setEmail(user?.email);
    setAvatarUrl(user?.avatar);
    
  }, [user])

  return (
    <>
      <PaddingView className={`flex-1 ${isOnline ? "mt-28" : "mt-36"}`}>
        <AvatarImagePicker
          value={avatarUrl}
          fieldName="avatar"
          onChange={uri => setAvatarUrl(uri)}
          size={120}
          onSetFormData={setImgMultiPart}
        />
        <Input
          label={t("profile.fullName")}
          onChangeText={setName}
          value={name}
          placeholder={t("profile.fullNamePlaceholder")}
          containerClassName='mb-4'
        />
        <Input
          label={t('profile.email')}
          value={email}
          readOnly
          containerClassName='mb-4'
        />
        <Input
          label={t('profile.phone')}
          value={user?.phone}
          readOnly
        />
      </PaddingView>

      <View
        className='bg-background w-full h-[125] px-6 py-4'
        style={{
          shadowColor: '#999',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.5,
          shadowRadius: 6,
          elevation: 5,
        }}
      >
        <Pressable
          disabled={!imgMultiPart && user?.name === name}
          onPress={onUpdatProfile}
          text={t('general.save')}
          backgroundColor={Colors.secondary}
          textStyle={{ color: Colors.background }}
          textSize='p1'
          className='h-[56px]'
          rounded={30}
          loader={isPending}
        />
      </View>
    </>
  );
};

export default Profile;
