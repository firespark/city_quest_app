import { View, Text, TouchableOpacity } from 'react-native'
import { RemoteImage } from '../common/RemoteImage'

import { mainStyle } from '../../styles/mainStyle'
import { gameStyle } from '../../styles/gameStyle'

export const Sight = ({ setModal, title, image }) => {
    return (
        <View style={mainStyle.wrapper}>
            <TouchableOpacity
                activeOpacity={0.7}
                style={gameStyle.sightTouchable}
                onPress={() => {
                    setModal('answer1')
                }}
            >
                <View style={gameStyle.sightImageWrapper}>
                    <RemoteImage
                        source={{ uri: image }}
                        style={gameStyle.sightImage}
                    />
                </View>
                {
                    (title) ? (
                        <View style={[gameStyle.sightTitleWrapper, mainStyle.mt25]}>
                            <Text style={[mainStyle.titleMain, mainStyle.mb10]}>{title}</Text>
                        </View>
                    ) : null
                }
            </TouchableOpacity>
        </View>
    )
}
