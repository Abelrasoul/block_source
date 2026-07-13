import { useAppSelector } from '@/hooks/reduxHooks';
import Colors from '@/themes/colors';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { I18nManager, Pressable } from "react-native";
interface BackButtonProps {
  isRtl?: boolean;
  className?: string;
  backgroundColor?: string,
  iconColor?: string,
  borderColor?: string,
  onPress?: () => void
}

const BackButton = ({
  className,
  backgroundColor = Colors.white,
  iconColor = Colors.textDarkGray,
  borderColor = Colors.lightGray,
  onPress
}: BackButtonProps) => {
  const navigation = useNavigation();
  const { current } = useAppSelector(state => state.language);
  const isRTL = I18nManager.isRTL || current === 'ar';

  return (
    <Pressable
      onPress={onPress ? onPress : () => navigation.goBack()}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: backgroundColor,
        width: 35,
        height: 35,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: borderColor,
      }}
      className={className}
    >
      <AntDesign
        name={isRTL ? "right" : "left"}
        size={22}
        color={iconColor}
      />
    </Pressable>
  );
}

export default BackButton;