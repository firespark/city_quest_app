import { View, ActivityIndicator, Text } from 'react-native'

import { mainStyle } from '../../styles/mainStyle'

export const Loader = ({ overlay = false }) => {
    return (
        <View style={[mainStyle.loaderOverlay, overlay && mainStyle.formLoader]}>
            <ActivityIndicator size="large" color="#17A2B8" />
            <Text style={mainStyle.loaderText}>Загрузка</Text>
        </View>
    )
}
