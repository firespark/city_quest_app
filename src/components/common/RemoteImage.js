import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View } from 'react-native'

const ImagePlaceholder = () => {
    const opacity = useRef(new Animated.Value(1)).current
    const [reduceMotion, setReduceMotion] = useState(true)

    useEffect(() => {
        let active = true
        const update = enabled => { if (active) setReduceMotion(enabled) }
        AccessibilityInfo.isReduceMotionEnabled().then(update, () => {})
        const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update)
        return () => {
            active = false
            subscription.remove()
        }
    }, [])

    useEffect(() => {
        opacity.setValue(1)
        if (reduceMotion) return

        const fadeTo = toValue => Animated.timing(opacity, {
            toValue,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            isInteraction: false,
            useNativeDriver: true,
        })
        const animation = Animated.loop(Animated.sequence([fadeTo(0.2), fadeTo(1)]))
        const start = setTimeout(() => animation.start(), 500)
        return () => {
            clearTimeout(start)
            animation.stop()
        }
    }, [opacity, reduceMotion])

    return (
        <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFillObject, styles.placeholder, { opacity }]}
        />
    )
}

const ImageWithPlaceholder = ({ source, style, resizeMode, onLoadEnd, ...props }) => {
    const [loading, setLoading] = useState(Boolean(source.uri))
    const { resizeMode: styledResizeMode, ...layout } = StyleSheet.flatten(style) ?? {}

    return (
        <View style={[layout, styles.frame, loading && styles.placeholderBackground]}>
            {loading && <ImagePlaceholder />}
            <Image
                {...props}
                source={source}
                resizeMode={resizeMode ?? styledResizeMode}
                style={styles.image}
                onLoadEnd={event => {
                    setLoading(false)
                    onLoadEnd?.(event)
                }}
            />
        </View>
    )
}

export const RemoteImage = props => <ImageWithPlaceholder key={props.source.uri} {...props} />

const styles = StyleSheet.create({
    frame: { overflow: 'hidden' },
    placeholder: { backgroundColor: '#E5EBEF' },
    placeholderBackground: { backgroundColor: '#F7F9FB' },
    image: { width: '100%', height: '100%' },
})
