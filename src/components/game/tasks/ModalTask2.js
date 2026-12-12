import { View, Text } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { gameStyle } from '../../../styles/gameStyle'
import { Hint } from '../hints/Hint'
import { TaskTemplate } from './TaskTemplate'
import { ArInscriptionReview } from '../ar/ArInscriptionReview'

export const ModalTask2 = ({ game, setGame, setModal }) => {
    const hasQuestion = game.task2.tasks.length > 0
    return (
        <View style={mainStyle.mt5}>
            <Text style={mainStyle.preTitle}>Задание выполнено</Text>
            <Text style={mainStyle.titleMain}>{hasQuestion ? 'Вопрос 2' : 'Найди Ответ'}</Text>
            <View style={mainStyle.divider} />
            {hasQuestion ? (
                <TaskTemplate tasks={game.task2.tasks} game={game} setGame={setGame} setModal={setModal}
                    taskNumber="2" isModal />
            ) : <ArInscriptionReview point={game.ar_point} />}
            {game.sight_hint2 && (
                <View style={gameStyle.gameHintSection}>
                    <Text style={gameStyle.gameSectionLabel}>Использованная подсказка:</Text>
                    <Hint hint={game.sight_hint2} />
                </View>
            )}
            <View style={gameStyle.gameAnswerCard}>
                <View style={gameStyle.gameSuccessBadge}><Text style={gameStyle.gameSuccessIcon}>✓</Text></View>
                <Text style={gameStyle.gameAnswerLabel}>Ответ</Text>
                <Text selectable style={gameStyle.gameAnswerText}>{game.answer2}</Text>
            </View>
        </View>
    )
}
