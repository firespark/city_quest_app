import { Text, TouchableOpacity, View } from 'react-native'
import { mainStyle } from '../../styles/mainStyle'
import { authStyle } from '../../styles/authStyle'

export const Agreement = ({ agree, setAgree, invalid }) => (
    <TouchableOpacity
        style={[authStyle.authContainer, mainStyle.mt10]}
        activeOpacity={0.7}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agree }}
        onPress={() => setAgree(!agree)}
        hitSlop={10}
    >
        <View style={[mainStyle.checkbox, authStyle.agreementCheckbox, agree && mainStyle.checkboxChecked, invalid && mainStyle.checkboxError]}>
            {agree && <Text allowFontScaling={false} style={mainStyle.checkboxCheck}>✓</Text>}
        </View>
        <Text style={mainStyle.checkboxText}>Соглашаюсь на обработку моих персональных данных</Text>
    </TouchableOpacity>
)
