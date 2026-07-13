
import { COUNTRIES_PHONE_BY_CODE } from '@/assets/svgs/countries-flags';
import Colors from '@/themes/colors';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Text from '../Text';

export interface SelectCountriesListProps {
  value?: string;
  onChange?: (code: string) => void;
  placeholder?: string;
}

const SelectCountriesList: React.FC<SelectCountriesListProps> = ({
  value,
  onChange,
  placeholder = 'Select country',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [internalCode, setInternalCode] = useState<string | undefined>(value);
  const effectiveCode = value ?? internalCode;

  React.useEffect(() => {
    if (value !== undefined) setInternalCode(value);
  }, [value]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES_PHONE_BY_CODE;
    return COUNTRIES_PHONE_BY_CODE.filter(({ countryCode, phoneCode }) =>
      countryCode.toLowerCase().includes(q) || (phoneCode ?? '').toLowerCase().includes(q)
    );
  }, [query]);

  const selected = useMemo(() => {
    return COUNTRIES_PHONE_BY_CODE.find(c => c.countryCode === effectiveCode);
  }, [effectiveCode]);

  const handleSelect = (code: string) => {
    setInternalCode(code);
    onChange?.(code);
    setOpen(false);
  };

  const renderItem = ({ item }: { item: (typeof COUNTRIES_PHONE_BY_CODE)[number] }) => {
    const Flag: any = item.flag;
    return (
      <TouchableOpacity 
        style={[styles.row, { backgroundColor: effectiveCode === item?.countryCode ? '#eee' : 'transparent' }]}
        activeOpacity={0.7}
        onPress={() => handleSelect(item.countryCode)}
      >
        {Flag && <Flag width={24} height={16} />}
        <Text style={styles.phoneText}>{item.phoneCode ?? ''}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <Pressable style={styles.trigger} onPress={() => setOpen(true)}>
        <Text style={styles.triggerText}>
          {selected ? `${selected.phoneCode ? `(${selected.phoneCode})` : ''}` : placeholder}
        </Text>
        <View style={[styles.flagDivider]}>
          {selected?.flag && <selected.flag width={24} height={16} />}
        </View>
      </Pressable>

      <Modal animationType="slide" transparent visible={open} onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
        <View style={styles.sheet}>
          <View style={styles.searchWrap}>
            <TextInput
              placeholder="Search code or phone…"
              value={query}
              onChangeText={setQuery}
              style={styles.searchInput}
              autoFocus
            />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            {items.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No results</Text>
              </View>
            ) : (
              items.map((item, index) => (
                <React.Fragment key={item.countryCode}>
                  {renderItem({ item })}
                  {index < items.length - 1 && <View style={styles.sep} />}
                </React.Fragment>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    height: '100%',
    width: 90,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  triggerText: {
    fontSize: 16,
    color: '#222',
    textAlignVertical: 'center',
  },
  flagDivider: {
    borderStartWidth: 1,
    borderStartColor: Colors.gray,
    paddingStart: 8,
    height: '80%',
    justifyContent: 'center',
  },
  flagPlaceholder: {
    width: 24,
    height: 16,
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '70%',
    backgroundColor: '#FFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  searchWrap: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
  },
  searchInput: {
    height: 44,
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  rowText: {
    fontSize: 16,
    color: '#222',
    width: 48,
  },
  phoneText: {
    fontSize: 15,
    color: '#666',
  },
  sep: {
    height: 1,
    backgroundColor: '#F1F1F1',
  },
  empty: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
  },
});

export default SelectCountriesList;
