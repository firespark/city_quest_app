
import { QuestionTask } from './QuestionTask'

export const Task1 = ({ game, setGame, setModal }) => {

    return (
        <QuestionTask game={game} setGame={setGame} setModal={setModal}
            answerNumber={1} title="Угадай достопримечательность" />
    )
}
