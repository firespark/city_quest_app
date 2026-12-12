import { View, Text, TouchableOpacity } from 'react-native'

import { mainStyle } from '../../styles/mainStyle'
import { isCriticalResponse, requestAppRestart } from '../../scripts/appRecovery'
import { Notice } from './Notice'

export const Error = ({ text, onRetry, style }) => {
    const canRestart = isCriticalResponse(undefined, text) || text === 'Не удалось загрузить данные'

    return (
        <View style={style}>
            <Notice text={text} />
            {(onRetry || canRestart) && (
                <TouchableOpacity style={[mainStyle.primaryButton, mainStyle.mt10]} activeOpacity={0.7} onPress={onRetry || requestAppRestart}>
                    <Text style={mainStyle.primaryButtonText}>{onRetry ? 'Повторить' : 'Перезагрузить приложение'}</Text>
                </TouchableOpacity>
            )}
        </View>
    )
}
