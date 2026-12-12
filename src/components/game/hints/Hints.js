import { useState, useContext } from 'react'
import { View, Text, TouchableOpacity, Image, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { gameStyle } from '../../../styles/gameStyle'
import { MainContext } from '../../../context/mainContext'
import { Http } from '../../../scripts/http'
import { BILLING_PRODUCTS } from '../../../config/billing'
import { RuStoreReactPay } from '../../../libs/RuStoreReactPay'

export const Hints = ({ canBuy = true, hints, showHint, setModal, setGame, onPurchaseError }) => {
    const { token, questId } = useContext(MainContext)
    const [loading, setLoading] = useState(false)

    const productId = BILLING_PRODUCTS.rustore.hints

    const buyHints = async () => {
        if (loading || !canBuy) return;
        onPurchaseError(null);
        setLoading(true);
        try {
            const check = await RuStoreReactPay.getPurchaseAvailability();
            if (!check.availability) {
                onPurchaseError('Покупки временно недоступны');
                return;
            }

            const purchaseResult = await RuStoreReactPay.purchase({
                productId: productId,
                preferredPurchaseType: 'ONE_STEP'
            });
            const output = await Http.post(
                `${process.env.EXPO_PUBLIC_API_URL}/games/buy-extras/${questId}`,
                {
                    type: 'hints',
                    invoice_id: purchaseResult.invoiceId,
                    purchase_id: purchaseResult.purchaseId,
                    store: 'rustore'
                },
                token
            )
                 
            if (output.success === 1) {
                setGame(output.data);
            } else {
                onPurchaseError(output.error || 'Ошибка при выдаче товара на сервере');
            }
        } catch (e) {
            console.error('Ошибка покупки RuStore:', e);
            if (RuStoreReactPay.isRuStorePayError(e) && e.code === 'ProductPurchaseCancelled') return;
            onPurchaseError(e?.message || 'Не удалось завершить покупку. Попробуй ещё раз.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <View>
            {showHint ? (
                <TouchableOpacity
                    style={[gameStyle.pill, gameStyle.pillActiveOrange]}
                    activeOpacity={0.7}
                    onPress={() => setModal('hint')}
                >
                    <Image source={require('../../../../assets/img/hint.png')} style={gameStyle.hintIcon} />
                    <Text style={gameStyle.hintTextActive}>{hints}</Text>
                </TouchableOpacity>
            ) : (
                <TouchableOpacity 
                    style={[gameStyle.pill, gameStyle.pillDisabled]}
                    activeOpacity={0.7}
                    onPress={() => {
                        if (hints === 0 && canBuy) buyHints()
                    }}
                    disabled={loading || (hints === 0 && !canBuy)}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" style={{ paddingHorizontal: 10 }} />
                    ) : (
                        <>
                            <Image source={require('../../../../assets/img/hint-disabled.png')} style={gameStyle.hintIcon} />
                            <Text style={gameStyle.hintTextDisabled}>{hints}</Text>
                            {hints === 0 && canBuy && (
                                <View style={gameStyle.pillPremiumSign}>
                                    <Ionicons name="diamond-outline" size={10} color="#FFFFFF" />
                                </View>
                            )}
                        </>
                    )}
                </TouchableOpacity>
            )}
        </View>
    )
}
