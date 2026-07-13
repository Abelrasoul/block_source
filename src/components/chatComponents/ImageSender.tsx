import { ImageViewer, Pressable } from "@/comman";
import { usePostChatImageMessage } from '@/hooks/Queries';
import Colors from "@/themes/colors";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from "react";
import { Alert, Platform } from "react-native";

interface ImageSenderProps {
  roomId: number;
  onSend: () => void;
  image: string | null;
  onClose: () => void;
}

const ImageSender = ({ roomId, onSend, image, onClose }: ImageSenderProps) => {
  const { mutate: postImageMessage, isPending: isPostImagePending } = usePostChatImageMessage(Number(roomId));
  const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);

  useEffect(() => {
    if(image)
      setIsImageViewerVisible(true)
  }, [image])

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


    const fileName = uri.split('/').pop() || `avatar_${Date.now()}.jpg`;
    const mimeType = fileName.endsWith('.png') ? 'image/png' : 'image/jpeg';

    const formData = new FormData();

    formData.append('image', {
      uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
      name: fileName,
      type: mimeType,
    } as any);

    postImageMessage(formData, {
      onSuccess: () => {
        onSend();
      }
    });
  };

  const handleImagePreviewCLose = () => {
    setIsImageViewerVisible(false)
    onClose();
  }

  return (
    <>
      {isImageViewerVisible && (
        <ImageViewer
          visible={isImageViewerVisible}
          imageUrl={image ?? ""}
          onClose={handleImagePreviewCLose}
        />
      )}
      <Pressable
        onPress={pickImage}
        icon={<Feather name="camera" size={16} color={Colors.white} />}
        backgroundColor={Colors.secondary}
        className='h-[40] w-[40] justify-center items-center'
        rounded={50}
        loader={isPostImagePending}
      />
    </>

  )
}

export default ImageSender