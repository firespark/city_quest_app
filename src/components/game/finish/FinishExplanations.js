import { View, Text } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { formatAnswerText, formatAnswerTitle } from '../../../scripts/answerText'

export const FinishExplanations = ({ explanations }) => (
    <View style={mainStyle.container}>
        <Text style={mainStyle.titleMain}>Объяснение</Text>
        {explanations.map(({ answer, explanation }, index) => (
            <Text key={index} selectable style={mainStyle.paragraph}>
                <Text style={mainStyle.textBold}>{formatAnswerTitle(answer)}</Text>{'. '}{formatAnswerText(explanation)}
            </Text>
        ))}
    </View>
)
