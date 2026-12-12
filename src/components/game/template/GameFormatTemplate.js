import { useContext, useState } from 'react'
import { View, TouchableOpacity, Text } from 'react-native'

import { mainStyle } from '../../../styles/mainStyle'
import { gameStyle } from '../../../styles/gameStyle'

import { GameFormat } from '../GameFormat'
import { QuestLocationSettings } from '../QuestLocationSettings'

import { Loader } from '../../common/Loader'
import { Error } from '../../common/Error'

import { MainContext } from '../../../context/mainContext'
import { QuestLocationContext, saveQuestLocationOptions } from '../../../context/QuestLocationContext'
import { Http } from '../../../scripts/http'
import { optionEnabled } from '../../../scripts/questOptions'

export const GameFormatTemplate = ({ game, setGame }) => {

    const { questId, token } = useContext(MainContext)
    const { options, setOptions } = useContext(QuestLocationContext)
    const [selectedId, setSelectedId] = useState(1);
    const [settingsExpanded, setSettingsExpanded] = useState(false)

    const [loader, setLoader] = useState(false)
    const [error, setError] = useState(null)

    const setFormat = async () => {
        setError(null)
        setLoader(true)
        try {
            if (selectedId === 1) await saveQuestLocationOptions(questId, options)
            const postdata = { format_id: selectedId }
            const output = await Http.post(`${process.env.EXPO_PUBLIC_API_URL}/games/setFormat/${questId}`, postdata, token)

            if (output.success == 1) {
                setGame(output.data)
            } else {
                setError(output.error || 'Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
            }
        } catch (e) {
            console.error('Error:', e)
            setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
        } finally {
            setLoader(false)
        }
    }

    if (loader) return <Loader />

    return (
        <View style={gameStyle.modeTemplateContainer}>
            <View style={mainStyle.center}>
                <Text style={mainStyle.titleMain}>Выбери формат</Text>
            </View>

            <GameFormat
                tourEnabled={optionEnabled(game?.tour_enabled)}
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                settingsExpanded={settingsExpanded}
                onToggleSettings={() => setSettingsExpanded(expanded => !expanded)}
                questSettings={<QuestLocationSettings options={options} onChange={setOptions} />}
            />

            {error && <View><Error text={error} /></View>}

            <View style={[mainStyle.center, mainStyle.mt5]}>
                <TouchableOpacity
                    style={mainStyle.primaryButton}
                    activeOpacity={0.7}
                    onPress={setFormat}
                >
                    <Text style={mainStyle.primaryButtonText}>Начать</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}
