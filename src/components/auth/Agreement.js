import { Text, TouchableOpacity, View } from 'react-native'

import { mainStyle } from '../../styles/mainStyle'
import { authStyle } from '../../styles/authStyle'

export const Agreement = ({ agree, setAgree, invalid }) => {

    return (
        <TouchableOpacity
            style={[authStyle.authContainer, mainStyle.mt10]}
            activeOpacity={0.7}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agree }}
            accessibilityHint={invalid ? 'Подтверди согласие на обработку данных' : undefined}
            onPress={() => setAgree(!agree)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
            <View style={[mainStyle.checkbox, agree && mainStyle.checkboxChecked, invalid && mainStyle.checkboxError]}>
                {agree && <Text style={mainStyle.checkboxCheck}>✓</Text>}
            </View>
            <Text style={mainStyle.checkboxText}>
                Соглашаюсь на обработку моих персональных данных
            </Text>
        </TouchableOpacity>
    )
}
