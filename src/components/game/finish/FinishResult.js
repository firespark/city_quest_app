import { View, Text, TouchableOpacity } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { gameStyle } from '../../../styles/gameStyle'
import { FormattedContent } from '../../common/FormattedContent'
import { FinishButton } from './FinishButton'
import { ResetButton } from '../../quests/ResetButton'
import { formatAnswerText } from '../../../scripts/answerText'

export const FinishResult = ({ game, content, explanations = [], setModal, setResetModalVisible }) => (
    <View style={[mainStyle.card, mainStyle.container, gameStyle.finishCard]}>
        <Text style={[mainStyle.subtitle, mainStyle.textCenter]}>{formatAnswerText(game.finish_answer_display).toUpperCase()}</Text>
        <FormattedContent text={content} centered />
        {explanations.length > 0 && (
            <TouchableOpacity
                style={mainStyle.mt20}
                accessibilityRole="button"
                activeOpacity={0.7}
                onPress={() => setModal('finishExplanations')}
            >
                <Text style={mainStyle.link}>Объяснение</Text>
            </TouchableOpacity>
        )}
        <FinishButton game={game} />
        <ResetButton setModalVisible={setResetModalVisible} />
    </View>
)
