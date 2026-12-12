export const formatAnswerText = text => text.replace(/\s*\|\s*/g, ' ')

export const formatAnswerTitle = text => {
    const answer = formatAnswerText(text).trim()
    return answer.charAt(0).toUpperCase() + answer.slice(1)
}

export const getMirroredHintLines = text => {
    const words = formatAnswerText(text.join(' ')).split(/\s+/u).filter(Boolean)
    const lines = []
    for (let index = 0; index < words.length; index++) {
        const word = words[index]
        const next = words[index + 1]
        if (next && word.length + next.length < 9) {
            lines.push(`${word} ${next}`)
            index++
        } else {
            lines.push(word)
        }
    }
    return lines
}
