const assert = require('node:assert/strict')
const { test } = require('node:test')
const path = require('node:path')
const { transformFileSync } = require('@babel/core')

const jsx = (type, props) => ({ type, props })
const runtime = { jsx, jsxs: jsx, Fragment: 'Fragment' }
const load = (file, mocks = {}) => {
    const { code } = transformFileSync(path.join(__dirname, '..', file), {
        babelrc: false, configFile: false,
        plugins: [[require.resolve('@babel/plugin-transform-react-jsx'), { runtime: 'automatic' }],
            require.resolve('@babel/plugin-transform-modules-commonjs')],
    })
    const module = { exports: {} }
    new Function('require', 'module', 'exports', code)(name => {
        if (name === 'react/jsx-runtime') return runtime
        if (name === 'react-native') return { View: 'View', Text: 'Text' }
        if (name.endsWith('/styles/mainStyle')) return { mainStyle: {} }
        if (name.endsWith('/styles/gameStyle')) return { gameStyle: {} }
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

test('question two selects its component from the actual question content without a feature flag', () => {
    const { Task2 } = load('src/components/game/tasks/Task2.js', {
        './QuestionTask': { QuestionTask: 'QuestionTask' }, '../ar/ArInscriptionTask': { ArInscriptionTask: 'ArInscriptionTask' },
    })
    for (const tasks of [[], [{ text: ['Вопрос'], image: null }], [{ text: [''], image: '/question.png' }]]) {
        const game = { task2: { tasks }, ar_point: tasks.length ? null : { latitude: 41.7, longitude: 44.8 } }
        const setGame = () => {}, setModal = () => {}
        const tree = Task2({ game, setGame, setModal })
        assert.equal(tree.type, tasks.length ? 'QuestionTask' : 'ArInscriptionTask')
        assert.equal(tree.props.game, game)
        assert.equal(tree.props.setGame, setGame)
        assert.equal(tree.props.setModal, setModal)
        if (tasks.length) assert.equal(tree.props.answerNumber, 2)
    }
})

test('normal questions reuse the question renderer and the existing answer form for either question', () => {
    const { QuestionTask } = load('src/components/game/tasks/QuestionTask.js', {
        './TaskTemplate': { TaskTemplate: 'TaskTemplate' }, './TaskAnswerForm': { TaskAnswerForm: 'TaskAnswerForm' },
    })
    const game = { task1: { tasks: [{ text: ['Первый'] }] }, task2: { tasks: [{ text: ['Второй'] }] }, ar_point: null }
    const setGame = () => {}, setModal = () => {}
    for (const answerNumber of [1, 2]) {
        const tree = QuestionTask({ game, answerNumber, setGame, setModal })
        const question = find(tree, 'TaskTemplate')[0]
        assert.equal(question.props.tasks, game['task' + answerNumber].tasks)
        assert.equal(question.props.taskNumber, String(answerNumber))
        assert.equal(question.props.setModal, setModal)
        const form = find(tree, 'TaskAnswerForm')[0]
        assert.equal(form.props.answerNumber, answerNumber)
        assert.equal(form.props.game, game)
        assert.equal(form.props.setGame, setGame)
    }
    const { Task1 } = load('src/components/game/tasks/Task1.js', { './QuestionTask': { QuestionTask: 'QuestionTask' } })
    assert.equal(Task1({ game }).props.title, 'Угадай достопримечательность')
    assert.equal(Task1({ game }).props.answerNumber, 1)
})

test('completed second questions show the right content and keep hints and answers in both modes', () => {
    const { ModalTask2 } = load('src/components/game/tasks/ModalTask2.js', {
        './TaskTemplate': { TaskTemplate: 'TaskTemplate' }, '../ar/ArInscriptionReview': { ArInscriptionReview: 'ArInscriptionReview' },
        '../hints/Hint': { Hint: 'Hint' },
    })
    for (const tasks of [[], [{ text: ['Вопрос'], image: null }]]) {
        const point = { instruction: 'Ищи надпись' }
        const hint = { text: ['Подсказка'] }
        const game = { task2: { tasks }, ar_point: tasks.length ? null : point, sight_hint2: hint, answer2: 'Ответ' }
        const setGame = () => {}, setModal = () => {}
        const tree = ModalTask2({ game, setGame, setModal })
        assert.equal(find(tree, 'TaskTemplate').length, tasks.length ? 1 : 0)
        assert.equal(find(tree, 'ArInscriptionReview').length, tasks.length ? 0 : 1)
        if (tasks.length) {
            const question = find(tree, 'TaskTemplate')[0]
            assert.equal(question.props.tasks, tasks)
            assert.equal(question.props.isModal, true)
            assert.equal(question.props.setGame, setGame)
            assert.equal(question.props.setModal, setModal)
        } else assert.equal(find(tree, 'ArInscriptionReview')[0].props.point, point)
        assert.equal(find(tree, 'Hint')[0].props.hint, hint)
        assert.ok(find(tree, 'Text').some(node => node.props.children === 'Ответ'))
    }
})
