import { NoData } from '@/comman';
import { ProviderType } from '@/features/Providers/Types';
import { FlatList, View } from 'react-native';
import FactoryItem from './FactoryItem';

const Providers = ({providers}: {providers: ProviderType[]}) => {
  return (
    <View className='w-full mb-14'>
      <FlatList
        data={providers}
        renderItem={({ item }: { item: ProviderType }) => <FactoryItem {...item} />}
        numColumns={1}
        keyExtractor={(_, index) => `HomeFactory_${index.toString()}`}
        scrollEnabled={false}
        ItemSeparatorComponent={() => <View className='h-4' />}
        ListEmptyComponent={() => <NoData />}
      />
    </View>
  )
}

export default Providers