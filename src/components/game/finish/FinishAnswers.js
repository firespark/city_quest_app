import { Text } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { gameStyle } from '../../../styles/gameStyle'
import { formatAnswerText } from '../../../scripts/answerText'

const KEEP_TOGETHER_MAX = 20

// Весь список — один Text. Отдельные Text в ряду с переносом (flexWrap) Android измеряет и рисует по-разному:
// часть рядов получается двойной высоты, а конец списка уходит под поля ввода.
export const FinishAnswers = ({ answers }) => {
    const items = answers
        .map(answer => formatAnswerText(String(answer)).replace(/\s+/g, ' ').trim().toUpperCase())
        .filter(Boolean)
        // Короткий ответ из нескольких слов не разрывается между строками.
        .map(answer => answer.length <= KEEP_TOGETHER_MAX ? answer.replace(/ /g, '\u00a0') : answer)

    return (
        <Text selectable style={[mainStyle.paragraph, mainStyle.textBold, mainStyle.textCenter, gameStyle.finishAnswers]}>
            {items.join(',\u2003')}
        </Text>
    )
}
