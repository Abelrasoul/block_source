import { DeleteGIF, EditCartIcon } from '@/assets';
import { ConfirmationModal, ImageWithLoader, Text } from '@/comman';
import { showToast } from '@/features/toaster';
import { useDeleteCartItem, usePutCart } from '@/hooks/Queries';
import { useAppDispatch } from '@/hooks/reduxHooks';
import Colors from '@/themes/colors';
import { SCREENS_PATHS } from '@/utils/screensPaths';
import { Feather, FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Image, TextInput, TouchableOpacity, View } from 'react-native';

const CartProductItem = ({ item, itemsLength, index }: any) => {
  const { t } = useTranslation();
  const [editQuantity, setEditQuantity] = useState(false)
  // Local DRAFT quantity, used only while editing. Display always falls back
  // to the server value (`item.quantity`) so it can never show stale data.
  const [quantity, setQuantity] = useState<number>(Number(item?.quantity) || 0)
  const [showModal, setShowModal] = useState(false)
  const [error, setError] = useState(false)
  const inputRef = useRef<TextInput>(null);
  const { mutate: putCartItem, isPending } = usePutCart()
  const { mutate: deleteCartItem, isPending: isDelCartItemPending } = useDeleteCartItem()
  const dispatch = useAppDispatch()
  const router = useRouter();
  const MIN_VALUE = 500;
  const MAX_VALUE = 50000;

  const onDeleteCartItem = () => {
    // Optimistic cache removal happens inside `useDeleteCartItem`; the Redux
    // mirror follows via `useCartSync`. Nothing to dispatch here.
    deleteCartItem(item?.id, {
      onSuccess: () => setShowModal(false),
    })
  }

  const onUpdateCart = (id: number) => {
    if (editQuantity) {
      const safeQty = Number(quantity) || 0;
      if (safeQty > MAX_VALUE || safeQty < MIN_VALUE) {
        return dispatch(
          showToast(
            t('products.quantityError', { min: MIN_VALUE, max: MAX_VALUE }),
          ),
        );
      }
      // putCartItem invalidates the cart query -> useCartSync reconciles Redux.
      putCartItem({ request: { quantity: safeQty, notes: "" }, id });
      setEditQuantity(false);
      return;
    }

    // Entering edit mode — seed the draft from the current server value.
    setQuantity(Number(item?.quantity) || 0);
    setError(false);
    setEditQuantity(true);
  }

  useEffect(() => {
    if (!editQuantity) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelection(0, String(quantity).length);
    }, 300);
    return () => clearTimeout(timer);
    // Only re-run when edit mode toggles, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editQuantity]);

  const clampToNonNegative = useCallback((n: number) => (Number.isFinite(n) && n > 0 ? n : 0), []);

  const handleChange = useCallback((val: string) => {
    const onlyDigits = val.replace(/[^0-9]/g, '');
    const parsed = parseInt(onlyDigits, 10);
    setQuantity(Number.isNaN(parsed) ? 0 : clampToNonNegative(parsed));
    setError(parsed > MAX_VALUE || parsed < MIN_VALUE)

  }, [clampToNonNegative]);

  return (
    <TouchableOpacity
      key={`cart_item_${index}`}
      className={`${itemsLength !== index + 1 && "border-b border-b-lightGray"} flex-row mb-2 items-center`}
      onPress={() => router.navigate({
        pathname: SCREENS_PATHS.APP.PRODUCT,
        params: {id: item?.product?.id, type: item?.type}
      })}
    >
      <View className='border border-gray m-3 rounded-md overflow-hidden'>
        <ImageWithLoader
            source={{ uri: item?.product?.image }} className='h-[100] w-[100]'
        />
      </View>
      <View className='flex-1 pr-2'>
        <Text type='p2' className='text-mainTextColor'>
          {item?.product?.name?.length > 25
            ? item?.product?.name.slice(0, 25) + '...'
            : item?.product?.name}
        </Text>
        <Text type='p4' className='text-lightTextGray my-1'>
          {`${t("products.size")} ${item?.product?.dimensions?.label}`}
        </Text>
        <View className='flex-row'>
          <View className={`flex-row border ${error ? "border-error" : "border-gray"} rounded-lg p-2 flex-1 me-2`}>
            {isPending ? <ActivityIndicator color={Colors?.secondary} className='flex-1 align-center' /> :
              <>
                {
                  editQuantity ?
                    <TextInput
                      ref={inputRef}
                      className={`${error ? "text-error" : "text-lightTextGray"} py-1 flex-1`}
                      value={String(quantity)}
                      keyboardType="number-pad"
                      inputMode="numeric"
                      returnKeyType="done"
                      textAlign="center"
                      placeholder={t("products.quantity")}
                      onChangeText={handleChange}
                      onSubmitEditing={() => onUpdateCart(item?.id)}
                    /> :
                    <>
                      <Text type='p3' className='text-lightTextGray'>{t("products.quantity")}: </Text>
                      <Text type='p3' className='text-secondary flex-1'>{item?.quantity}</Text>
                    </>
                }
                <TouchableOpacity onPress={() => onUpdateCart(item?.id)}>
                  {editQuantity ? <Feather name="check" size={24} color={Colors.secondary} /> : <EditCartIcon />}
                </TouchableOpacity>
              </>}
          </View>
          <TouchableOpacity
            className='p-2 border border-lightGray rounded-lg items-center justify-center'
            onPress={() => setShowModal(true)}
          >
            <FontAwesome name="trash-o" size={22} color={Colors.secondary} />
          </TouchableOpacity>
        </View>
      </View>
      <ConfirmationModal
        title={t('general.doYouWantToDeleteCartItem')}
        description={t('general.areYouSureToDeleteCartItem')}
        visible={showModal}
        onCancel={() => setShowModal(false)}
        onConfirm={onDeleteCartItem}
        icon={<Image source={DeleteGIF} />}
        confirmText={t('general.confirm')}
        cancelText={t('general.cancel')}
        loader={isDelCartItemPending}
      />
    </TouchableOpacity>
  );
};

export default CartProductItem;
