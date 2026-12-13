import { View, ScrollView } from 'react-native'
import { mainStyle } from '../../styles/mainStyle'
import { headerStyle } from '../../styles/headerStyle'
import { profileStyle } from '../../styles/profileStyle'
import { Back } from '../common/Back'
import { HeaderTitle } from '../common/HeaderTitle'
import { Menu } from '../common/Menu'
import { ProfileField } from './ProfileField'
import { Notice } from '../common/Notice'
import { Logout } from '../profile/Logout'
export const SettingsTemplate = ({ user, setTemplate, success, setSuccess }) => {
    const isRegistered = !!(user.email || user.vk_id || user.yandex_id)
    const edit = field => {
        setSuccess(null)
        setTemplate(field)
    }
    return (
        <View style={mainStyle.flex}>
            <View style={[mainStyle.panelRow, headerStyle.panelHeader]}>
                <Back />
                <HeaderTitle title="Настройки" />
                <Menu />
            </View>
            <ScrollView style={mainStyle.flex} keyboardShouldPersistTaps="handled">
                <View style={mainStyle.container}>
                    {success && <Notice text={success} success style={mainStyle.mb15} />}
                    {isRegistered && (
                        <View style={profileStyle.card}>
                            {user.email != null && <ProfileField label="Email" value={user.email} />}
                            <ProfileField label="Имя" value={user.name} onEdit={() => edit('name')} />
                            {user.email != null && (
                                <ProfileField label="Пароль" value="••••••••" onEdit={() => edit('password')} />
                            )}
                        </View>
                    )}
                    {isRegistered && <Logout />}
                </View>
            </ScrollView>
        </View>
    )
}
