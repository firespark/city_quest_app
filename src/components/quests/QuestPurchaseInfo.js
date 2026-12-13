import { useEffect, useState } from 'react'
import { AccessibilityInfo, Pressable, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import { questsStyle } from '../../styles/questsStyle'

const siteBaseUrl = (process.env.EXPO_PUBLIC_SITE_URL?.trim() || 'https://gagara.app')
    .replace(/^(?!https?:\/\/)/i, 'https://')
    .replace(/\/+$/, '')

export const QuestPurchaseInfo = ({ citySlug }) => {
    const slug = citySlug?.trim()
    const siteAddress = slug ? `${siteBaseUrl}/${encodeURIComponent(slug)}` : siteBaseUrl
    const displayAddress = siteAddress.replace(/^https?:\/\/([^/?#]+)/i, (_, domain) => domain.toUpperCase())
    const [feedback, setFeedback] = useState(null)

    useEffect(() => {
        if (!feedback) return
        const timer = setTimeout(() => setFeedback(null), 2000)
        return () => clearTimeout(timer)
    }, [feedback])

    const copyAddress = async () => {
        let copied
        try {
            copied = await Clipboard.setStringAsync(siteAddress)
        } catch {
            copied = false
        }
        setFeedback({ icon: copied ? 'checkmark' : 'alert-circle-outline' })
        AccessibilityInfo.announceForAccessibility(copied ? 'Адрес скопирован' : 'Не удалось скопировать адрес')
    }

    return (
        <View style={questsStyle.purchaseInfo}>
            <Text style={questsStyle.purchaseTitle}>Квест доступен на сайте</Text>
            <Pressable
                style={questsStyle.purchaseAddress}
                accessibilityRole="button"
                accessibilityLabel={`Скопировать адрес ${displayAddress}`}
                onPress={copyAddress}
            >
                <Text style={questsStyle.purchaseSite}>{displayAddress}</Text>
                <View style={questsStyle.purchaseCopyIcon} pointerEvents="none">
                    <Ionicons name={feedback?.icon ?? 'copy-outline'} size={16} color={questsStyle.purchaseSite.color} />
                </View>
            </Pressable>
        </View>
    )
}
