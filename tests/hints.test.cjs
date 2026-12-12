const assert = require('node:assert/strict')
const { test } = require('node:test')
const path = require('node:path')
const { transformFileSync } = require('@babel/core')

const jsx = (type, props) => ({ type, props })
const runtime = { jsx, jsxs: jsx, Fragment: 'Fragment' }
const native = { Text: 'Text', View: 'View', Image: 'Image', StyleSheet: { create: value => value } }
const load = (file, mocks = {}) => {
    const { code } = transformFileSync(path.join(__dirname, '..', file), {
        babelrc: false, configFile: false,
        plugins: [[require.resolve('@babel/plugin-transform-react-jsx'), { runtime: 'automatic' }],
            require.resolve('@babel/plugin-transform-modules-commonjs')],
    })
    const module = { exports: {} }
    new Function('require', 'module', 'exports', code)(dependency => {
        if (dependency === 'react/jsx-runtime') return runtime
        if (dependency === 'react-native') return native
        if (Object.hasOwn(mocks, dependency)) return mocks[dependency]
        throw new Error('Unexpected dependency: ' + dependency)
    }, module, module.exports)
    return module.exports
}
const mainStyles = load('src/styles/mainStyle.js')
const gameStyles = load('src/styles/gameStyle.js')
const styles = {
    '../../../styles/mainStyle': mainStyles, '../../../styles/gameStyle': gameStyles,
    '../../../scripts/answerText': load('src/scripts/answerText.js'),
}
const find = (tree, type) => {
    if (!tree || typeof tree !== 'object') return []
    if (Array.isArray(tree)) return tree.flatMap(child => find(child, type))
    return [...(tree.type === type ? [tree] : []), ...find(tree.props?.children, type)]
}

test('a mirrored hint reveals all rows together at sizes fitted to the actual container', () => {
    const state = []
    let cursor = 0
    const { MirroredHint } = load('src/components/game/hints/MirroredHint.js', {
        ...styles,
        react: { useState: initial => {
            const index = cursor++
            if (!Object.hasOwn(state, index)) state[index] = initial
            return [state[index], value => { state[index] = value }]
        } },
    })
    const words = ['Храм', 'плотницкий', 'достопримечательность']
    const render = (text = words) => {
        cursor = 0
        return MirroredHint({ text })
    }
    const visibleRows = tree => find(tree, 'Text').filter(row => row.props.selectable)
    const initial = render()
    const probe = find(initial, 'Text')[0]
    assert.equal(probe.props.children, words.join('\n'))
    assert.equal(initial.props.children[0].props.style[0].opacity, 0)
    assert.equal(visibleRows(initial).length, 0)

    initial.props.onLayout({ nativeEvent: { layout: { width: 320 } } })
    assert.equal(visibleRows(render()).length, 0)
    probe.props.onTextLayout({ nativeEvent: { lines: [{ width: 280 }, { width: 840 }, { width: 1680 }] } })
    const rows = visibleRows(render())
    assert.deepEqual(rows.map(row => row.props.children), words)
    for (const [index, row] of rows.entries()) {
        const style = Object.assign({}, ...row.props.style.flat())
        assert.deepEqual(style.transform, [{ scaleX: -1 }])
        assert.equal(style.textAlign, 'center')
        assert.equal(style.fontSize, [144, 53, 26][index])
        assert.equal(style.color, gameStyles.gameStyle.gameText.color)
        assert.equal(row.props.adjustsFontSizeToFit, undefined)
    }

    initial.props.onLayout({ nativeEvent: { layout: { width: 480 } } })
    assert.equal(visibleRows(render())[1].props.style.at(-1).fontSize, 80)
    assert.equal(visibleRows(render(['ответ'])).length, 0)
})

test('automatic hints combine adjacent pairs shorter than nine letters and keep the third word in order', () => {
    const { getMirroredHintLines } = styles['../../../scripts/answerText']
    const cases = [
        ['дом', ['дом']],
        ['храм бога', ['храм бога']],
        ['домик бога', ['домик', 'бога']],
        ['плотницкий храм', ['плотницкий', 'храм']],
        ['дом у реки', ['дом у', 'реки']],
        ['памятник из камня', ['памятник', 'из камня']],
        ['храм бога солнца', ['храм бога', 'солнца']],
        ['  храм | бога  ', ['храм бога']],
    ]
    for (const [text, expected] of cases) {
        assert.deepEqual(getMirroredHintLines([text]), expected)
    }
})

test('the hint dialog and completed tasks render only mirrored text even for legacy payloads', () => {
    const hints = [{ text: ['башня'], is_custom: false }, { text: ['кошка'], image: '/old-hint.png', is_custom: true }]
    const game = { sight_hint1: hints[0], sight_hint2: hints[1], ar_point: { instruction: 'Ищи надпись' }, task1: { tasks: [] }, task2: { tasks: [] } }
    const { ModalHint } = load('src/components/game/hints/ModalHint.js', {
        ...styles, './MirroredHint': { MirroredHint: 'MirroredHint' },
    })
    for (const task of [1, 2]) {
        const tree = ModalHint({ game, task })
        assert.deepEqual(find(tree, 'MirroredHint')[0].props, { text: hints[task - 1].text })
        const name = 'ModalTask' + task
        const component = load('src/components/game/tasks/' + name + '.js', {
            ...styles, '../ar/ArInscriptionReview': { ArInscriptionReview: 'ArInscriptionReview' },
            './TaskTemplate': { TaskTemplate: 'TaskTemplate' }, '../hints/Hint': { Hint: 'Hint' },
            '../../../styles/arStyle': { arStyle: {} },
        })[name]
        assert.equal(find(component({ game }), 'Hint')[0].props.hint, hints[task - 1])
    }
    const { Hint } = load('src/components/game/hints/Hint.js', {
        ...styles, './MirroredHint': { MirroredHint: 'MirroredHint' },
    })
    assert.deepEqual(find(Hint({ hint: hints[1] }), 'MirroredHint')[0].props, { text: hints[1].text })
})
