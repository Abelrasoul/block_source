import Colors from '@/themes/colors';
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  scrollView: {
    backgroundColor: Colors.primary,
  },
  title: {
    marginTop: 10,
    width: "50%",
  },
  outerCard: {
    paddingHorizontal: 0,
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1
  },
});