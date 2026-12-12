import { useContext } from 'react'
import { View, Text, TouchableOpacity, Linking } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { arStyle } from '../../../styles/arStyle'
import { TaskAnswerForm } from '../tasks/TaskAnswerForm'
import { QuestLocationContext } from '../../../context/QuestLocationContext'

export const ArInscriptionTask = ({ game, setGame, setModal }) => {
    const { options } = useContext(QuestLocationContext)
    const instruction = game.ar_point.instruction?.trim() || 'Подойди к достопримечательности и найди скрытую надпись с помощью камеры.'
    return (
        <View style={mainStyle.container}>
            <Text style={mainStyle.titleMain}>Найди Ответ</Text>
            <View style={[mainStyle.card, arStyle.taskContent]}>
                <Text style={arStyle.text}>{instruction}</Text>
                {options.showMap && (
                    <Text
                        style={mainStyle.link}
                        accessibilityRole="link"
                        onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(game.ar_point.latitude + ',' + game.ar_point.longitude)}`)}
                    >
                        Точка на карте
                    </Text>
                )}
                <TouchableOpacity style={arStyle.utilityButton} accessibilityRole="button" activeOpacity={0.7} onPress={() => setModal('ar')}>
                    <Text style={arStyle.utilityButtonText}>Найти ответ</Text>
                </TouchableOpacity>
            </View>
            <TaskAnswerForm game={game} setGame={setGame} setModal={setModal} answerNumber={2} />
        </View>
    )
}
