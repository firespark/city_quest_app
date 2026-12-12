import { Image, Platform, Text, TouchableOpacity, View } from 'react-native'
import { ARSearch } from '../components/game/ar/ARSearch'
import { arStyle } from '../styles/arStyle'
import { mainStyle } from '../styles/mainStyle'

const isValidPoint = point => point && Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 90
    && Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180
    && Number.isFinite(point.activationRadius) && point.activationRadius > 0
    && Number.isFinite(point.direction) && Number.isFinite(point.elevationAngle)
    && typeof point.text === 'string' && point.text.trim().length > 0

export const ARScreen = ({ point, onClose }) => {
    let search = null
    if (isValidPoint(point)) {
        search = Platform.OS === 'android' ? <ARSearch point={point} onClose={onClose} /> : (
            <View style={arStyle.center}><Text style={arStyle.text}>Поиск AR-надписей доступен в приложении для Android.</Text></View>
        )
    }

    return (
        <View style={arStyle.page}>
            <View style={arStyle.header}>
                <TouchableOpacity style={mainStyle.backButton} accessibilityRole="button" accessibilityLabel="Вернуться к заданию" activeOpacity={0.7} onPress={onClose}>
                    <Image source={require('../../assets/img/back.png')} style={mainStyle.backIcon} />
                </TouchableOpacity>
                <Text style={arStyle.title}>Поиск надписи</Text>
            </View>
            {search}
        </View>
    )
}
