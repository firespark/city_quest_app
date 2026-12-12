import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity } from 'react-native'
import { Agreement } from './Agreement'

import { mainStyle } from '../../styles/mainStyle'

import { Http } from '../../scripts/http'

export const EmailReset = ({ setEmail, setTemplate, setError, setLoader }) => {
    const [input, setInput] = useState(null)
    const [errorStyle, setErrorStyle] = useState(false)
    const [agree, setAgree] = useState(true)
    const [agreementError, setAgreementError] = useState(false)

    const checkEmail = async () => {
        const email = input?.trim()
        setError(null)
        setErrorStyle(!email)
        setAgreementError(!agree)
        if (!agree || !email) return

        setLoader(true)
        try {
            const output = await Http.post(`${process.env.EXPO_PUBLIC_API_URL}/auth/sendPasswordReset`, { email })
            if (output.success == 1) {
                setEmail(email)
                setTemplate('code')
            } else {
                setErrorStyle(true)
                setError(output.error || 'Ошибка восстановления')
            }
        } catch (e) {
            console.error('Error:', e)
            setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
        } finally {
            setLoader(false)
        }
    }

    return (
        <View style={mainStyle.container}>
            <Text style={[mainStyle.formTitle, mainStyle.mb10, mainStyle.textCenter]}>Восстановление доступа</Text>
            <Text style={[mainStyle.formSubtitle, mainStyle.mb25]}>Введите ваш Email для восстановления пароля:</Text>

            <TextInput
                placeholder="email@example.com"
                style={[mainStyle.input, errorStyle && mainStyle.inputError]}
                placeholderTextColor={'#BDC3C7'}
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(value) => {
                    setErrorStyle(false)
                    setError(null)
                    setInput(value)
                }}
            />

            <TouchableOpacity
                style={[mainStyle.primaryButton, mainStyle.mt15]}
                activeOpacity={0.7}
                onPress={() => checkEmail()}
            >
                <Text style={mainStyle.primaryButtonText}>Дальше</Text>
            </TouchableOpacity>

            <View style={mainStyle.agreementWrapper}>
                <Agreement agree={agree} invalid={agreementError} setAgree={value => {
                    setAgree(value)
                    setAgreementError(false)
                }} />
            </View>
        </View>
    )
}
