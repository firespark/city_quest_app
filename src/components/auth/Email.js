import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity } from 'react-native'
import { Agreement } from './Agreement'

import { mainStyle } from '../../styles/mainStyle'

import { Http } from '../../scripts/http'

export const Email = ({ setEmail, setTemplate, setError, setLoader }) => {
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
            const output = await Http.post(`${process.env.EXPO_PUBLIC_API_URL}/auth/checkEmail`, { email })
            if (output.success == 1) {
                setEmail(email)
                setTemplate(output.data.email_exists == 1 ? 'password' : 'createProfile')
            } else {
                setErrorStyle(true)
                setError(output.error || 'Ошибка проверки Email')
            }
        } catch (e) {
            console.error('Error:', e)
            setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
        } finally {
            setLoader(false)
        }
    }

    return (
        <View style={mainStyle.center}>
            <Text style={[mainStyle.formTitle, mainStyle.mb10]}>Добро пожаловать!</Text>
            <Text style={[mainStyle.formSubtitle, mainStyle.mb25]}>Введи Email, чтобы продолжить:</Text>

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

            <Agreement agree={agree} invalid={agreementError} setAgree={value => {
                setAgree(value)
                setAgreementError(false)
            }} />

            <TouchableOpacity 
                style={[mainStyle.primaryButton, mainStyle.mt15]} 
                activeOpacity={0.7} 
                onPress={checkEmail}
            >
                <Text style={mainStyle.primaryButtonText}>Дальше</Text>
            </TouchableOpacity>
        </View>
    )
}
