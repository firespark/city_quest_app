import { useState } from 'react'
import { Keyboard, View, Text, TextInput, TouchableOpacity } from 'react-native'

import { mainStyle } from '../../styles/mainStyle'
import { contactsStyle } from '../../styles/contactsStyle'

import { Agreement } from '../auth/Agreement'
import { Loader } from '../common/Loader'
import { Error } from '../common/Error'
import { Notice } from '../common/Notice'
import { Http } from '../../scripts/http'

export const ContactsForm = () => {
    const [loader, setLoader] = useState(false)

    const [name, setName] = useState(null)
    const [email, setEmail] = useState(null)
    const [message, setMessage] = useState(null)

    const [agree, setAgree] = useState(true)
    const [error, setError] = useState(null)
    const [sent, setSent] = useState(null)

    const [invalid, setInvalid] = useState({})

    const sendEmail = async () => {
        setError(null)
        const fields = { name: name?.trim(), email: email?.trim(), message: message?.trim() }
        setInvalid({ name: !fields.name, email: !fields.email, message: !fields.message, agreement: !agree })
        if (!agree || !fields.name || !fields.email || !fields.message) return

        Keyboard.dismiss()
        setLoader(true)
        try {
            const output = await Http.post(`${process.env.EXPO_PUBLIC_API_URL}/contacts/send`, fields)
            if (output.success == 1) {
                setSent(output.data.message)
            } else {
                setError(output.error || 'Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
            }
        } catch (e) {
            console.error('Error:', e)
            setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
        } finally {
            setLoader(false)
        }
    }

    return (
        <View style={contactsStyle.contactsCard}>
            {error && <View style={mainStyle.mb15}><Error text={error} /></View>}

            {sent ? (
                <Notice text={sent} success />
            ) : (
                <View style={contactsStyle.contactsFormWrapper}>
                    <Text style={[mainStyle.titleMain, mainStyle.textCenter]}>Написать разработчикам</Text>

                    <TextInput
                        placeholder="Имя"
                        style={[mainStyle.modernInput, invalid.name && mainStyle.inputError]}
                        placeholderTextColor={'#BDC3C7'}
                        onChangeText={(value) => {
                            setInvalid(current => ({ ...current, name: false }))
                            setName(value)
                        }}
                    />
                    <TextInput
                        placeholder="Email или телефон для связи"
                        style={[mainStyle.modernInput, invalid.email && mainStyle.inputError]}
                        placeholderTextColor={'#BDC3C7'}
                        onChangeText={(value) => {
                            setInvalid(current => ({ ...current, email: false }))
                            setEmail(value)
                        }}
                    />
                    <TextInput
                        placeholder="Сообщение"
                        style={[mainStyle.modernTextarea, invalid.message && mainStyle.inputError]}
                        placeholderTextColor={'#BDC3C7'}
                        multiline
                        numberOfLines={4}
                        onChangeText={(value) => {
                            setInvalid(current => ({ ...current, message: false }))
                            setMessage(value)
                        }}
                    />

                    <Agreement agree={agree} invalid={invalid.agreement} setAgree={value => {
                        setAgree(value)
                        setInvalid(current => ({ ...current, agreement: false }))
                    }} />

                    <View style={[mainStyle.center, mainStyle.mt20]}>
                        <TouchableOpacity
                            style={mainStyle.primaryButton}
                            activeOpacity={0.7}
                            onPress={() => sendEmail()}
                        >
                            <Text style={mainStyle.primaryButtonText}>Отправить</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
            {loader && <Loader overlay />}
        </View>
    )
}
