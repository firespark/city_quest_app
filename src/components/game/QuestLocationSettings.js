import { Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { gameStyle } from '../../styles/gameStyle'
import { mainStyle } from '../../styles/mainStyle'

const fields = [
    { key: 'showMap', label: 'Показывать точку на карте' },
    { key: 'showAddress', label: 'Показывать адрес' },
]

export const QuestLocationSettings = ({ options, onChange }) => (
    <View style={[mainStyle.radioCard, gameStyle.questLocationSettings]}>
        <Text style={[mainStyle.description, gameStyle.questLocationIntro]}>
            Отключи адрес или точку на карте, чтобы усложнить квест.
        </Text>
        {fields.map(({ key, label }) => (
            <TouchableOpacity
                key={key}
                style={gameStyle.questLocationOption}
                activeOpacity={0.7}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: options[key] }}
                onPress={() => onChange(current => ({ ...current, [key]: !current[key] }))}
            >
                <View style={gameStyle.formatControl}>
                    <Ionicons
                        name={options[key] ? 'checkbox' : 'square-outline'}
                        size={22}
                        color={options[key] ? mainStyle.radioOuterActive.borderColor : mainStyle.radioOuter.borderColor}
                    />
                </View>
                <Text style={mainStyle.checkboxText}>{label}</Text>
            </TouchableOpacity>
        ))}
    </View>
)
