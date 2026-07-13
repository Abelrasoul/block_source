import { LogoImage } from '@/assets';
import { Card, Container, Input, PaddingView, Pressable, Text } from '@/comman';
import { showToast } from '@/features/toaster';
import { useSendMessage, useSettings } from '@/hooks/Queries';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import { FontAwesome } from '@expo/vector-icons';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Linking, TouchableOpacity, View } from 'react-native';

const ContactUs = () => {
  const { t } = useTranslation();
  const { mutate: sendMessage, isPending } = useSendMessage()
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const { isAuthed } = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  const { data: settings } = useSettings();
  useScreenStatusBar({ style: 'dark' });

  const onSendMessage = () => {
    const filteredData = Object.fromEntries(
      Object.entries(form).filter(([_, value]) => value.trim() !== '')
    );
    sendMessage(filteredData, {
      onSuccess: (data) => {
        dispatch(showToast(data?.message))
        setForm({ name: "", email: "", phone: "", message: "" })
      }
    })
  }

  return (
    <>
      <Container keyboardAware>
        <PaddingView className="flex-1 mt-28">
          <Card backgroundColor={Colors?.background} className='mt-2' shadow>
            <Image source={LogoImage} className='w-40 h-40 self-center' resizeMode='contain' />
            {
              !isAuthed && (
                <>
                  <Input
                    label={t('general.name')}
                    placeholder={t('general.enterUrName')}
                    placeholderTextColor={Colors.lightTextGray}
                    containerClassName='mb-4'
                    value={form.name}
                    onChangeText={(v) => setForm(prev => ({ ...prev, name: v }))}
                  />
                  <Input
                    label={t('general.email')}
                    placeholder={t('general.enterUrEmail')}
                    placeholderTextColor={Colors.lightTextGray}
                    containerClassName='mb-4'
                    value={form.email}
                    onChangeText={(v) => setForm(prev => ({ ...prev, email: v }))}
                  />
                  <Input
                    label={t('general.phone')}
                    placeholder={t('general.enterUrPhone')}
                    placeholderTextColor={Colors.lightTextGray}
                    containerClassName='mb-4'
                    value={form.phone}
                    onChangeText={(v) => setForm(prev => ({ ...prev, phone: v }))}
                  />
                </>
              )
            }
            <Input
              multiline
              label={t('general.urMessage')}
              placeholder={t('general.enterUrMessage')}
              placeholderTextColor={Colors.lightTextGray}
              value={form.message}
              onChangeText={(v) => setForm(prev => ({ ...prev, message: v }))}
            />

            <View className='flex-row justify-center mt-4'>
              {
                settings?.socials?.map((social: any, i: number) => (
                  <TouchableOpacity
                    key={i}
                    className='bg-totalBG me-4 mt-4 p-3 rounded-2xl'
                    onPress={() => Linking.openURL(social?.path)}
                  >
                    {social?.key === 'instagram' && <FontAwesome name="instagram" size={32} color="#acacacff" />}
                    {social?.key === 'whatsapp' && <FontAwesome name="whatsapp" size={32} color="#acacacff" />}
                    {social?.key === 'facebook' && <FontAwesome name="facebook" size={32} color="#acacacff" />}
                    {social?.key === 'twitter' && <FontAwesome name="twitter" size={32} color="#acacacff" />}
                    {social?.key === 'snapchat' && <FontAwesome name="snapchat-ghost" size={32} color="#acacacff" />}
                  </TouchableOpacity>
                ))
              }
            </View>

            <Text type='p3' className='text-center my-6'>{t('general.orContactSupportTeam')}</Text>

            <TouchableOpacity
              className='self-center items-center'
              onPress={() => Linking.openURL(`https://wa.me/${settings?.data?.contact_whatsapp}`)}
            >
              <FontAwesome5 name="headset" size={50} color={Colors.secondary} />
              <Text type="h3" className='mt-2 text-secondary'>{settings?.data?.contact_whatsapp}</Text>
            </TouchableOpacity>
          </Card>
        </PaddingView>
      </Container>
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
          disabled={form.message === ''}
          onPress={onSendMessage}
          text={t('general.sendMessage')}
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

export default ContactUs;
