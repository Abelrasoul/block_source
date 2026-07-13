import {
  LanguageIcon,
  WarnningIcon,
} from "@/assets";
import {
  BrandIcon,
  ConfirmationModal,
  KeyboardAwareScrollView,
  OTPInputs,
  Text,
} from "@/comman";
import { updateUser } from "@/features/Auth";
import { changeLanguage } from "@/features/General/languageSlice";
import { showToast } from "@/features/toaster";
import { useLogout } from "@/hooks/Queries";
import {
  useChangeProviderEmail,
  useConfirmProviderEmail,
  useResendProviderEmailOtp,
} from "@/hooks/Queries/Provider/useChangeProviderEmail";
import {
  useChangeProviderPhone,
  useConfirmCurrentProviderPhone,
  useConfirmProviderPhone,
  useResendProviderPhoneOtp,
} from "@/hooks/Queries/Provider/useChangeProviderPhone";
import { useProviderMe } from "@/hooks/Queries/Provider/useProviderMe";
import {
  NotificationType,
  useToggleProviderNotifications,
  useUpdateProviderProfile,
} from "@/hooks/Queries/Provider/useProviderSettings";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useBackToProviderHome } from "@/hooks/useBackToProviderHome";
import { useSessionLogout } from "@/hooks/useSessionLogout";
import Colors from "@/themes/colors";
import { openStoreRating, shareStoreLink } from "@/utils/openStoreRating";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SUB_TABS = [
  "الملف الشخصي",
  "البيانات البنكية",
  "رقم الجوال",
  "البريد الإلكتروني",
  "الإشعارات",
];

// ─────────────────────────────────────────────────────────────────────────────
// Shared little building blocks
// ─────────────────────────────────────────────────────────────────────────────

type FieldProps = {
  label: string;
  value: string;
  onChangeText?: (t: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "phone-pad" | "number-pad";
  multiline?: boolean;
  readOnly?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
};

const Field = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  multiline = false,
  readOnly = false,
  icon,
}: FieldProps) => (
  <View style={styles.fieldCard}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={[styles.fieldInputRow, readOnly && styles.fieldReadOnly]}>
      {icon ? (
        <Ionicons name={icon} size={18} color={Colors.lightTextGray} />
      ) : null}
      <TextInput
        style={[styles.fieldInput, multiline && styles.fieldInputMultiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.lightTextGray}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        editable={!readOnly}
        textAlign="right"
      />
    </View>
  </View>
);

const PrimaryButton = ({
  label,
  onPress,
  loading = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) => (
  <TouchableOpacity
    style={[styles.primaryBtn, (disabled || loading) && styles.btnDisabled]}
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.85}
  >
    {loading ? (
      <ActivityIndicator color={Colors.white} />
    ) : (
      <Text style={styles.primaryBtnText}>{label}</Text>
    )}
  </TouchableOpacity>
);

// ─────────────────────────────────────────────────────────────────────────────
// TAB 1 — Profile
// ─────────────────────────────────────────────────────────────────────────────

const ProfileTab = ({ providerData }: { providerData: any }) => {
  const dispatch = useAppDispatch();
  const updateProfile = useUpdateProviderProfile();

  const src = providerData ?? {};

  const [name, setName] = useState<string>(() => src?.name ?? "");
  const [businessName, setBusinessName] = useState<string>(
    () => src?.business_name ?? "",
  );
  const [description, setDescription] = useState<string>(
    () => src?.description ?? "",
  );
  const [registration, setRegistration] = useState<string>(
    () => src?.registration_number ?? "",
  );
  const [logoUri, setLogoUri] = useState<string | null>(null);

  useEffect(() => {
    if (!providerData) return;
    if (providerData.name) setName(providerData.name);
    if (providerData.business_name) setBusinessName(providerData.business_name);
    if (providerData.description) setDescription(providerData.description);
    if (providerData.registration_number)
      setRegistration(providerData.registration_number);
  }, [providerData]);

  const currentLogo = providerData?.logo ?? null;
  const address =
    providerData?.location?.address ?? providerData?.address ?? "";

  const pickLogo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("الصلاحيات", "يرجى السماح بالوصول إلى الصور.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (result.canceled) return;
    const uri = result.assets?.[0]?.uri;
    if (uri) setLogoUri(uri);
  };

  const onSave = () => {
    const changed: Record<string, any> = {};
    if (name !== (providerData?.name ?? "")) changed.name = name;
    if (businessName !== (providerData?.business_name ?? ""))
      changed.business_name = businessName;
    if (description !== (providerData?.description ?? ""))
      changed.description = description;
    if (registration !== (providerData?.registration_number ?? ""))
      changed.registration_number = registration;

    const hasNewLogo = !!logoUri && logoUri !== currentLogo;

    const onDone = () => {
      dispatch(showToast("تم حفظ التغييرات بنجاح"));
      setLogoUri(null);
    };

    if (hasNewLogo) {
      const fd = new FormData();
      Object.entries(changed).forEach(([k, v]) => fd.append(k, String(v)));
      const fileName = (logoUri as string).split("/").pop() || "logo.jpg";
      const type = fileName.endsWith(".png") ? "image/png" : "image/jpeg";
      fd.append("logo", {
        uri:
          Platform.OS === "ios"
            ? (logoUri as string).replace("file://", "")
            : logoUri,
        name: fileName,
        type,
      } as any);
      updateProfile.mutate(fd, { onSuccess: onDone });
    } else {
      updateProfile.mutate(changed, { onSuccess: onDone });
    }
  };

  return (
    <View>
      {/* Logo picker */}
      <View style={styles.logoBlock}>
        <TouchableOpacity
          onPress={pickLogo}
          activeOpacity={0.85}
          style={styles.logoCircle}
        >
          {logoUri || currentLogo ? (
            <Image
              source={{ uri: logoUri ?? currentLogo }}
              style={styles.logoImg}
              resizeMode="cover"
            />
          ) : (
            <Ionicons
              name="storefront-outline"
              size={48}
              color={Colors.lightTextGray}
            />
          )}
          <View style={styles.logoCamera}>
            <Ionicons name="camera" size={18} color={Colors.white} />
          </View>
        </TouchableOpacity>
        <Text style={styles.logoLabel}>الشعار</Text>
      </View>

      <Field label="الاسم الكامل" value={name} onChangeText={setName} />
      <Field
        label="اسم النشاط التجاري"
        value={businessName}
        onChangeText={setBusinessName}
      />
      <Field
        label="الوصف"
        value={description}
        onChangeText={setDescription}
        multiline
      />
      <Field label="العنوان" value={address} readOnly icon="location-outline" />
      <Field
        label="رقم السجل التجاري"
        value={registration}
        onChangeText={setRegistration}
        keyboardType="number-pad"
      />

      <PrimaryButton
        label="حفظ التغييرات"
        onPress={onSave}
        loading={updateProfile.isPending}
      />
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB 2 — Bank info
// ─────────────────────────────────────────────────────────────────────────────

const BankTab = ({ providerData }: { providerData: any }) => {
  const dispatch = useAppDispatch();
  const updateProfile = useUpdateProviderProfile();

  const extract = (d: any) => ({
    bankName: d?.banking?.bank_name ?? d?.bank_name ?? "",
    iban: d?.banking?.iban ?? d?.iban ?? "",
    holder: d?.banking?.account_holder_name ?? d?.account_holder_name ?? "",
  });

  const [bankName, setBankName] = useState<string>(
    () => extract(providerData).bankName,
  );
  const [iban, setIban] = useState<string>("");
  const [holder, setHolder] = useState<string>(
    () => extract(providerData).holder,
  );

  useEffect(() => {
    const vals = extract(providerData);
    if (vals.bankName) setBankName(vals.bankName);
    if (vals.holder) setHolder(vals.holder);
  }, [providerData]);

  const onSave = () => {
    const ibanNorm = iban.trim().toUpperCase().replace(/\s/g, "");
    const hasExistingIban = !!extract(providerData).iban;
    if (!bankName.trim() || (!ibanNorm && !hasExistingIban) || !holder.trim()) {
      dispatch(showToast("يرجى تعبئة جميع الحقول"));
      return;
    }
    const payload: Record<string, string> = {
      bank_name: bankName.trim(),
      account_holder_name: holder.trim(),
    };
    if (ibanNorm) payload.iban = ibanNorm;
    updateProfile.mutate(payload, {
      onSuccess: () => dispatch(showToast("تم حفظ البيانات البنكية بنجاح")),
    });
  };

  return (
    <View>
      <Field
        label="اسم البنك"
        value={bankName}
        onChangeText={setBankName}
        placeholder="مثال: البنك الأهلي"
      />
      <Field
        label="رقم IBAN"
        value={iban}
        onChangeText={(t: string) => setIban(t.toUpperCase())}
        placeholder={extract(providerData).iban || "SA0000000000000000000000"}
        keyboardType="default"
      />
      <Field label="اسم صاحب الحساب" value={holder} onChangeText={setHolder} />
      <PrimaryButton
        label="حفظ البيانات البنكية"
        onPress={onSave}
        loading={updateProfile.isPending}
      />
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB 3 — Change phone number (3-step flow)
// ─────────────────────────────────────────────────────────────────────────────

const PhoneTab = ({ providerData }: { providerData: any }) => {
  const dispatch = useAppDispatch();
  const user = providerData?.user ?? providerData ?? {};
  const currentPhone: string = user?.phone ?? "";

  const sendCode = useChangeProviderPhone();
  const confirmCurrent = useConfirmCurrentProviderPhone();
  const confirmNew = useConfirmProviderPhone();
  const resend = useResendProviderPhoneOtp();

  const [newPhone, setNewPhone] = useState("");
  const [otp, setOtp] = useState("");
  // 3 stages: enter new phone → verify current phone OTP → verify new phone OTP
  const [stage, setStage] = useState<"enter" | "verify_current" | "verify_new">(
    "enter",
  );
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCountdown = () => {
    setSeconds(60);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  const resetToEnter = () => {
    setStage("enter");
    setOtp("");
  };

  // Step 1: submit new phone → OTP sent to CURRENT phone
  const onSend = () => {
    if (!newPhone.trim()) {
      dispatch(showToast("يرجى إدخال رقم الجوال الجديد"));
      return;
    }
    sendCode.mutate(newPhone.trim(), {
      onSuccess: () => {
        dispatch(showToast("تم إرسال رمز التحقق إلى جوالك الحالي"));
        setStage("verify_current");
        setOtp("");
        startCountdown();
      },
    });
  };

  // Step 2: verify CURRENT phone OTP → OTP sent to NEW phone
  const onConfirmCurrent = () => {
    if (otp.length < 4) {
      dispatch(showToast("يرجى إدخال رمز التحقق كاملاً"));
      return;
    }
    confirmCurrent.mutate(otp, {
      onSuccess: () => {
        dispatch(showToast("تم التحقق، أرسلنا رمزاً إلى جوالك الجديد"));
        setStage("verify_new");
        setOtp("");
        startCountdown();
      },
    });
  };

  // Step 3: verify NEW phone OTP → change committed
  const onConfirmNew = () => {
    if (otp.length < 4) {
      dispatch(showToast("يرجى إدخال رمز التحقق كاملاً"));
      return;
    }
    confirmNew.mutate(otp, {
      onSuccess: () => {
        dispatch(showToast("تم تغيير رقم الجوال بنجاح"));
        dispatch(updateUser({ phone: newPhone.trim() }));
        setStage("enter");
        setNewPhone("");
        setOtp("");
      },
    });
  };

  const onResend = () => {
    if (seconds > 0) return;
    resend.mutate(undefined, {
      onSuccess: () => {
        dispatch(showToast("تم إعادة إرسال الرمز"));
        startCountdown();
      },
    });
  };

  const ResendRow = () => (
    <View style={styles.resendRow}>
      {seconds > 0 ? (
        <Text style={styles.countdownText}>
          إعادة الإرسال خلال {seconds} ثانية
        </Text>
      ) : (
        <TouchableOpacity onPress={onResend} disabled={resend.isPending}>
          <Text style={styles.resendText}>إعادة إرسال الرمز</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View>
      <View style={styles.currentInfoBox}>
        <Ionicons name="call-outline" size={18} color={Colors.lightTextGray} />
        <Text style={styles.currentInfoText}>
          الجوال الحالي: {currentPhone}
        </Text>
      </View>

      {stage === "enter" && (
        <>
          <Field
            label="رقم الجوال الجديد"
            value={newPhone}
            onChangeText={setNewPhone}
            keyboardType="phone-pad"
            placeholder="05XXXXXXXX"
          />
          <PrimaryButton
            label="إرسال رمز التحقق"
            onPress={onSend}
            loading={sendCode.isPending}
          />
        </>
      )}

      {stage === "verify_current" && (
        <>
          <Text style={styles.otpHint}>
            أدخل الرمز المرسل إلى جوالك الحالي {currentPhone}
          </Text>
          <View style={styles.otpWrap}>
            <OTPInputs length={4} otp={otp} setOtp={setOtp} />
          </View>
          <ResendRow />
          <PrimaryButton
            label="تأكيد"
            onPress={onConfirmCurrent}
            loading={confirmCurrent.isPending}
          />
          <TouchableOpacity style={styles.modalCancel} onPress={resetToEnter}>
            <Text style={styles.modalCancelText}>تغيير الرقم</Text>
          </TouchableOpacity>
        </>
      )}

      {stage === "verify_new" && (
        <>
          <Text style={styles.otpHint}>
            أدخل الرمز المرسل إلى جوالك الجديد {newPhone}
          </Text>
          <View style={styles.otpWrap}>
            <OTPInputs length={4} otp={otp} setOtp={setOtp} />
          </View>
          <ResendRow />
          <PrimaryButton
            label="تأكيد التغيير"
            onPress={onConfirmNew}
            loading={confirmNew.isPending}
          />
          <TouchableOpacity style={styles.modalCancel} onPress={resetToEnter}>
            <Text style={styles.modalCancelText}>تغيير الرقم</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB 4 — Change email address (6-digit OTP)
// ─────────────────────────────────────────────────────────────────────────────

const EmailTab = ({ providerData }: { providerData: any }) => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const user = providerData?.user ?? providerData ?? {};
  const currentEmail: string = user?.email ?? "";

  const sendCode = useChangeProviderEmail();
  const confirmCode = useConfirmProviderEmail();
  const resend = useResendProviderEmailOtp();

  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [stage, setStage] = useState<"enter" | "verify">("enter");
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCountdown = () => {
    setSeconds(60);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  const onSend = () => {
    if (!newEmail.trim()) {
      dispatch(showToast("يرجى إدخال البريد الإلكتروني الجديد"));
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail.trim())) {
      dispatch(showToast("يرجى إدخال بريد إلكتروني صحيح"));
      return;
    }
    sendCode.mutate(newEmail.trim().toLowerCase(), {
      onSuccess: () => {
        dispatch(showToast("تم إرسال رمز التحقق إلى بريدك الجديد"));
        setStage("verify");
        setOtp("");
        startCountdown();
      },
    });
  };

  const onResend = () => {
    if (seconds > 0) return;
    resend.mutate(newEmail.trim().toLowerCase(), {
      onSuccess: () => {
        dispatch(showToast("تم إعادة إرسال الرمز"));
        startCountdown();
      },
    });
  };

  const onConfirm = () => {
    if (otp.length < 6) {
      dispatch(showToast("يرجى إدخال رمز التحقق كاملاً (6 أرقام)"));
      return;
    }
    confirmCode.mutate(
      { email: newEmail.trim().toLowerCase(), otp_code: otp },
      {
        onSuccess: () => {
          dispatch(showToast("تم تغيير البريد الإلكتروني بنجاح"));
          dispatch(updateUser({ email: newEmail.trim().toLowerCase() }));
          queryClient.invalidateQueries({ queryKey: ["provider-me"] });
          setStage("enter");
          setNewEmail("");
          setOtp("");
        },
      },
    );
  };

  return (
    <View>
      <View style={styles.currentInfoBox}>
        <Ionicons name="mail-outline" size={18} color={Colors.lightTextGray} />
        <Text style={styles.currentInfoText}>
          البريد الحالي: {currentEmail}
        </Text>
      </View>

      {stage === "enter" ? (
        <>
          <Field
            label="البريد الإلكتروني الجديد"
            value={newEmail}
            onChangeText={setNewEmail}
            keyboardType="email-address"
            placeholder="example@email.com"
          />
          <PrimaryButton
            label="إرسال رمز التحقق"
            onPress={onSend}
            loading={sendCode.isPending}
          />
        </>
      ) : (
        <>
          <Text style={styles.otpHint}>
            أدخل الرمز المكون من 6 أرقام المرسل إلى {newEmail}
          </Text>
          <View style={styles.otpWrap}>
            <OTPInputs length={6} otp={otp} setOtp={setOtp} />
          </View>
          <View style={styles.resendRow}>
            {seconds > 0 ? (
              <Text style={styles.countdownText}>
                إعادة الإرسال خلال {seconds} ثانية
              </Text>
            ) : (
              <TouchableOpacity onPress={onResend} disabled={resend.isPending}>
                <Text style={styles.resendText}>إعادة إرسال الرمز</Text>
              </TouchableOpacity>
            )}
          </View>
          <PrimaryButton
            label="تأكيد التغيير"
            onPress={onConfirm}
            loading={confirmCode.isPending}
          />
          <TouchableOpacity
            style={styles.modalCancel}
            onPress={() => {
              setStage("enter");
              setOtp("");
            }}
          >
            <Text style={styles.modalCancelText}>تغيير البريد</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB 5 — Notification preferences
// ─────────────────────────────────────────────────────────────────────────────

type NotifRow = { key: NotificationType; label: string };
const NOTIF_ROWS: NotifRow[] = [
  { key: "push", label: "إشعارات التطبيق" },
  { key: "email", label: "إشعارات البريد" },
  { key: "sms", label: "الرسائل النصية" },
];

const NotificationsTab = ({ providerData }: { providerData: any }) => {
  const dispatch = useAppDispatch();
  const toggle = useToggleProviderNotifications();

  const extract = (d: any) => ({
    push: !!(d?.notifications?.push ?? d?.push_notifications ?? false),
    email: !!(d?.notifications?.email ?? d?.email_notifications ?? false),
    sms: !!(d?.notifications?.sms ?? d?.sms_notifications ?? false),
  });

  const [prefs, setPrefs] = useState(() => extract(providerData));

  useEffect(() => {
    if (!providerData) return;
    setPrefs(extract(providerData));
  }, [providerData]);

  const onToggle = (key: NotificationType, next: boolean) => {
    setPrefs((p) => ({ ...p, [key]: next }));
    toggle.mutate(
      { type: key, enabled: next },
      {
        onSuccess: () => dispatch(showToast("تم تحديث التفضيلات")),
        onError: () => setPrefs((p) => ({ ...p, [key]: !next })),
      },
    );
  };

  return (
    <View>
      {NOTIF_ROWS.map((row: NotifRow) => (
        <View key={row.key} style={styles.notifRow}>
          <Text style={styles.notifLabel}>{row.label}</Text>
          <Switch
            value={prefs[row.key]}
            onValueChange={(v: boolean) => onToggle(row.key, v)}
            trackColor={{
              false: Colors.gray,
              true: Colors.secondaryTransparent,
            }}
            thumbColor={prefs[row.key] ? Colors.secondary : "#f4f3f4"}
          />
        </View>
      ))}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Screen shell
// ─────────────────────────────────────────────────────────────────────────────

const ProviderSettings = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const swipeGesture = useBackToProviderHome();
  const dispatch = useAppDispatch();

  const { data: providerData, isPending } = useProviderMe();
  const [tab, setTab] = useState(0);
  const [showLogout, setShowLogout] = useState(false);

  const { token } = useAppSelector((s) => s.auth);
  const language = useAppSelector((s) => s.language.current);
  const [showLangModal, setShowLangModal] = useState(false);
  const { clearSession } = useSessionLogout();
  const { mutate: logoutMutation, isPending: isLoggingOut } = useLogout(
    token ?? "",
  );

  const onLogout = () => {
    logoutMutation(undefined, {
      onSettled: async () => {
        await clearSession();
        setShowLogout(false);
        router.replace(SCREENS_PATHS.PROVIDER.LOGIN as any);
      },
    });
  };

  const goToNotifications = () =>
    router.push(SCREENS_PATHS.PROVIDER.NOTIFICATIONS as any);

  return (
    <GestureDetector gesture={swipeGesture}>
      <View style={styles.root}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <BrandIcon top={insets.top + 20} size={35} />
          <Text style={styles.headerTitle}>الإعدادات</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => setShowLangModal(true)}
              activeOpacity={0.7}
            >
              <LanguageIcon width={20} height={20} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={goToNotifications}
              activeOpacity={0.7}
            >
              <Ionicons
                name="notifications-outline"
                size={20}
                color={Colors.darkGray}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => setShowLogout(true)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="power-outline"
                size={20}
                color={Colors.darkGray}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sub-tabs */}
        <View style={styles.tabsBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsRow}
          >
            {SUB_TABS.map((label: string, i: number) => (
              <TouchableOpacity
                key={i}
                style={[styles.pill, tab === i && styles.pillActive]}
                onPress={() => setTab(i)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.pillText, tab === i && styles.pillTextActive]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Body */}
        {isPending ? (
          <View style={styles.centerPad}>
            <ActivityIndicator size="large" color={Colors.secondary} />
          </View>
        ) : (
          <KeyboardAwareScrollView
            style={styles.body}
            contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
            showsVerticalScrollIndicator={false}
          >
            {tab === 0 && <ProfileTab providerData={providerData} />}
            {tab === 1 && <BankTab providerData={providerData} />}
            {tab === 2 && <PhoneTab providerData={providerData} />}
            {tab === 3 && <EmailTab providerData={providerData} />}
            {tab === 4 && <NotificationsTab providerData={providerData} />}

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.outlinedBtn, styles.actionsRowBtn]}
                onPress={openStoreRating}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="star-outline"
                  size={18}
                  color={Colors.secondary}
                />
                <Text style={styles.outlinedBtnText}>قيّم التطبيق</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.outlinedBtn, styles.actionsRowBtn]}
                onPress={shareStoreLink}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="share-social-outline"
                  size={18}
                  color={Colors.secondary}
                />
                <Text style={styles.outlinedBtnText}>مشاركة التطبيق</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAwareScrollView>
        )}

        <ConfirmationModal
          visible={showLogout}
          title="تسجيل الخروج"
          description="هل أنت متأكد من تسجيل الخروج؟"
          confirmText="تسجيل الخروج"
          cancelText="تراجع"
          loader={isLoggingOut}
          onCancel={() => setShowLogout(false)}
          onConfirm={onLogout}
        />

        <ConfirmationModal
          visible={showLangModal}
          icon={<WarnningIcon />}
          title="تغيير اللغة"
          description="سيتم إعادة تشغيل التطبيق لتطبيق اللغة الجديدة"
          confirmText="تأكيد"
          cancelText="تراجع"
          onCancel={() => setShowLangModal(false)}
          onConfirm={() => {
            setShowLangModal(false);
            dispatch(changeLanguage(language === "ar" ? "en" : "ar"));
          }}
        />
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.screenBG },

  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { color: Colors.text, fontSize: 19, fontWeight: "800" },
  headerActions: { flexDirection: "row", gap: 10 },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  tabsBar: {
    backgroundColor: Colors.white,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray,
  },
  tabsRow: { paddingHorizontal: 14, gap: 8, flexDirection: "row" },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  pillActive: { backgroundColor: Colors.secondary },
  pillText: { fontSize: 13, color: Colors.lightTextGray, fontWeight: "600" },
  pillTextActive: { color: Colors.white, fontWeight: "700" },

  body: { flex: 1 },
  centerPad: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: { color: Colors.lightTextGray, fontSize: 14 },
  retryBtn: {
    marginTop: 8,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: { color: Colors.white, fontWeight: "700" },

  logoBlock: { alignItems: "center", marginBottom: 18 },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#F1E4DF",
    alignItems: "center",
    justifyContent: "center",
  },
  logoImg: { width: 120, height: 120, borderRadius: 60 },
  logoCamera: {
    position: "absolute",
    bottom: 6,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  logoLabel: { marginTop: 10, color: Colors.textDarkGray, fontWeight: "600" },

  fieldCard: { marginBottom: 14 },
  fieldLabel: {
    fontSize: 13,
    color: Colors.textDarkGray,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "right",
    writingDirection: "rtl",
  },
  fieldInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.gray,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  fieldReadOnly: { backgroundColor: Colors.surface },
  fieldInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    paddingVertical: 12,
  },
  fieldInputMultiline: { height: 100, textAlignVertical: "top" },

  primaryBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: 16,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  primaryBtnText: { color: Colors.white, fontSize: 16, fontWeight: "700" },
  btnDisabled: { opacity: 0.6 },

  bankCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  bankCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bankName: { fontSize: 16, fontWeight: "700", color: Colors.text },
  defaultBadge: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  defaultBadgeText: { color: Colors.blue, fontSize: 11, fontWeight: "700" },
  bankIban: {
    marginTop: 8,
    fontSize: 15,
    color: Colors.textDarkGray,
    letterSpacing: 1,
  },
  bankHolder: { marginTop: 4, fontSize: 13, color: Colors.lightTextGray },
  bankActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
  },
  setDefaultBtn: { flexDirection: "row", alignItems: "center", gap: 5 },
  setDefaultText: { color: Colors.secondary, fontSize: 13, fontWeight: "600" },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.lightPink,
  },
  deleteText: { color: Colors.error, fontSize: 13, fontWeight: "700" },

  outlinedBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.secondary,
    borderRadius: 16,
    height: 52,
    marginTop: 6,
  },
  outlinedBtnText: { color: Colors.secondary, fontSize: 15, fontWeight: "700" },
  actionsRow: { flexDirection: "row", gap: 10, marginTop: 6 },
  actionsRowBtn: { flex: 1, marginTop: 0 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 34,
  },
  modalHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.gray,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: Colors.text,
    textAlign: "right",
    marginBottom: 16,
  },
  modalCancel: { alignItems: "center", paddingVertical: 14 },
  modalCancelText: {
    color: Colors.lightTextGray,
    fontSize: 14,
    fontWeight: "600",
  },

  currentInfoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
  },
  currentInfoText: {
    color: Colors.textDarkGray,
    fontSize: 14,
    fontWeight: "600",
  },

  otpHint: {
    textAlign: "center",
    color: Colors.textDarkGray,
    fontSize: 14,
    marginBottom: 18,
  },
  otpWrap: { marginBottom: 18 },
  resendRow: { alignItems: "center", marginBottom: 18 },
  countdownText: { color: Colors.lightTextGray, fontSize: 13 },
  resendText: { color: Colors.secondary, fontSize: 14, fontWeight: "700" },

  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  notifLabel: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: "600",
    textAlign: "right",
    writingDirection: "rtl",
  },
});

export default ProviderSettings;
