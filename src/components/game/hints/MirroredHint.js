import { useState } from 'react'
import { Text, View } from 'react-native'
import { mainStyle } from '../../../styles/mainStyle'
import { gameStyle } from '../../../styles/gameStyle'
import { getMirroredHintLines } from '../../../scripts/answerText'

export const MirroredHint = ({ text = [] }) => {
    const lines = getMirroredHintLines(text)
    const hintText = lines.join('\n')
    const [width, setWidth] = useState(0)
    const [measurement, setMeasurement] = useState(null)

    if (!hintText) return null

    const maxFontSize = gameStyle.mirroredHintText.fontSize
    const textStyle = [gameStyle.gameAnswerText, gameStyle.mirroredHintText]
    const lineWidths = measurement?.text === hintText ? measurement.widths : null
    const measureLines = ({ nativeEvent }) => {
        const widths = nativeEvent.lines.map(line => line.width)
        if (widths.length === lines.length && widths.every(value => value > 0)) {
            setMeasurement({ text: hintText, widths })
        }
    }

    return (
        <View style={mainStyle.mt20} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
            {!lineWidths && (
                <View
                    key={hintText}
                    style={[
                        gameStyle.mirroredHintMeasurement,
                        // Give the sample enough room to measure each line without wrapping.
                        { width: maxFontSize * 2 * Math.max(...lines.map(line => line.length)) },
                    ]}
                    pointerEvents="none"
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                >
                    <Text allowFontScaling={false} style={textStyle} onTextLayout={measureLines}>
                        {hintText}
                    </Text>
                </View>
            )}
            {width > 0 && lineWidths && lines.map((line, index) => {
                // Leave room for native rounding when the font size changes.
                const fittedSize = Math.floor(maxFontSize * (width - 8) / lineWidths[index])
                const fontSize = Math.max(1, Math.min(maxFontSize, fittedSize))
                return (
                    <Text
                        key={index}
                        selectable
                        allowFontScaling={false}
                        style={[textStyle, gameStyle.mirroredHintWord, { fontSize }]}
                    >
                        {line}
                    </Text>
                )
            })}
        </View>
    )
}
