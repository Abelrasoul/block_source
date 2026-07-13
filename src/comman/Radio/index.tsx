import Colors from "@/themes/colors";
import { Image, ImageStyle, View } from "react-native";
import Card from "../Card";
import Text from "../Text";

interface RadioTypes {
  label: string;
  checked: boolean;
  onChange: () => void;
  className?: string;
  disabled?: boolean;
  icon?: any;
  iconStyle?: ImageStyle;
}

const Radio = ({
  label,
  checked,
  onChange,
  className,
  disabled = false,
  icon,
  iconStyle,
}: RadioTypes) => {
  return (
    <Card
      backgroundColor={disabled ? Colors.gray : Colors.white}
      className={`flex-1 border border-lightGray ${className}`}
      onPress={onChange}
      disabled={disabled}
    >
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center">
          {icon && (
            <Image
              source={icon}
              resizeMode="contain"
              style={[
                {
                  width: 32,
                  height: 32,
                  marginRight: 16,
                },
                iconStyle,
              ]}
            />
          )}
          <Text type="p3">{label}</Text>
        </View>
        <View
          className={`w-6 h-6 rounded-2xl border items-center justify-center ${checked ? "border-secondary" : "border-lightGray"}`}
        >
          {checked && <View className="w-4 h-4 rounded-2xl bg-secondary" />}
        </View>
      </View>
    </Card>
  );
};

export default Radio;
