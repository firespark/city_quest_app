import { useContext } from 'react'
import { View, TouchableOpacity, Text } from 'react-native'
import { AUTH_SCREEN } from '../../context/types'
import { mainStyle } from '../../styles/mainStyle'
import { MainContext } from '../../context/mainContext'

export const RegisterButton = () => {

    const { changeScreen } = useContext(MainContext)

    return (
        <View style={mainStyle.center}>
            <Text style={[mainStyle.textCenter, mainStyle.mb20]}>
                Уже купил квест? Войди в свой аккаунт.
            </Text>
            <TouchableOpacity
                style={mainStyle.button}
                onPress={() => changeScreen(AUTH_SCREEN)}
            >
                <Text style={mainStyle.buttonText}>Войти</Text>
            </TouchableOpacity>
        </View>
    )
}
