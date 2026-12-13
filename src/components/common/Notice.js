import { View, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { mainStyle } from '../../styles/mainStyle'
import { gameStyle } from '../../styles/gameStyle'

export const Notice = ({ text, success = false, style }) => {
    if (!text) return null

    return (
        <View
            style={[
                mainStyle.notice,
                success ? mainStyle.inputCorrect : mainStyle.inputError,
                style,
            ]}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
        >
            {success ? (
                <View style={[gameStyle.gameSuccessBadge, mainStyle.noticeCheck]}>
                    <Text style={gameStyle.gameSuccessIcon}>✓</Text>
                </View>
            ) : (
                <Ionicons name="alert-circle" color={mainStyle.red.color} size={24} />
            )}
            <Text selectable style={mainStyle.noticeText}>{text}</Text>
        </View>
    )
}
