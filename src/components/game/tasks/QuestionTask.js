import { View, Text } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { TaskTemplate } from './TaskTemplate'
import { TaskAnswerForm } from './TaskAnswerForm'

export const QuestionTask = ({ game, setGame, setModal, answerNumber, title = 'Ответь на вопрос' }) => (
    <View style={mainStyle.container}>
        <Text style={mainStyle.titleMain}>{title}</Text>
        <TaskTemplate
            tasks={game[`task${answerNumber}`].tasks}
            game={game}
            setGame={setGame}
            setModal={setModal}
            taskNumber={String(answerNumber)}
        />
        <TaskAnswerForm game={game} setGame={setGame} setModal={setModal} answerNumber={answerNumber} />
    </View>
)
