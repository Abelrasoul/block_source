import { FilterModalIcon, ResetFormIcon } from '@/assets';
import { useCities, useProductDimensions } from '@/hooks/Queries';
import Colors from '@/themes/colors';
import { BlurView } from 'expo-blur';
import { forwardRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import AppBottomSheetModal, { AppBottomSheetRef } from '../AppBottomSheetModal';
import Radio from '../Radio';
import SelectPicker from '../SelectPicker';
import Text from '../Text';

export type FilterFormState = {
  distance: 'asc' | 'desc' | null;
  rating: 'asc' | 'desc' | null;
  price: 'asc' | 'desc' | null;
  sortOrder: 'asc' | 'desc' | null;
  cityId?: string | number | null;
  dimensionId: string | number | null;
};

export type ConfirmModalProps = {
  onConfirm: (state: FilterFormState) => void;
  initialState?: Partial<FilterFormState>;
  filterType?: "Providers" | "Products";
};

const FilterModal = forwardRef<AppBottomSheetRef, ConfirmModalProps>((
  {
    onConfirm,
    initialState,
    filterType = "Providers",
  },
  ref
) => {
  const { t } = useTranslation()
  const [form, setForm] = useState<FilterFormState>({
    distance: initialState?.distance ?? null,
    rating: initialState?.rating ?? null,
    price: initialState?.price ?? null,
    sortOrder: initialState?.sortOrder ?? null,
    cityId: initialState?.cityId ?? null,
    dimensionId: initialState?.dimensionId ?? null,
  });
  const { data: cities } = useCities()
  const { data: productDimensions } = useProductDimensions();

  return (
    <AppBottomSheetModal ref={ref} snapPoints={['77%']}>
      <BlurView
        intensity={10}
        style={{ backgroundColor: Colors.transparentWhite }}
        tint='extraLight'
        className="w-full border-t border-t-gray rounded-t-2xl px-5 pt-6 pb-12 overflow-hidden">
        <View className='items-center'>
          <FilterModalIcon />
          <Text type='p1' className='text-secondary'>{t("general.filter")}</Text>
        </View>

        {
          filterType === "Providers" && (
            <View>
              <Text type="p2">{t("general.distance")}</Text>
              <View className='flex-row justify-between mb-4'>
                <Radio
                  label={t('general.nearToFar')}
                  checked={form.distance === 'asc'}
                  onChange={() => setForm(prev => ({ ...prev, distance: 'asc' }))}
                  className='me-4'
                />

                <Radio
                  label={t('general.farToNear')}
                  checked={form.distance === 'desc'}
                  onChange={() => setForm(prev => ({ ...prev, distance: 'desc' }))}
                />
              </View>
            </View>
          )
        }

        {
          filterType === "Providers" && (
            <View>
              <Text type="p2">{t("general.rating")}</Text>
              <View className='flex-row justify-between mb-4'>
                <Radio
                  label={t('general.heighRate')}
                  checked={form.rating === 'desc'}
                  onChange={() => setForm(prev => ({ ...prev, rating: 'desc' }))}
                  className='me-4'
                />

                <Radio
                  label={t('general.lowRate')}
                  checked={form.rating === 'asc'}
                  onChange={() => setForm(prev => ({ ...prev, rating: 'asc' }))}
                />
              </View>
            </View>
          )
        }

        {
          filterType === "Products" && (
            <View>
              <Text type="p2">{t("general.ordering")}</Text>
              <View className='flex-row justify-between mb-4'>
                <Radio
                  label={t('general.heighOrdering')}
                  checked={form.sortOrder === 'desc'}
                  onChange={() => setForm(prev => ({ ...prev, sortOrder: 'desc' }))}
                  className='me-4'
                />

                <Radio
                  label={t('general.lowOrdering')}
                  checked={form.sortOrder === 'asc'}
                  onChange={() => setForm(prev => ({ ...prev, sortOrder: 'asc' }))}
                />
              </View>
            </View>
          )
        }

        {/* <View>
          <Text type="p2">{t("general.pricing")}</Text>
          <View className='flex-row justify-between mb-4'>
            <Radio
              label={t('general.heighPrice')}
              checked={form.price === 'desc'}
              onChange={() => setForm(prev => ({ ...prev, price: 'desc' }))}
              className='me-4'
            />

            <Radio
              label={t('general.lowPrice')}
              checked={form.price === 'asc'}
              onChange={() => setForm(prev => ({ ...prev, price: 'asc' }))}
            />
          </View>
        </View> */}

        {
          filterType === "Providers" && (
            <View>
              <SelectPicker
                label={t('general.city')}
                placeholder={t('general.selectCity')}
                cancelLabel={t("general.cancel")}
                doneLabel={t("general.done")}
                onChange={val => setForm(prev => ({ ...prev, cityId: val }))}
                data={cities}
                value={form?.cityId}
              />
            </View>
          )
        }

        {
          filterType === "Products" && (
            <View>
              <SelectPicker
                label={t('general.dimensions')}
                placeholder={t('general.selectDimensions')}
                cancelLabel={t("general.cancel")}
                doneLabel={t("general.done")}
                onChange={value => setForm(prev => ({ ...prev, dimensionId: value }))}
                data={productDimensions?.dimensions}
                value={form?.dimensionId}
              />
            </View>
          )
        }

        <View className="flex-row w-full gap-3 justify-center items-center">
          <Pressable onPress={() => onConfirm(form)} className='flex-1 h-[56] bg-secondary items-center justify-center rounded-[50] my-6'>
            <Text type="p1" className='text-white'>{t("general.search")}</Text>
          </Pressable>

          <Pressable onPress={() => setForm({ distance: null, rating: null, price: null, cityId: null, dimensionId: null, sortOrder: null })}>
            <ResetFormIcon width={45} height={45} />
          </Pressable>
        </View>
      </BlurView>
    </AppBottomSheetModal>
  );
});

FilterModal.displayName = 'FilterModal';

export default FilterModal;
