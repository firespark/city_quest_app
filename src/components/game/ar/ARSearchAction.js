import { useContext } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { arStyle } from '../../../styles/arStyle'
import { mainStyle } from '../../../styles/mainStyle'
import { QuestLocationContext } from '../../../context/QuestLocationContext'

export const ARSearchAction = ({ point, found, busy, disabled, label, error, onPress }) => {
    const { options } = useContext(QuestLocationContext)

    return (
        <View style={arStyle.actions}>
            {!found && options.showMap ? <Text selectable style={arStyle.hint}>Координаты поиска: {point.latitude}, {point.longitude}</Text> : null}
            {error ? <Text style={arStyle.error}>{error}</Text> : null}
            <TouchableOpacity
                style={[found ? mainStyle.primaryButton : arStyle.utilityButton, disabled && arStyle.buttonDisabled]}
                accessibilityRole="button"
                accessibilityState={{ disabled, busy }}
                activeOpacity={0.7}
                disabled={disabled}
                onPress={onPress}
            >
                <Text style={found ? mainStyle.primaryButtonText : arStyle.utilityButtonText}>{busy ? 'Подожди…' : label}</Text>
            </TouchableOpacity>
        </View>
    )
}
