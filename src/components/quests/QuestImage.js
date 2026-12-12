import { View } from 'react-native'
import { RemoteImage } from '../common/RemoteImage'

import { questsStyle } from '../../styles/questsStyle'

import { StatusBadge, AccessBadge } from './QuestBadges'

export const QuestImage = ({ data }) => {
    return (
        <View style={questsStyle.questImageWrapper}>
            <RemoteImage
                source={{ uri: data.image }}
                style={questsStyle.questHeroImage}
            />
            <View style={questsStyle.questBadgesTopLeft}>
                <AccessBadge paid={data.paid} available={data.available} />
            </View>
            <View style={questsStyle.questBadgesTopRight}>
                <StatusBadge status={data.status} />
            </View>
        </View>
    )
}
