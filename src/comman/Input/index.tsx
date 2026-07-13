import { FilterIcon } from "@/assets";
import Colors from "@/themes/colors";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  I18nManager,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import Pressable from "../Pressable";
import SelectCountriesList from "../SelectCountriesList";
import Text from "../Text";
import styles from "./styles";

interface InputProps {
  label?: string;
  labelClassName?: string;
  icon?: React.ReactNode;
  containerClassName?: string;
  inputClassName?: string;
  mainViewClassName?: string;
  isFilter?: true;
  error?: boolean;
  errorMessage?: string | boolean;
  required?: boolean;
  openFilterModal?: () => void;
  isInsideModal?: boolean;
  inputHeight?: ViewStyle["height"];
  showClearButton?: boolean;
}

const isValueEmpty = (val: unknown) =>
  val === undefined ||
  val === null ||
  (typeof val === "string" && val.trim() === "");

const Input: React.FC<TextInputProps & InputProps> = (props) => {
  const {
    label,
    labelClassName,
    keyboardType,
    containerClassName,
    inputClassName,
    mainViewClassName,
    isFilter,
    required,
    error,
    errorMessage,
    value,
    multiline,
    readOnly,
    isInsideModal = false,
    openFilterModal,
    inputHeight,
    showClearButton = false,
  } = props;

  const [selectedCountry, setSelectedCountry] = useState<string>("SA");
  const [touched, setTouched] = useState(false);
  const [hasTyped, setHasTyped] = useState(false);

  const validatePhone = (val: unknown) => {
    if (typeof val !== "string") return false;
    const phoneRegex = /^\+?\d{8,15}$/;
    return phoneRegex.test(val.trim());
  };

  const [isError, setIsError] = useState<boolean>(Boolean(error));
  const [message, setMessage] = useState<string | boolean>(errorMessage ?? "");
  const rtl = I18nManager.isRTL;
  const { t } = useTranslation();
  const Input = isInsideModal ? BottomSheetTextInput : TextInput;

  useEffect(() => {
    if (error !== undefined) setIsError(Boolean(error));
    if (errorMessage !== undefined) setMessage(errorMessage ?? "");
  }, [error, errorMessage]);

  useEffect(() => {
    const show = touched || hasTyped;

    let internalError = false;
    let internalMessage: string | boolean = "";

    if (required && show && isValueEmpty(value)) {
      internalError = true;
      internalMessage = t("validationMessages.required");
    }

    if (
      keyboardType === "phone-pad" &&
      show &&
      !isValueEmpty(value) &&
      !validatePhone(value)
    ) {
      internalError = true;
      internalMessage = t("validationMessages.phoneNumberNotValid");
    }

    const finalIsError = Boolean(error) || internalError;
    setIsError(finalIsError);

    if (Boolean(error) && errorMessage) {
      setMessage(errorMessage);
    } else {
      setMessage(internalMessage);
    }
  }, [
    required,
    value,
    touched,
    hasTyped,
    error,
    errorMessage,
    keyboardType,
    t,
  ]);

  const handleBlur = (e: any) => {
    setTouched(true);
    props.onBlur?.(e);
  };

  const handleChangeText = (text: string) => {
    if (!hasTyped && text.length > 0) setHasTyped(true);
    props.onChangeText?.(text);
  };

  const handleClear = () => {
    props.onChangeText?.("");
  };

  return (
    <View className={mainViewClassName}>
      {label && (
        <Text type={"p3"} style={styles.label} className={labelClassName}>
          {label} {required && "*"}
        </Text>
      )}

      <View
        style={
          [
            styles.inputContainer,
            isError && { borderColor: Colors.error },
            multiline && { height: 100 },
            readOnly && { backgroundColor: Colors.gray },
            inputHeight && { height: inputHeight as any },
          ] as any
        }
        className={containerClassName}
      >
        {React.isValidElement(props.icon)
          ? React.cloneElement(
              props.icon as React.ReactElement<{
                color?: string;
                fill?: string;
              }>,
              {
                color: isError ? Colors.error : Colors.lightTextGray,
                fill: isError ? Colors.error : Colors.lightTextGray,
              },
            )
          : props.icon}
        <Input
          placeholderTextColor={Colors.lightGray}
          style={[
            styles.input,
            rtl && { textAlign: "right" },
            readOnly && { backgroundColor: Colors.gray },
          ]}
          className={inputClassName}
          onBlur={handleBlur}
          onChangeText={handleChangeText}
          {...props}
        />

        {keyboardType === "phone-pad" && (
          <SelectCountriesList
            value={selectedCountry}
            onChange={(code) => setSelectedCountry(code)}
            placeholder="Select country"
          />
        )}

        {showClearButton && value && !readOnly && (
          <Pressable
            onPress={handleClear}
            backgroundColor={Colors.transparent}
            className="p-1"
          >
            <Text style={{ fontSize: 18, color: Colors.notificationCounterBG }}>
              ✕
            </Text>
          </Pressable>
        )}

        {isFilter && (
          <Pressable
            icon={<FilterIcon />}
            onPress={() => openFilterModal && openFilterModal()}
            backgroundColor={Colors.transparent}
            className="border border-gray p-1"
          />
        )}
      </View>

      {message && isError && (
        <Text
          type="p3"
          className="my-4 text-error"
          style={styles.writingDirection}
        >
          {message}
        </Text>
      )}
    </View>
  );
};

export default Input;
