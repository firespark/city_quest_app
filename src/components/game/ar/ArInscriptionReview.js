import { Text } from 'react-native'
import { arStyle } from '../../../styles/arStyle'

export const ArInscriptionReview = ({ point }) => (
    <Text style={arStyle.text}>
        {point.instruction?.trim() || 'Найди скрытую надпись у достопримечательности через камеру и введи её как ответ на второй вопрос.'}
    </Text>
)
