import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

import { mainStyle } from '../../styles/mainStyle'
import { gameStyle } from '../../styles/gameStyle'

export const GameFormat = ({ selectedId, setSelectedId, tourEnabled = true, settingsExpanded, onToggleSettings, questSettings }) => {
    const formats = [
        {
            id: 1,
            title: 'Квест',
            description: 'Прогулка по достопримечательностям сделана в виде квеста. Чтобы перейти к достопримечательности, нужно сначала разгадать ее название, а затем ответить на вопрос по посещенной локации.'
        },
        {
            id: 2,
            title: 'Экскурсия',
            description: 'Просто экскурсия по достопримечательностям, без загадок.'
        }
    ]

    return (
        <View style={gameStyle.modeListContainer}>
            {formats.filter(format => format.id !== 2 || tourEnabled).map((format) => {
                const isSelected = selectedId === format.id
                const showSettingsButton = isSelected && format.id === 1 && onToggleSettings

                return (
                    <View style={mainStyle.mb5} key={format.id}>
                        <View style={[mainStyle.radioCard, isSelected && mainStyle.radioCardActive, gameStyle.formatCard]}>
                            <TouchableOpacity
                                style={gameStyle.formatChoice}
                                activeOpacity={0.7}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: isSelected }}
                                onPress={() => setSelectedId(format.id)}
                            >
                                <View style={gameStyle.formatControl}>
                                    <View style={[mainStyle.radioOuter, gameStyle.formatRadio, isSelected && mainStyle.radioOuterActive]}>
                                        {isSelected ? <View style={mainStyle.radioInner} /> : null}
                                    </View>
                                </View>

                                <View style={gameStyle.modeTextContainer}>
                                    <Text selectable style={[mainStyle.subtitle, mainStyle.mt5, mainStyle.mb5, isSelected && gameStyle.modeTitleActive]}>
                                        {format.title}
                                    </Text>
                                    <Text selectable style={[mainStyle.description, mainStyle.mb10]}>
                                        {format.description}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                            {showSettingsButton ? (
                                <TouchableOpacity
                                    style={[gameStyle.formatSettingsButton, settingsExpanded && gameStyle.formatSettingsButtonActive]}
                                    accessibilityRole="button"
                                    accessibilityLabel="Настройки квеста"
                                    accessibilityState={{ expanded: settingsExpanded }}
                                    activeOpacity={0.7}
                                    onPress={onToggleSettings}
                                >
                                    <Ionicons name="settings-outline" size={23} color={gameStyle.modeTitleActive.color} />
                                </TouchableOpacity>
                            ) : null}
                        </View>
                        {showSettingsButton && settingsExpanded ? questSettings : null}
                    </View>
                )
            })}
        </View>
    )
}
