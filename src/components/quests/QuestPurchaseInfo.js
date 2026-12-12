import { Text, View } from 'react-native'
import { questsStyle } from '../../styles/questsStyle'

const siteAddress = (process.env.EXPO_PUBLIC_SITE_URL?.trim() || 'https://gagara.app')
    .replace(/^https?:\/\//i, '').replace(/\/+$/, '')

export const QuestPurchaseInfo = () => (
    <View style={questsStyle.purchaseInfo}>
        <Text style={questsStyle.purchaseTitle}>Квест доступен после покупки</Text>
        <View style={questsStyle.purchaseAddress}>
            <Text style={questsStyle.purchaseHelp}>Сайт для покупки</Text>
            <Text selectable style={questsStyle.purchaseSite}>{siteAddress}</Text>
        </View>
    </View>
)
