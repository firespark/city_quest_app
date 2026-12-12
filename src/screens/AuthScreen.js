import { useState, useContext } from 'react'
import { View, ScrollView, Text } from 'react-native'
import { KeyboardFormLayout } from '../components/common/KeyboardFormLayout'
import { useKeyboardScroll } from '../hooks/useKeyboardScroll'

import { mainStyle } from '../styles/mainStyle'
import { headerStyle } from '../styles/headerStyle'
import { authStyle } from '../styles/authStyle'

import { Back } from '../components/common/Back'
import { HeaderTitle } from '../components/common/HeaderTitle'
import { Menu } from '../components/common/Menu'

import { Email } from '../components/auth/Email'
import { Code } from '../components/auth/Code'
import { Password } from '../components/auth/Password'
import { CreateProfile } from '../components/auth/CreateProfile'
import { NewPassword } from '../components/auth/NewPassword'
import { AuthGoogle } from '../components/auth/AuthGoogle'
import { AuthVK } from '../components/auth/AuthVK'
import { AuthYandex } from '../components/auth/AuthYandex'

import { Footer } from '../components/common/Footer'
import { Loader } from '../components/common/Loader'
import { Error } from '../components/common/Error'

import { PROFILE_SCREEN } from '../context/types'
import { MainContext } from '../context/mainContext'

export const AuthScreen = () => {
    const keyboardScroll = useKeyboardScroll()
    const [loader, setLoader] = useState(false)
    const [error, setError] = useState(null)
    const { changeScreen, token } = useContext(MainContext)

    const [template, setTemplate] = useState(null)
    const [email, setEmail] = useState(null)
    const [code, setCode] = useState(null)

    let content = null

    switch (template) {
        case 'password':
            content = <Password email={email} setError={setError} changeScreen={changeScreen} token={token} screen={PROFILE_SCREEN} setLoader={setLoader} />
            break
        case 'createProfile':
            content = <CreateProfile email={email} setTemplate={setTemplate} setError={setError} setLoader={setLoader} />
            break
        case 'code':
            content = <Code email={email} setTemplate={setTemplate} setError={setError} setCode={setCode} setLoader={setLoader} token={token} />
            break
        case 'newPassword':
            content = <NewPassword email={email} code={code} setError={setError} changeScreen={changeScreen} setLoader={setLoader} token={token} />
            break
        default:
            content = (
                <View>
                    <Email setEmail={setEmail} setTemplate={setTemplate} setError={setError} setLoader={setLoader} />
                    <View style={authStyle.socialContainer}>
                        <View style={authStyle.socialDividerRow}>
                            <View style={authStyle.socialLine} />
                            <Text style={authStyle.socialDividerText}>или</Text>
                            <View style={authStyle.socialLine} />
                        </View>
                        <AuthGoogle token={token} screen={PROFILE_SCREEN} changeScreen={changeScreen} setError={setError} setLoader={setLoader} />
                        <AuthVK token={token} screen={PROFILE_SCREEN} changeScreen={changeScreen} setError={setError} setLoader={setLoader} />
                        <AuthYandex token={token} screen={PROFILE_SCREEN} changeScreen={changeScreen} setError={setError} setLoader={setLoader} />
                    </View>
                </View>
            )
            break
    }

    return (
        <KeyboardFormLayout>
            <View style={headerStyle.panelHeader}>
                <Back />
                <HeaderTitle title="Авторизация" />
                <Menu />
            </View>

            <ScrollView
                {...keyboardScroll}
                style={mainStyle.pageBackground}
                contentContainerStyle={authStyle.authScrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={[mainStyle.card, authStyle.authCardContent]}>
                    {error && <Error text={error} style={mainStyle.mb15} />}
                    {content}
                </View>
            </ScrollView>

            <Footer />
            {loader && <Loader overlay />}
        </KeyboardFormLayout>
    )
}
