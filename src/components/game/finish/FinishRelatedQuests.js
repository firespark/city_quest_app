import { View, Text } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { Quests } from '../../quests/Quests'

export const FinishRelatedQuests = ({ game }) => (
    <View style={mainStyle.mt30}>
        <Text style={[mainStyle.subtitle, mainStyle.textCenter, mainStyle.mb20]}>
            {`Еще туры в г. ${game.quest_city}`}
        </Text>
        <Quests cityId={game.quest_city_id} />
    </View>
)
