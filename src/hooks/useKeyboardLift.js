import { useEffect, useRef, useState } from 'react'
import { Keyboard, Platform, StatusBar } from 'react-native'

const TOP_GAP = 16
const SETTLE_MS = 100
const NONE = { bottom: 0, maxHeight: null }

// На Android окно Modal может не уменьшаться под клавиатуру (edge-to-edge), и нижний лист остаётся под ней.
// Поднимаем лист на высоту перекрытия. Если окно уменьшилось само, перекрытие равно нулю и лист не двигается.
export const useKeyboardLift = (enabled = true, minScreenY = 0) => {
    const containerRef = useRef(null)
    const keyboardTop = useRef(null)
    const timer = useRef(null)
    const [lift, setLift] = useState(NONE)
    const active = enabled && Platform.OS === 'android'

    const measure = () => {
        const container = containerRef.current
        const top = keyboardTop.current
        if (!container || top === null) return
        container.measureInWindow((x, y, width, height) => {
            if (keyboardTop.current !== top) return
            // measureInWindow can exclude the status bar while keyboard screenY includes it.
            const screenY = Math.max(y, minScreenY)
            const bottom = Math.max(0, Math.round(screenY + height - top))
            const maxHeight = bottom > 0
                ? Math.max(0, Math.min(height * 0.8, top - y - (StatusBar.currentHeight ?? 0) - TOP_GAP))
                : null
            setLift(current => current.bottom === bottom && current.maxHeight === maxHeight ? current : { bottom, maxHeight })
        })
    }

    useEffect(() => {
        if (!active) return
        const clear = () => {
            if (timer.current !== null) clearTimeout(timer.current)
            timer.current = null
        }
        const show = Keyboard.addListener('keyboardDidShow', event => {
            keyboardTop.current = event.endCoordinates.screenY
            clear()
            // Даём окну время уменьшиться самому, чтобы лист не дёргался там, где это работает.
            timer.current = setTimeout(() => { timer.current = null; measure() }, SETTLE_MS)
        })
        const hide = Keyboard.addListener('keyboardDidHide', () => {
            clear()
            keyboardTop.current = null
            setLift(NONE)
        })
        keyboardTop.current = Keyboard.metrics?.()?.screenY ?? null
        measure()
        return () => {
            clear()
            show.remove()
            hide.remove()
            keyboardTop.current = null
            setLift(NONE)
        }
    }, [active, minScreenY])

    return {
        containerRef,
        onContainerLayout: measure,
        overlap: active ? lift.bottom : 0,
        sheetStyle: lift.bottom > 0 ? { bottom: lift.bottom, maxHeight: lift.maxHeight } : null,
    }
}
