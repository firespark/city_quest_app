import { useState, useContext } from 'react'
import { View, Text, TouchableOpacity, TextInput } from 'react-native'

import { mainStyle } from '../../styles/mainStyle'
import { profileStyle } from '../../styles/profileStyle'

import { Loader } from '../common/Loader'
import { Error } from '../common/Error'

import { MainContext } from '../../context/mainContext'
import { Http } from '../../scripts/http'

const NAME_MAX_LENGTH = 60

export const ProfileNameEdit = ({ user, setUser, setTemplate, setSuccess }) => {
    const { token } = useContext(MainContext)
    const [input, setInput] = useState(user.name ?? '')
    const [loader, setLoader] = useState(false)
    const [error, setError] = useState(null)
    const [invalid, setInvalid] = useState(false)

    const saveName = async () => {
        const name = input.trim()
        setError(null)
        setInvalid(false)
        if (!name || name.length > NAME_MAX_LENGTH) {
            setInvalid(true)
            setError(name ? `Имя должно быть не длиннее ${NAME_MAX_LENGTH} символов` : 'Введи имя')
            return
        }

        setLoader(true)

        try {
            const output = await Http.post(`${process.env.EXPO_PUBLIC_API_URL}/users/saveName`, { name }, token)

            if (output.success == 1) {
                setUser({
                    ...user,
                    name,
                })
                setSuccess('Изменения сохранены')
                setTemplate(null)
            }
            else {
                setInvalid(output.status == 422)
                if (output.error) {
                    setError(output.error)
                }
                else {
                    setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
                }
            }
        }
        catch (e) {
            console.error('Error:', e)
            setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
        }
        finally {
            setLoader(false)
        }
    }

    return (
        <View style={profileStyle.editContainer}>
            <Text style={[profileStyle.label, mainStyle.mb10]}>Ваше имя</Text>

            <TextInput
                placeholder="Введите имя"
                style={[profileStyle.inputModern, invalid && profileStyle.inputError]}
                placeholderTextColor={'#BDC3C7'}
                value={input}
                maxLength={NAME_MAX_LENGTH}
                onChangeText={value => {
                    setInput(value)
                    setInvalid(false)
                    setError(null)
                }}
            />

            {error && <View style={[mainStyle.mt10, mainStyle.mb10]}><Error text={error} /></View>}

            <TouchableOpacity
                style={[mainStyle.button, mainStyle.mt10]}
                activeOpacity={0.7}
                onPress={() => saveName()}
            >
                <Text style={mainStyle.buttonText}>Сохранить</Text>
            </TouchableOpacity>
            {loader && <Loader overlay />}
        </View>
    )
}
