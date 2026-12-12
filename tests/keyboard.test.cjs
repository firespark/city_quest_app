const assert = require('node:assert/strict')
const { test } = require('node:test')
const path = require('node:path')
const { transformFileSync } = require('@babel/core')

const modalStyleModule = { exports: {} }
const { code: modalStyleCode } = transformFileSync(path.join(__dirname, '../src/styles/modalStyle.js'), {
    babelrc: false, configFile: false, plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
})
new Function('require', 'module', 'exports', modalStyleCode)(() => ({
    StyleSheet: {
        create: styles => styles,
        absoluteFillObject: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    },
}), modalStyleModule, modalStyleModule.exports)
const { modalStyle } = modalStyleModule.exports

const keyboardHarness = (enabled = true) => {
    let activeInput = null, metrics = null, cleanup, handlers
    const refs = [], frames = new Map(), scrolled = []
    let cursor = 0, frameId = 0
    const module = { exports: {} }
    const { code } = transformFileSync(path.join(__dirname, '../src/hooks/useKeyboardScroll.js'), {
        babelrc: false, configFile: false, plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
    })
    const mocks = {
        react: {
            useRef: value => {
                const index = cursor++
                if (!refs[index]) refs[index] = { current: value }
                return refs[index]
            },
            useEffect: effect => { cleanup = effect() },
        },
        'react-native': { Keyboard: { metrics: () => metrics }, TextInput: { State: { currentlyFocusedInput: () => activeInput } } },
    }
    new Function('require', 'module', 'exports', 'requestAnimationFrame', 'cancelAnimationFrame', code)(
        name => { assert.ok(Object.hasOwn(mocks, name)); return mocks[name] }, module, module.exports,
        callback => { frames.set(++frameId, callback); return frameId }, id => frames.delete(id),
    )
    const { useKeyboardScroll } = module.exports
    const viewport = { y: 80, height: 720 }
    const scroll = {
        measureInWindow: callback => callback(0, viewport.y, 360, viewport.height),
        scrollTo: options => scrolled.push(options),
    }
    const render = () => { cursor = 0; handlers = useKeyboardScroll(enabled); handlers.ref.current = scroll }
    render()
    return {
        scrolled, viewport,
        get handlers() { return handlers },
        get pendingFrames() { return frames.size },
        input: (y, height = 56) => ({ measureInWindow: callback => callback(0, y, 320, height) }),
        focus: input => { activeInput = input; handlers.onFocus() },
        changeFocus: input => { activeInput = input },
        show: screenY => { metrics = { screenY }; handlers.onKeyboardDidShow({ endCoordinates: metrics }) },
        hide: () => { metrics = null; handlers.onKeyboardDidHide() },
        offset: y => handlers.onScroll({ nativeEvent: { contentOffset: { y } } }),
        layout: () => handlers.onLayout(),
        content: () => handlers.onContentSizeChange(),
        frame: () => {
            const callbacks = [...frames.values()]
            frames.clear()
            callbacks.forEach(callback => callback())
        },
        stop: () => cleanup(),
    }
}

test('keyboard opening reveals a covered answer field without resetting the existing scroll position', () => {
    const h = keyboardHarness()
    h.offset(240)
    h.focus(h.input(680))
    h.frame()
    assert.deepEqual(h.scrolled, [])
    h.show(500)
    h.frame()
    assert.deepEqual(h.scrolled, [{ y: 492, animated: true }])
})

test('a visible answer field does not cause any jump when the keyboard appears', () => {
    const h = keyboardHarness()
    h.offset(240)
    h.focus(h.input(300))
    h.show(500)
    h.frame()
    assert.deepEqual(h.scrolled, [])
})

test('switching to another answer while the keyboard is already open reveals the new field', () => {
    const h = keyboardHarness()
    h.offset(240)
    h.show(500)
    h.focus(h.input(300))
    h.frame()
    h.focus(h.input(480))
    h.frame()
    assert.deepEqual(h.scrolled, [{ y: 292, animated: true }])
})

test('the visible scroll viewport is respected when it ends above the keyboard', () => {
    const h = keyboardHarness()
    h.viewport.height = 350
    h.offset(100)
    h.focus(h.input(440))
    h.show(500)
    h.frame()
    assert.deepEqual(h.scrolled, [{ y: 182, animated: true }])
})

test('a field above the visible area scrolls up only as far as needed and never below zero', () => {
    for (const [offset, expected] of [[240, 194], [10, 0]]) {
        const h = keyboardHarness()
        h.offset(offset)
        h.focus(h.input(50))
        h.show(500)
        h.frame()
        assert.deepEqual(h.scrolled, [{ y: expected, animated: true }])
    }
})

test('hiding the keyboard or disabling the background game prevents automatic scrolling', () => {
    const hidden = keyboardHarness()
    hidden.focus(hidden.input(680))
    hidden.show(500)
    hidden.hide()
    hidden.frame()
    assert.deepEqual(hidden.scrolled, [])
    const background = keyboardHarness(false)
    background.focus(background.input(680))
    background.show(500)
    background.layout()
    background.frame()
    assert.deepEqual(background.scrolled, [])
})

test('delayed measurements from a previously focused field cannot move the screen', () => {
    const h = keyboardHarness()
    let measure
    h.focus({ measureInWindow: callback => { measure = callback } })
    h.show(500)
    h.frame()
    h.changeFocus(h.input(300))
    measure(0, 680, 320, 56)
    assert.deepEqual(h.scrolled, [])
})

test('layout changes recheck the focused field and unmount cancels pending work', () => {
    const h = keyboardHarness()
    h.focus(h.input(400))
    h.show(600)
    h.frame()
    assert.deepEqual(h.scrolled, [])
    h.viewport.height = 300
    h.layout()
    h.frame()
    assert.deepEqual(h.scrolled, [{ y: 92, animated: true }])
    h.layout()
    assert.equal(h.pendingFrames, 1)
    h.stop()
    assert.equal(h.pendingFrames, 0)
})

test('content changes reveal an input pushed down by messages while the keyboard stays open', () => {
    const h = keyboardHarness()
    let inputY = 300
    h.offset(100)
    h.focus({ measureInWindow: callback => callback(0, inputY, 320, 56) })
    h.show(500)
    h.frame()
    assert.deepEqual(h.scrolled, [])
    inputY = 520
    h.content()
    h.frame()
    assert.deepEqual(h.scrolled, [{ y: 192, animated: true }])
    h.stop()
})

const renderComponent = (file, name, props = {}, context = {}, http = {}, platform = 'ios') => {
    const { code } = transformFileSync(path.join(__dirname, '..', file), {
        babelrc: false, configFile: false,
        plugins: [[require.resolve('@babel/plugin-transform-react-jsx'), { runtime: 'automatic' }],
            require.resolve('@babel/plugin-transform-modules-commonjs')],
    })
    const module = { exports: {} }
    const states = []
    const keyboardCalls = []
    const keyboardHandlers = { onFocus() {}, onKeyboardDidShow() {}, onContentSizeChange() {} }
    const liftCalls = []
    const keyboardLift = { containerRef: { current: null }, onContainerLayout() {}, sheetStyle: null, overlap: 0 }
    let cursor = 0
    const styles = { flex: 'flex', inputError: 'input-error', textDisabled: { color: 'muted' }, resetScroll: { flexShrink: 1 } }
    const mocks = {
        react: {
            useContext: () => context,
            useEffect() {},
            useState: initial => {
                const index = cursor++
                if (!Object.hasOwn(states, index)) states[index] = initial
                return [states[index], value => { states[index] = value }]
            },
        },
        'react/jsx-runtime': {
            jsx: (type, props) => ({ type, props }),
            jsxs: (type, props) => ({ type, props }),
            Fragment: 'Fragment',
        },
        'react-native': new Proxy({ Keyboard: { dismiss() {} } }, {
            get: (target, key) => key === 'Platform' ? { OS: platform } : target[key] ?? key,
        }),
        'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 24 }), SafeAreaView: 'SafeAreaView', SafeAreaProvider: 'SafeAreaProvider' },
    }
    new Function('require', 'module', 'exports', code)(dependency => {
        if (Object.hasOwn(mocks, dependency)) return mocks[dependency]
        if (dependency.endsWith('/useKeyboardScroll')) {
            return { useKeyboardScroll: enabled => { keyboardCalls.push(enabled); return keyboardHandlers } }
        }
        if (dependency.endsWith('/useKeyboardLift')) {
            return { useKeyboardLift: enabled => { liftCalls.push(enabled); return keyboardLift } }
        }
        if (dependency.endsWith('/http')) return { Http: http }
        if (dependency.endsWith('/styles/modalStyle')) return { modalStyle }
        if (dependency.includes('/styles/')) return { [path.basename(dependency)]: styles }
        return new Proxy({}, { get: (_, key) => key })
    }, module, module.exports)
    return {
        keyboardCalls, keyboardHandlers, liftCalls, keyboardLift,
        render: nextProps => {
            cursor = 0
            return module.exports[name]({ ...props, ...nextProps })
        },
    }
}

const findElement = (tree, predicate) => {
    if (!tree || typeof tree !== 'object') return null
    if (Array.isArray(tree)) {
        for (const child of tree) {
            const found = findElement(child, predicate)
            if (found) return found
        }
        return null
    }
    return predicate(tree) ? tree : findElement(tree.props?.children, predicate)
}

test('reset backdrop covers the modal outside the moving keyboard container', () => {
    let closed = false
    const h = renderComponent('src/components/quests/ResetModal.js', 'ResetModal', {
        modalVisible: true,
        setModalVisible: visible => { closed = !visible },
    })
    const overlay = h.render().props.children
    assert.equal(overlay.type, 'SafeAreaProvider')
    assert.equal(overlay.props.style.flex, 1)
    assert.equal(overlay.props.style.backgroundColor, modalStyle.countriesModalOverlay.backgroundColor)
    assert.ok(overlay.props.style.backgroundColor)
    const avoiding = findElement(overlay, node => node.type === 'KeyboardAvoidingView')
    assert.equal(avoiding.props.style.position, 'absolute')
    assert.equal(avoiding.props.style.top, 0)
    assert.equal(avoiding.props.style.bottom, 0)
    assert.equal(avoiding.props.style.justifyContent, 'flex-end')
    assert.equal(avoiding.props.pointerEvents, 'box-none')
    assert.equal(avoiding.props.keyboardVerticalOffset ?? 0, 0)
    const backdrop = overlay.props.children.find(node => node.type === 'TouchableOpacity')
    assert.ok(backdrop)
    assert.deepEqual(backdrop.props.style, { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 })
    assert.equal(findElement(avoiding, node => node === backdrop), null)
    backdrop.props.onPress()
    assert.equal(closed, true)
})

test('Android reset sheet is anchored to the modal bottom from opening and has no keyboard padding container', () => {
    const h = renderComponent('src/components/quests/ResetModal.js', 'ResetModal', {
        modalVisible: true,
    }, {}, {}, 'android')
    for (const modalVisible of [true, false, true]) {
        const tree = h.render({ modalVisible })
        assert.equal(tree.props.visible, modalVisible)
        assert.equal(findElement(tree, node => node.type === 'KeyboardAvoidingView'), null)
        const overlay = tree.props.children
        const container = overlay.props.children.find(node => node.type === 'View')
        assert.deepEqual(container.props.style, {
            position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'flex-end',
        })
        assert.equal(container.props.behavior, undefined)
        const sheet = container.props.children
        assert.equal(sheet.type, 'SafeAreaView')
        assert.deepEqual(sheet.props.edges, { bottom: 'maximum' })
        const sheetStyle = Object.assign({}, ...sheet.props.style)
        assert.equal(sheetStyle.position, 'absolute')
        assert.equal(sheetStyle.bottom, 0)
        assert.equal(sheetStyle.left, 0)
        assert.equal(sheetStyle.right, 0)
        assert.equal(sheetStyle.maxHeight, '80%')
        const scroll = findElement(container, node => node.type === 'ScrollView')
        assert.equal(scroll.props.onKeyboardDidShow, h.keyboardHandlers.onKeyboardDidShow)
        assert.equal(scroll.props.style.flexShrink, 1)
        assert.ok(findElement(scroll, node => node.type === 'TextInput'))
    }
})

test('Android reset sheet rises above the keyboard when the modal window is not resized', () => {
    const h = renderComponent('src/components/quests/ResetModal.js', 'ResetModal', {
        modalVisible: true,
    }, {}, {}, 'android')
    const container = props => h.render(props).props.children.props.children.find(node => node.type === 'View')
    assert.equal(container().props.ref, h.keyboardLift.containerRef)
    assert.equal(container().props.onLayout, h.keyboardLift.onContainerLayout)
    assert.equal(container().props.collapsable, false)
    assert.equal(h.liftCalls.at(-1), true)
    h.keyboardLift.sheetStyle = { bottom: 320, maxHeight: 440 }
    const sheetStyle = Object.assign({}, ...container().props.children.props.style)
    assert.equal(sheetStyle.position, 'absolute')
    assert.equal(sheetStyle.bottom, 320)
    assert.equal(sheetStyle.maxHeight, 440)
    container({ modalVisible: false })
    assert.equal(h.liftCalls.at(-1), false)

    const ios = renderComponent('src/components/quests/ResetModal.js', 'ResetModal', { modalVisible: true })
    ios.keyboardLift.sheetStyle = { bottom: 320, maxHeight: 440 }
    const avoiding = findElement(ios.render(), node => node.type === 'KeyboardAvoidingView')
    assert.equal(avoiding.props.ref, undefined)
    assert.equal(Object.assign({}, ...avoiding.props.children.props.style).bottom, undefined)
})

const liftHarness = (platform = 'android', enabled = true, minScreenY = 0) => {
    const module = { exports: {} }
    const { code } = transformFileSync(path.join(__dirname, '../src/hooks/useKeyboardLift.js'), {
        babelrc: false, configFile: false, plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
    })
    const refs = [], states = [], listeners = {}, timers = new Map()
    let cursor = 0, timerId = 0, cleanup, deps, result
    const mocks = {
        react: {
            useRef: value => {
                const index = cursor++
                if (!refs[index]) refs[index] = { current: value }
                return refs[index]
            },
            useState: initial => {
                const index = cursor++
                if (!Object.hasOwn(states, index)) states[index] = initial
                return [states[index], value => {
                    states[index] = typeof value === 'function' ? value(states[index]) : value
                }]
            },
            useEffect: (effect, dependencies) => {
                if (deps && dependencies.every((value, i) => value === deps[i])) return
                cleanup?.()
                deps = dependencies
                cleanup = effect()
            },
        },
        'react-native': {
            Keyboard: {
                addListener: (name, handler) => {
                    listeners[name] = handler
                    return { remove: () => { delete listeners[name] } }
                },
            },
            Platform: { OS: platform },
            StatusBar: { currentHeight: 24 },
        },
    }
    new Function('require', 'module', 'exports', 'setTimeout', 'clearTimeout', code)(
        name => { assert.ok(Object.hasOwn(mocks, name)); return mocks[name] }, module, module.exports,
        callback => { timers.set(++timerId, callback); return timerId }, id => timers.delete(id),
    )
    const windowFrame = { y: 0, height: 800 }
    const container = { measureInWindow: callback => callback(0, windowFrame.y, 360, windowFrame.height) }
    const render = (nextEnabled = enabled) => {
        enabled = nextEnabled
        cursor = 0
        result = module.exports.useKeyboardLift(enabled, minScreenY)
        result.containerRef.current = container
        return result
    }
    render()
    return {
        windowFrame, listeners, render,
        get pendingTimers() { return timers.size },
        show: screenY => listeners.keyboardDidShow({ endCoordinates: { screenY } }),
        hide: () => listeners.keyboardDidHide(),
        settle: () => {
            const callbacks = [...timers.values()]
            timers.clear()
            callbacks.forEach(callback => callback())
        },
    }
}

test('a bottom sheet is lifted by the keyboard overlap and bounded by the space above the keyboard', () => {
    const h = liftHarness()
    assert.equal(h.render().sheetStyle, null)
    h.show(480)
    assert.equal(h.render().sheetStyle, null)
    h.settle()
    assert.deepEqual(h.render().sheetStyle, { bottom: 320, maxHeight: 440 })
    h.hide()
    assert.equal(h.render().sheetStyle, null)
})

test('a modal window resized by the keyboard keeps its sheet at the bottom', () => {
    const resized = liftHarness()
    resized.show(480)
    resized.windowFrame.height = 480
    resized.render().onContainerLayout()
    resized.settle()
    assert.equal(resized.render().sheetStyle, null)

    const late = liftHarness()
    late.show(480)
    late.settle()
    assert.equal(late.render().sheetStyle.bottom, 320)
    late.windowFrame.height = 456
    late.windowFrame.y = 24
    late.render().onContainerLayout()
    assert.equal(late.render().sheetStyle, null)
})

test('keyboard lift is inactive on iOS and stops when the modal is hidden', () => {
    const ios = liftHarness('ios')
    assert.deepEqual(Object.keys(ios.listeners), [])
    assert.equal(ios.render().sheetStyle, null)

    const h = liftHarness()
    assert.deepEqual(Object.keys(h.listeners).sort(), ['keyboardDidHide', 'keyboardDidShow'])
    h.show(480)
    assert.equal(h.pendingTimers, 1)
    h.render(false)
    assert.equal(h.pendingTimers, 0)
    assert.deepEqual(Object.keys(h.listeners), [])
    assert.equal(h.render(false).sheetStyle, null)
})

test('reset confirmation stays in a bounded keyboard-aware scroll view and submits only on confirmation', async () => {
    const requests = []
    let closed = false, completed = false
    const h = renderComponent('src/components/quests/ResetModal.js', 'ResetModal', {
        modalVisible: true,
        setModalVisible: visible => { closed = !visible },
        onSuccess: () => { completed = true },
    }, { questId: 4, token: 'test-token' }, {
        post: async (url, body, token) => { requests.push({ url, body, token }); return { success: 1 } },
    })
    const tree = h.render()
    const avoiding = findElement(tree, node => node.type === 'KeyboardAvoidingView')
    const scroll = findElement(avoiding, node => node.type === 'ScrollView')
    const input = findElement(scroll, node => node.type === 'TextInput')
    assert.equal(avoiding.props.behavior, 'padding')
    assert.equal(avoiding.props.enabled, true)
    assert.equal(scroll.props.style.flexShrink, 1)
    assert.equal(scroll.props.onKeyboardDidShow, h.keyboardHandlers.onKeyboardDidShow)
    assert.equal(scroll.props.keyboardShouldPersistTaps, 'handled')
    assert.ok(input)
    const isCancel = node => node.type === 'TouchableOpacity' && node.props.children?.props?.children === 'Отмена'
    assert.ok(findElement(avoiding, isCancel))
    assert.equal(findElement(scroll, isCancel), null)
    assert.equal(input.props.placeholderTextColor, 'muted')
    input.props.onChangeText('подтверж')
    assert.equal(findElement(h.render(), node => node.type === 'TextInput').props.value, 'подтверж')
    assert.deepEqual(requests, [])
    input.props.onChangeText('Подтверждаю')
    const confirm = findElement(h.render(), node => node.type === 'TouchableOpacity'
        && node.props.children?.props?.children === 'Сбросить прогресс')
    await confirm.props.onPress()
    assert.equal(requests.length, 1)
    assert.ok(requests[0].url.endsWith('/games/reset/4'))
    assert.equal(requests[0].token, 'test-token')
    assert.equal(closed, true)
    assert.equal(completed, true)
    const hidden = h.render({ modalVisible: false })
    assert.equal(findElement(hidden, node => node.type === 'KeyboardAvoidingView').props.enabled, false)
    assert.equal(h.keyboardCalls.at(-1), false)
})

test('country picker protects the close button with a bottom safe area and scrolls its list independently', () => {
    const countries = [{ id: 1, title: 'Армения', flag: 'am' }, { id: 2, title: 'Грузия', flag: 'ge' }]
    let selected = null
    const h = renderComponent('src/components/countries/CountrySelector.js', 'CountrySelector', {}, {
        countryId: 2, countries, setCountryId: id => { selected = id },
    })
    let tree = h.render()
    const opener = findElement(tree, node => node.type === 'TouchableOpacity')
    opener.props.onPress()
    tree = h.render()
    assert.equal(findElement(tree, node => node.type === 'Modal').props.visible, true)
    const sheet = findElement(tree, node => node.type === 'SafeAreaView')
    assert.deepEqual(sheet.props.edges, ['bottom'])
    assert.ok(sheet.props.style.paddingBottom > 0)
    const list = findElement(sheet, node => node.type === 'FlatList')
    assert.equal(list.props.style.flexGrow, 0)
    assert.equal(list.props.style.flexShrink, 1)
    const close = findElement(sheet, node => node.type === 'TouchableOpacity'
        && node.props.children?.props?.children === 'Закрыть')
    assert.ok(close)
    assert.equal(findElement(list, node => node === close), null)
    close.props.onPress()
    assert.equal(findElement(h.render(), node => node.type === 'Modal').props.visible, false)
    opener.props.onPress()
    list.props.renderItem({ item: countries[0] }).props.onPress()
    assert.equal(selected, 1)
    assert.equal(findElement(h.render(), node => node.type === 'Modal').props.visible, false)
})

test('auth, password recovery, contacts, search and profile editing reveal focused inputs in their own scroll view', () => {
    const screens = ['AuthScreen', 'PasswordResetScreen', 'ContactsScreen', 'SearchScreen']
        .map(name => [`src/screens/${name}.js`, name, {}])
    screens.push(['src/components/profile/EditTemplate.js', 'EditTemplate', { template: 'password' }])
    for (const [file, name, props] of screens) {
        const h = renderComponent(file, name, props)
        const tree = h.render()
        assert.equal(tree.type, name === 'EditTemplate' ? 'View' : 'KeyboardFormLayout', name)
        const scroll = findElement(tree, node => node.type === 'ScrollView')
        assert.ok(scroll, name)
        assert.equal(scroll.props.onFocus, h.keyboardHandlers.onFocus, name)
        assert.equal(scroll.props.onKeyboardDidShow, h.keyboardHandlers.onKeyboardDidShow, name)
        assert.equal(scroll.props.onContentSizeChange, h.keyboardHandlers.onContentSizeChange, name)
        assert.equal(scroll.props.keyboardShouldPersistTaps, 'handled', name)
    }
})

test('the form footer stays mounted and only the keyboard overlap reduces the form viewport', () => {
    const file = 'src/components/common/KeyboardFormLayout.js'
    const props = { children: [{ type: 'ScrollView' }, { type: 'Footer' }] }
    const ios = renderComponent(file, 'KeyboardFormLayout', props).render()
    assert.equal(ios.type, 'KeyboardAvoidingView')
    assert.equal(ios.props.keyboardVerticalOffset, 24)
    assert.equal(ios.props.children, props.children)

    const h = liftHarness('android', true, 24)
    const android = renderComponent(file, 'KeyboardFormLayout', props, {}, {}, 'android')
    h.windowFrame.height = 760
    h.show(520)
    h.settle()
    android.keyboardLift.overlap = h.render().overlap
    const docked = android.render()
    assert.equal(docked.props.style.at(-1).paddingBottom, 264)
    assert.equal(docked.props.children, props.children)

    h.windowFrame.height = 496
    h.render().onContainerLayout()
    android.keyboardLift.overlap = h.render().overlap
    assert.equal(android.render().props.style.at(-1).paddingBottom, 0)
    h.hide()
    assert.equal(h.render().overlap, 0)
})

test('the contact form submits the full message from the scrollable screen', async () => {
    const requests = []
    const screen = renderComponent('src/screens/ContactsScreen.js', 'ContactsScreen').render()
    const scroll = findElement(screen, node => node.type === 'ScrollView')
    assert.equal(scroll.props.keyboardShouldPersistTaps, 'handled')
    assert.ok(findElement(scroll, node => node.type === 'ContactsForm'))

    const form = renderComponent('src/components/contacts/ContactsForm.js', 'ContactsForm', {}, {}, {
        post: async (_url, fields) => {
            requests.push(fields)
            return { success: 1, data: { message: 'Сообщение отправлено' } }
        },
    })
    const findInput = placeholder => findElement(form.render(), node => node.props?.placeholder === placeholder)
    findInput('Имя').props.onChangeText('Гость')
    findInput('Email или телефон для связи').props.onChangeText('guest@example.test')
    findInput('Сообщение').props.onChangeText('Первая строка\nВторая строка')
    const agreement = () => findElement(form.render(), node => node.type === 'Agreement')
    const submit = () => findElement(form.render(), node => node.type === 'TouchableOpacity' && node.props.children?.props?.children === 'Отправить')
    agreement().props.setAgree(false)
    await submit().props.onPress()
    assert.equal(requests.length, 0)
    assert.equal(agreement().props.invalid, true)
    agreement().props.setAgree(true)
    await submit().props.onPress()
    assert.deepEqual(requests, [{ name: 'Гость', email: 'guest@example.test', message: 'Первая строка\nВторая строка' }])
    assert.equal(findElement(form.render(), node => node.type === 'Notice').props.success, true)
})

test('an incorrect password highlights the field without showing a banner', async () => {
    const errors = []
    const h = renderComponent('src/components/auth/Password.js', 'Password', {
        email: 'guest@example.test', setError: value => errors.push(value), setLoader() {},
    }, {}, {
        post: async () => ({ success: 0, error: 'Неправильный Email или Пароль' }),
    })
    const password = () => findElement(h.render(), node => node.type === 'TextInput')
    password().props.onChangeText('incorrect')
    const submit = findElement(h.render(), node => node.props?.children?.props?.children === 'Войти')
    await submit.props.onPress()
    assert.equal(errors.filter(Boolean).length, 0)
    assert.equal(password().props.style[1], 'input-error')
})
