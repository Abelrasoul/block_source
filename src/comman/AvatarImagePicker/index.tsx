import { DefaultAvatarImage } from '@/assets';
import Text from '@/comman/Text';
import Colors from '@/themes/colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Platform, Pressable, View } from 'react-native';

interface AvatarImagePickerProps {
  value?: string | null;
  fieldName?: string;
  onChange?: (uri: string | null) => void;
  size?: number;
  onSetFormData?: (formData: any) => void
}

const AvatarImagePicker: React.FC<AvatarImagePickerProps> = ({
  value = null,
  fieldName = 'avatar',
  onChange,
  onSetFormData,
  size = 116,
}) => {
  const [image, setImage] = useState<string | null>(value);
  const [uploading, setUploading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const { t } = useTranslation()

  useEffect(() => {
    if(value) setImage(value)
    setLoadFailed(false)
  }, [value])

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Please allow access to your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (result.canceled) return;

    const uri = result.assets?.[0]?.uri;
    if (!uri) return;

    setImage(uri);
    onChange?.(uri);

    setUploading(true);
      const fileName = uri.split('/').pop() || `avatar_${Date.now()}.jpg`;
      const mimeType = fileName.endsWith('.png') ? 'image/png' : 'image/jpeg';

      onSetFormData({
        uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
        name: fileName,
        type: mimeType,
      })
  };

  return (
    <View className='items-center justify-center my-6'>
      <Pressable
        onPress={pickImage}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          // overflow: 'hidden',
          backgroundColor: '#F1E4DF',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {image && !loadFailed ? (
          <Image
            source={{ uri: image }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
            resizeMode='cover'
            onError={() => setLoadFailed(true)}
          />
        ) : (
          <Image source={DefaultAvatarImage} style={{ width: size, height: size, borderRadius: size / 2 }} resizeMode='cover' />
        )}

        <Pressable
          onPress={pickImage}
          style={{ position: 'absolute', bottom: 2, right: 5, backgroundColor: Colors.white, borderRadius: 20, padding: 6, elevation: 3 }}
        >
          <FontAwesome name="camera" size={24} color={Colors?.secondary} />
        </Pressable>
      </Pressable>

      <Text type='p3' className='mt-4 text-textDarkGray'>{t("general.pickUrAvatar")}</Text>
    </View>
  );
};

export default AvatarImagePicker;
