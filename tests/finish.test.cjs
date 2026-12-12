const assert = require('node:assert/strict')
const { test } = require('node:test')
const path = require('node:path')
const { transformFileSync } = require('@babel/core')

const jsx = (type, props) => ({ type, props })
const runtime = { jsx, jsxs: jsx, Fragment: 'Fragment' }
const mainStyle = {
    textBold: { fontWeight: '900' }, paragraph: { fontSize: 16 }, link: { color: 'link' },
    subtitle: { fontSize: 20 }, thirdTitle: { fontSize: 18 }, bulletText: { fontSize: 16 },
    textCenter: { textAlign: 'center' }, textDisabled: { color: 'muted' },
}
const load = (file, mocks = {}) => {
    const { code } = transformFileSync(path.join(__dirname, '..', file), {
        babelrc: false, configFile: false,
        plugins: [[require.resolve('@babel/plugin-transform-react-jsx'), { runtime: 'automatic' }],
            require.resolve('@babel/plugin-transform-modules-commonjs')],
    })
    const module = { exports: {} }
    new Function('require', 'module', 'exports', code)(name => {
        if (name === 'react/jsx-runtime') return runtime
        if (name === 'react-native') return { Text: 'Text', View: 'View', TextInput: 'Input', TouchableOpacity: 'Button', StyleSheet: { create: value => value } }
        if (name.endsWith('/styles/mainStyle')) return { mainStyle }
        if (name.endsWith('/styles/gameStyle')) return load('src/styles/gameStyle.js')
        if (name.endsWith('/scripts/answerText')) return load('src/scripts/answerText.js')
        if (Object.hasOwn(mocks, name)) return mocks[name]
        throw new Error('Unexpected dependency: ' + name)
    }, module, module.exports)
    return module.exports
}
const find = (tree, type) => {
    if (!tree || typeof tree !== 'object') return []
    if (Array.isArray(tree)) return tree.flatMap(node => find(node, type))
    return [...(tree.type === type ? [tree] : []), ...find(tree.props?.children, type)]
}
const flattenStyle = style => Object.assign({}, ...[style].flat(Infinity).filter(Boolean))

test('the explanation link follows the finish text and opens explanations only when present', () => {
    const { FinishResult } = load('src/components/game/finish/FinishResult.js', {
        './FinishButton': { FinishButton: 'FinishButton' }, '../../quests/ResetButton': { ResetButton: 'ResetButton' },
        '../../common/FormattedContent': { FormattedContent: 'FormattedContent' },
    })
    const game = { finish: true, finish_answer_display: 'Тёплый|дом' }
    const explanation = { answer: 'фонарь', explanation: 'Объяснение надписи' }
    let modal = null
    for (const explanations of [[], [explanation]]) {
        const tree = FinishResult({ game, content: ['Квест пройден!'], explanations, setModal: value => { modal = value } })
        const buttons = find(tree, 'Button')
        assert.equal(buttons.length, explanations.length ? 1 : 0)
        assert.equal(find(tree, 'Text')[0].props.children, 'ТЁПЛЫЙ ДОМ')
        assert.ok(flattenStyle(tree.props.style).paddingBottom >= 24)
        assert.ok(find(tree, 'FinishButton')[0])
        assert.ok(find(tree, 'ResetButton')[0])
        if (buttons.length) {
            const children = tree.props.children
            assert.equal(children[1].type, 'FormattedContent')
            assert.deepEqual(children[1].props.text, ['Квест пройден!'])
            assert.equal(children[1].props.centered, true)
            assert.equal(children[2], buttons[0])
            assert.equal(buttons[0].props.children.props.children, 'Объяснение')
            buttons[0].props.onPress()
            assert.equal(modal, 'finishExplanations')
        }
    }
})

test('finish text uses the shared formatter for headings, bold text, line breaks and lists', () => {
    const { FormattedContent } = load('src/components/common/FormattedContent.js')
    const { FinishResult } = load('src/components/game/finish/FinishResult.js', {
        './FinishButton': { FinishButton: 'FinishButton' }, '../../quests/ResetButton': { ResetButton: 'ResetButton' },
        '../../common/FormattedContent': { FormattedContent },
    })
    const content = ['<h2>Поздравляем!</h2>', 'Первый <strong>абзац</strong>.', '<h3>Что дальше</h3>',
        'Вторая строка<br/>- Пункт списка']
    const result = FinishResult({ game: { finish_answer_display: 'Дом' }, content })
    const formatted = find(result, FormattedContent)[0]
    assert.equal(formatted.props.text, content)
    const tree = formatted.type(formatted.props)
    const text = find(tree, 'Text')
    const hasStyle = (node, style) => [node.props.style].flat().includes(style)
    assert.deepEqual(text.find(node => hasStyle(node, mainStyle.subtitle)).props.children, ['Поздравляем!'])
    assert.deepEqual(text.find(node => hasStyle(node, mainStyle.thirdTitle)).props.children, ['Что дальше'])
    assert.equal(text.find(node => node.props.style === mainStyle.textBold).props.children, 'абзац')
    assert.ok(text.some(node => hasStyle(node, mainStyle.paragraph) && node.props.children.includes('Вторая строка')))
    assert.deepEqual(text.find(node => hasStyle(node, mainStyle.bulletText)).props.children, ['Пункт списка'])
    for (const node of text.filter(node => !hasStyle(node, mainStyle.textBold))) {
        assert.equal(flattenStyle(node.props.style).textAlign, 'center')
    }
    const defaultText = find(FormattedContent({ text: content }), 'Text')
    assert.ok(defaultText.every(node => flattenStyle(node.props.style).textAlign !== 'center'))
    assert.equal(FormattedContent({ text: null }), null)
})

test('the explanation screen preserves route order with bold answers and normal explanation text', () => {
    const { FinishExplanations } = load('src/components/game/finish/FinishExplanations.js')
    const explanations = [
        { answer: 'фонарь|дом', explanation: 'Первое|объяснение' },
        { answer: 'кот дом', explanation: 'Второе объяснение\nЕщё одна строка' },
    ]
    const tree = FinishExplanations({ explanations })
    const rows = tree.props.children[1]
    assert.equal(rows.length, 2)
    rows.forEach((row, index) => {
        assert.equal(row.props.style, mainStyle.paragraph)
        const [answer, punctuation, explanation] = row.props.children
        assert.equal(answer.props.style, mainStyle.textBold)
        assert.equal(answer.props.children, ['Фонарь дом', 'Кот дом'][index])
        assert.equal(punctuation, '. ')
        assert.equal(explanation, ['Первое объяснение', 'Второе объяснение\nЕщё одна строка'][index])
    })
})

test('finish answers are one centered paragraph, so Android measures and draws the same height', () => {
    const { FinishAnswers } = load('src/components/game/finish/FinishAnswers.js')
    const answers = ['кот|дом', 'фонарь', 'тёплый | храм']
    const tree = FinishAnswers({ answers })
    const items = find(tree, 'Text')
    // Отдельные Text в ряду с flexWrap на Android дают пустые ряды и наезд на поля ввода.
    assert.equal(tree.type, 'Text')
    assert.equal(items.length, 1)
    assert.equal(items[0].props.children, 'КОТ\u00a0ДОМ,\u2003ФОНАРЬ,\u2003ТЁПЛЫЙ\u00a0ХРАМ')
    const style = flattenStyle(items[0].props.style)
    assert.equal(style.textAlign, 'center')
    assert.equal(style.lineHeight, 32)
    assert.equal(style.marginBottom, 0)
    assert.equal(style.flexWrap, undefined)
    assert.equal(items[0].props.style[1], mainStyle.textBold)
    assert.deepEqual(answers, ['кот|дом', 'фонарь', 'тёплый | храм'])
    const messy = FinishAnswers({ answers: ['  плот\n', '', ' \n ', 'жёлтая\u00a0 кофта', 'очень длинный ответ из многих слов'] })
    assert.equal(messy.props.children, 'ПЛОТ,\u2003ЖЁЛТАЯ\u00a0КОФТА,\u2003ОЧЕНЬ ДЛИННЫЙ ОТВЕТ ИЗ МНОГИХ СЛОВ')
    const { formatAnswerText } = load('src/scripts/answerText.js')
    assert.equal(formatAnswerText('Первый абзац\nВторой абзац'), 'Первый абзац\nВторой абзац')
})

test('answer forms leave room above the fields and below the button for both sight and finish answers', () => {
    const { AnswerForm } = load('src/components/game/AnswerForm.js', {
        react: { useRef: () => ({ current: [] }), useState: initial => [initial, () => {}] },
        '../../scripts/answerInput': load('src/scripts/answerInput.js'),
        '../common/Loader': { Loader: 'Loader' },
    })
    for (const inputCount of [1, 2, 3]) {
        const tree = AnswerForm({ inputCount, answers: {}, onChangeAnswers: () => {}, submitAnswers: () => {} })
        const style = flattenStyle(tree.props.style)
        assert.ok(style.paddingTop >= 24)
        assert.ok(style.paddingBottom >= 16)
        assert.equal(find(tree, 'Input').length, inputCount)
        assert.equal(find(tree, 'Button').length, 1)
    }
})

test('explanation answer titles start with a capital and preserve the remaining text', () => {
    const { formatAnswerTitle } = load('src/scripts/answerText.js')
    assert.equal(formatAnswerTitle('  швейцарские|часы  '), 'Швейцарские часы')
    assert.equal(formatAnswerTitle('США'), 'США')
    assert.equal(formatAnswerTitle('Мойка|12'), 'Мойка 12')
})

test('the explanation modal uses its own component and the existing close navigation', () => {
    const mocks = {
        react: { useContext: () => ({ options: { showMap: true, showAddress: true } }) },
        '../../../context/QuestLocationContext': { QuestLocationContext: {} },
        'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 24 }) },
        '../../../hooks/useKeyboardScroll': { useKeyboardScroll: () => ({}) },
        '../../../styles/gameStyle': { gameStyle: {} },
        '../finish/FinishExplanations': { FinishExplanations: 'FinishExplanations' },
    }
    const dialogGroups = {
        modal: ['ModalClose', 'ModalAnswer1', 'ModalAnswer2', 'ModalSkipAlert', 'ModalBackAlert', 'ModalProgress'],
        tasks: ['ModalTask1', 'ModalTask2', 'ModalFullTask'],
        hints: ['ModalHint', 'ModalHintAlert'],
    }
    for (const [folder, names] of Object.entries(dialogGroups)) {
        for (const name of names) mocks[`../${folder}/${name}`] = { [name]: name }
    }
    const { ModalTemplate } = load('src/components/game/template/ModalTemplate.js', mocks)
    let modal = 'finishExplanations'
    const explanations = [{ answer: 'кот', explanation: 'Объяснение' }]
    const tree = ModalTemplate({ game: { finish_explanations: explanations }, modal, onClose: () => { modal = null } })
    assert.equal(find(tree, 'FinishExplanations')[0].props.explanations, explanations)
    find(tree, 'ModalClose')[0].props.setModal()
    assert.equal(modal, null)
})
