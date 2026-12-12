import { QuestionTask } from './QuestionTask'
import { ArInscriptionTask } from '../ar/ArInscriptionTask'

export const Task2 = props => (
    props.game.task2.tasks.length > 0
        ? <QuestionTask {...props} answerNumber={2} />
        : <ArInscriptionTask {...props} />
)
