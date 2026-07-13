import { Card, Text } from '@/comman';
import { useGooglePlaces, usePlaceCoords } from '@/hooks/Queries';
import { useAppSelector } from '@/hooks/reduxHooks';
import Colors from '@/themes/colors';
import { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  Animated,
  Easing,
  Keyboard,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';

type Prediction = {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
  terms: any[]
};

interface PlacesListTypes {
  updateSearch?: (val: string) => void;
  search: string;
  setPlaceCoords: (coords: { latitude: number, longitude: number, item: Prediction | null }) => void;
}

const PlacesList = ({ search, setPlaceCoords }: PlacesListTypes) => {
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [visible, setVisible] = useState(false);
  const heightAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [cachedPlaces, setCachedPlaces] = useState<Prediction[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Prediction | null>(null);
  const language = useAppSelector(state => state.language.current);
  const { data: places } = useGooglePlaces(debouncedSearch, language);
  const { data: placeCoords } = usePlaceCoords(selectedPlace?.place_id);
  const displayedPlaces = places && places.length ? places : cachedPlaces;

  const showResults = useCallback((shouldShow: boolean) => {
    Animated.parallel([
      Animated.timing(heightAnim, {
        toValue: shouldShow ? 1 : 0,
        duration: 250,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
      Animated.timing(opacityAnim, {
        toValue: shouldShow ? 1 : 0,
        duration: 200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      })
    ]).start();
  }, [heightAnim, opacityAnim]);

  useEffect(() => {
    if (search !== selectedPlace?.description) {
      const t = setTimeout(() => setDebouncedSearch(search), 150);
      return () => clearTimeout(t);
    }
  }, [search, selectedPlace?.description]);

  useEffect(() => {
    const shouldOpen = debouncedSearch.trim().length >= 2;
    setVisible(shouldOpen);
  }, [debouncedSearch]);

  useEffect(() => {
    showResults(visible);
  }, [visible, showResults]);

  useEffect(() => {
    if (places && places.length) {
      setCachedPlaces(places);
    }
  }, [places]);

  useEffect(() => {
    if (placeCoords && placeCoords.lat && placeCoords.lng) {
      setPlaceCoords({
        latitude: placeCoords.lat,
        longitude: placeCoords.lng,
        item: selectedPlace
      });
    }
  }, [placeCoords, setPlaceCoords, selectedPlace]);

  const handleSelectPlace = async (item: Prediction) => {
    Keyboard.dismiss();
    setSelectedPlace(item);
    setVisible(false);
    showResults(false);
  };

  const renderPrediction = ({ item }: { item: Prediction }) => {
    const title = item.structured_formatting?.main_text || item.description;
    const subtitle = item.structured_formatting?.secondary_text;
    return (
      <TouchableOpacity
        style={styles.resultItem}
        activeOpacity={0.7}
        onPress={() => handleSelectPlace(item)}
      >
        <Text style={styles.resultTitle} numberOfLines={1}>{title}</Text>
        {!!subtitle && <Text style={styles.resultSubtitle} numberOfLines={1}>{subtitle}</Text>}
      </TouchableOpacity>
    );
  };

  const animatedHeight = heightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 200]
  });

  if (!visible) {
    return null;
  }

  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          height: animatedHeight,
          opacity: opacityAnim 
        }
      ]}
    >
      <Card backgroundColor={Colors.white} style={styles.resultsCard}>
        <BottomSheetFlatList
          data={displayedPlaces}
          keyExtractor={(it: Prediction) => it.place_id}
          renderItem={renderPrediction}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>لا توجد نتائج</Text>
            </View>
          }
          contentContainerStyle={styles.listContent}
        />
      </Card>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    marginBottom: 12,
  },
  resultsCard: {
    borderRadius: 12,
    overflow: 'hidden',
    flex: 1,
    padding: 0
  },
  listContent: {
    flexGrow: 1,
  },
  resultItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  resultTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: '#222',
  },
  resultSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  sep: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#ececec',
    marginHorizontal: 12,
  },
  empty: {
    padding: 12,
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
  },
});

export default PlacesList;