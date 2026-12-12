import { useContext, useState } from 'react'
import { View, TouchableOpacity, Text, ActivityIndicator } from 'react-native'

import { mainStyle } from '../../styles/mainStyle'
import { MainContext } from '../../context/mainContext'
import { Http } from '../../scripts/http'
import { BILLING_PRODUCTS } from '../../config/billing'
import { RuStoreReactPay } from '../../libs/RuStoreReactPay'
import { Notice } from '../common/Notice'

export const BuyButton = ({ questId, onSuccess }) => {
    const { token, questScreenCleanup } = useContext(MainContext)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handlePurchase = async () => {
        if (loading) return
        setError(null)
        setLoading(true)
        
        try {
            const check = await RuStoreReactPay.getPurchaseAvailability()
            if (!check.availability) {
                setError('Покупки временно недоступны')
                return
            }

            const purchaseResult = await RuStoreReactPay.purchase({
                productId: BILLING_PRODUCTS.rustore.quest,
                preferredPurchaseType: 'ONE_STEP'
            })

            const output = await Http.post(
                `${process.env.EXPO_PUBLIC_API_URL}/quests/buy`,
                {
                    quest_id: questId,
                    invoice_id: purchaseResult.invoiceId,
                    purchase_id: purchaseResult.purchaseId,
                    store: 'rustore'
                },
                token
            )

            if (output.success === 1) {
                questScreenCleanup()
                if (onSuccess) await onSuccess()
            } else {
                setError(output.error || 'Ошибка при активации квеста на сервере')
            }
        } catch (e) {
            console.error('Ошибка покупки квеста в RuStore:', e)
            
            const isUserCancel = RuStoreReactPay.isRuStorePayError(e)
                ? e.code === 'ProductPurchaseCancelled'
                : e?.message?.toLowerCase().includes('user cancel') || String(e).toLowerCase().includes('cancel')
            if (isUserCancel) return

            setError(e?.message || 'Проверь подключение к интернету и попробуй снова')
        } finally {
            setLoading(false)
        }
    }

    return (
        <View style={mainStyle.center}>
            {error && <Notice text={error} style={mainStyle.mb10} />}
            <TouchableOpacity style={mainStyle.buttonBuy} onPress={handlePurchase} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={mainStyle.buttonText}>Купить тур</Text>}
            </TouchableOpacity>
        </View>
    )
}
