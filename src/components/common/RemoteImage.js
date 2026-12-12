import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

const Shimmer = ({ width }) => {
    const progress = useRef(new Animated.Value(0)).current
    const [reduceMotion, setReduceMotion] = useState(true)

    useEffect(() => {
        let active = true
        const update = enabled => { if (active) setReduceMotion(enabled) }
        AccessibilityInfo.isReduceMotionEnabled().then(update)
        const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update)
        return () => {
            active = false
            subscription.remove()
        }
    }, [])

    useEffect(() => {
        if (width <= 0 || reduceMotion) return
        progress.setValue(0)
        const animation = Animated.loop(Animated.timing(progress, {
            toValue: 1,
            duration: 1400,
            easing: Easing.linear,
            isInteraction: false,
            useNativeDriver: true,
        }))
        animation.start()
        return () => animation.stop()
    }, [progress, width, reduceMotion])

    if (width <= 0 || reduceMotion) return null

    const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-width, width] })
    return (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { transform: [{ translateX }] }]}>
            <LinearGradient
                colors={['#E5EBEF', '#F1F5F9', '#FFFFFF', '#F1F5F9', '#E5EBEF']}
                locations={[0, 0.28, 0.48, 0.66, 1]}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
            />
        </Animated.View>
    )
}

const ImageWithPlaceholder = ({ source, style, resizeMode, onLoadEnd, ...props }) => {
    const [loading, setLoading] = useState(Boolean(source.uri))
    const [width, setWidth] = useState(0)
    const { resizeMode: styledResizeMode, ...layout } = StyleSheet.flatten(style) ?? {}

    return (
        <View
            style={[layout, styles.frame, loading && styles.placeholder]}
            onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        >
            {loading && <Shimmer width={width} />}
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
    image: { width: '100%', height: '100%' },
})
