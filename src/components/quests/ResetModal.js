import { useState, useContext } from 'react'
import { View, TouchableOpacity, Text, TextInput, Modal, ScrollView, KeyboardAvoidingView, Platform } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { useKeyboardScroll } from '../../hooks/useKeyboardScroll'
import { useKeyboardLift } from '../../hooks/useKeyboardLift'

import { mainStyle } from '../../styles/mainStyle'
import { modalStyle } from '../../styles/modalStyle'

import { Loader } from '../common/Loader'
import { Error } from '../common/Error'

import { MainContext } from '../../context/mainContext'
import { Http } from '../../scripts/http'

export const ResetModal = ({ modalVisible, setModalVisible, onSuccess }) => {
    const keyboardScroll = useKeyboardScroll(modalVisible)
    const SheetContainer = Platform.OS === 'ios' ? KeyboardAvoidingView : View
    const keyboardLift = useKeyboardLift(modalVisible)
    const keyboardProps = Platform.OS === 'ios'
        ? { behavior: 'padding', enabled: modalVisible }
        : { ref: keyboardLift.containerRef, onLayout: keyboardLift.onContainerLayout, collapsable: false }

    const { questId, token } = useContext(MainContext)

    const [comment, setComment] = useState('');
    const [loader, setLoader] = useState(false)
    const [error, setError] = useState(null)
    const [invalid, setInvalid] = useState(false)

    const closeModal = () => {
        setModalVisible(false);
        setError(null);
        setInvalid(false)
        setComment('');
    }

    const resetProgress = async () => {
        if (comment.trim().toLowerCase() === 'подтверждаю') {
            const postdata = {}
            setError(null)
            setLoader(true)

            try {
                const output = await Http.post(`${process.env.EXPO_PUBLIC_API_URL}/games/reset/${questId}`, postdata, token)

                if (output.success == 1) {
                    closeModal();
                    if (onSuccess) {
                        onSuccess();
                    }
                }
                else {
                    setError(output.error || 'Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
                }
            }
            catch (e) {
                console.error('Error:', e)
                setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
            }
            finally {
                setLoader(false)
            }
        } else {
            setInvalid(true)
            setError('Введите слово «Подтверждаю» без ошибок')
        }
    }

    return (
        <Modal
            visible={modalVisible}
            animationType="fade"
            transparent={true}
            onRequestClose={closeModal}
        >
            <SafeAreaProvider style={modalStyle.countriesModalOverlay}>
                <TouchableOpacity
                    style={modalStyle.resetBackdrop}
                    activeOpacity={1}
                    onPress={closeModal}
                    accessible={false}
                />
                <SheetContainer
                    {...keyboardProps}
                    style={modalStyle.resetKeyboardContainer}
                    pointerEvents="box-none"
                >
                    <SafeAreaView
                        edges={{ bottom: 'maximum' }}
                        style={[
                            modalStyle.countriesBottomSheet,
                            modalStyle.resetSheet,
                            Platform.OS === 'android' && modalStyle.resetAndroidSheet,
                            Platform.OS === 'android' && keyboardLift.sheetStyle,
                        ]}
                        onStartShouldSetResponder={() => true}
                    >
                        <View style={modalStyle.countriesDragIndicator} />

                        <ScrollView
                            {...keyboardScroll}
                            style={modalStyle.resetScroll}
                            keyboardShouldPersistTaps="handled"
                            keyboardDismissMode="interactive"
                            showsVerticalScrollIndicator={false}
                        >
                            {loader ? (
                                <View style={modalStyle.resetLoader}>
                                    <Loader />
                                </View>
                            ) : (
                                <>
                                    <Text style={modalStyle.countriesSheetTitle}>Сброс прогресса</Text>

                                    <View style={mainStyle.mb25}>
                                        <Text style={[mainStyle.errorText, mainStyle.mb15]}>
                                            Это действие нельзя отменить. Если вы действительно хотите сбросить прогресс и начать квест-тур заново, введите слово <Text style={mainStyle.textBold}>Подтверждаю</Text> в поле ниже.
                                        </Text>

                                        <TextInput
                                            placeholder="Подтверждаю"
                                            style={[mainStyle.modernInput, invalid && mainStyle.inputError]}
                                            placeholderTextColor={mainStyle.textDisabled.color}
                                            onChangeText={(value) => {
                                                setComment(value);
                                                setError(null);
                                                setInvalid(false)
                                            }}
                                            value={comment}
                                            autoCapitalize="none"
                                        />
                                        {error && <View style={mainStyle.mt10}><Error text={error} /></View>}
                                    </View>

                                    <View style={mainStyle.center}>
                                        <TouchableOpacity
                                            style={[mainStyle.dangerButton, mainStyle.mb15]}
                                            activeOpacity={0.7}
                                            onPress={resetProgress}
                                        >
                                            <Text style={mainStyle.dangerButtonText}>Сбросить прогресс</Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}
                        </ScrollView>
                        {!loader && (
                            <TouchableOpacity
                                onPress={closeModal}
                                style={modalStyle.countriesCancelButton}
                            >
                                <Text style={modalStyle.countriesCancelText}>Отмена</Text>
                            </TouchableOpacity>
                        )}
                    </SafeAreaView>
                </SheetContainer>
            </SafeAreaProvider>
        </Modal>
    )
}
