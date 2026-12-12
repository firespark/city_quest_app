import { KeyboardAvoidingView, Platform, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useKeyboardLift } from '../../hooks/useKeyboardLift'
import { mainStyle } from '../../styles/mainStyle'

export const KeyboardFormLayout = ({ children, enabled = true }) => {
    const { top } = useSafeAreaInsets()
    const { containerRef, onContainerLayout, overlap } = useKeyboardLift(enabled, top)

    if (Platform.OS === 'ios') {
        return (
            <KeyboardAvoidingView style={mainStyle.pageBackground} enabled={enabled}
                behavior="padding" keyboardVerticalOffset={top}>
                {children}
            </KeyboardAvoidingView>
        )
    }

    return (
        <View
            ref={containerRef}
            collapsable={false}
            onLayout={onContainerLayout}
            style={[mainStyle.pageBackground, { paddingBottom: overlap }]}
        >
            {children}
        </View>
    )
}
