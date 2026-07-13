import { StyleSheet, View } from 'react-native';

const PaddingView = (props: any) => {
  const {style, className} = props;

  return (
    <View style={[styles.container, style]} className={className}>
      {props.children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 5,
    paddingHorizontal: 15,
  },
});

export default PaddingView;