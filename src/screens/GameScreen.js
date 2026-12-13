import { useContext, useState, useEffect } from 'react'
import { View, BackHandler, Modal, Keyboard } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { mainStyle } from '../styles/mainStyle'

import { GameTemplate } from '../components/game/template/GameTemplate'
import { ModalTemplate } from '../components/game/template/ModalTemplate'

import { Loader } from '../components/common/Loader'
import { Error } from '../components/common/Error'
import { ConnectionError } from '../components/common/ConnectionError'

import { MainContext } from '../context/mainContext'
import { QuestLocationContext, defaultQuestLocationOptions, loadQuestLocationOptions } from '../context/QuestLocationContext'
import { Http } from '../scripts/http'
import { isLastTourSight } from '../scripts/tourProgress'
import { ARScreen } from './ARScreen'

export const GameScreen = () => {
    const [loader, setLoader] = useState(true)
    const [error, setError] = useState(null)
    const [finishError, setFinishError] = useState(null)
    const [finishing, setFinishing] = useState(false)

    const { questId, token, setAnswersState } = useContext(MainContext)

    const [modal, setModal] = useState(null)
    const [game, setGame] = useState([])
    const [locationOptions, setLocationOptions] = useState(defaultQuestLocationOptions)
    const parentModal = modal === 'full_task' && game.return_to_task ? `task${game.return_to_task}` : null
    const closeModal = () => setModal(parentModal)

    useEffect(() => {
        if (modal) Keyboard.dismiss()
        const backAction = () => {
            // На экране ошибки игровых окон нет: отдаём «назад» общему обработчику,
            // иначе с экрана ошибки нельзя выйти.
            if (error) return false

            if (modal) {
                closeModal()
            } else {
                setModal('back')
            }
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction,
        );

        return () => backHandler.remove();
    }, [modal, error, parentModal]);

    const fetchData = async () => {
        setError(null)
        setFinishError(null)
        setLoader(true)

        try {
            const output = await Http.get(`${process.env.EXPO_PUBLIC_API_URL}/games/get/${questId}`, token)

            if (output.success == 1) {
                const options = Number(output.data.step) > 0 && Number(output.data.format_id) === 1
                    ? await loadQuestLocationOptions(questId)
                    : defaultQuestLocationOptions
                setLocationOptions(options)
                setGame(output.data)
            } else {
                if (output.error) {
                    setError(output.error)
                } else {
                    setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
                }
            }
        } catch (e) {
            console.error('Error:', e)
            setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
        } finally {
            setLoader(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const nextGame = async () => {
        if (finishing) return
        const finishingTour = isLastTourSight(game)
        setAnswersState([]);
        setError(null)
        setFinishError(null)
        if (finishingTour) setFinishing(true)
        else setLoader(true)

        let method = null

        if (Number(game.is_level)) {
            const level = Array.isArray(game.step_numbers)
                ? game.step_numbers.find(step => step > Number(game.step)) ?? Number(game.step) + 1
                : Number(game.step) + 1
            method = `${process.env.EXPO_PUBLIC_API_URL}/games/getLevel/${questId}/${level}`
        } else {
            method = `${process.env.EXPO_PUBLIC_API_URL}/games/next/${questId}`
        }

        try {
            let output = finishingTour
                ? await Http.post(method, { step: Number(game.step) }, token)
                : await Http.get(method, token)
            // A separately deployed API may still expose next as GET only.
            if (finishingTour && output.success != 1 && [404, 405].includes(Number(output.status))) {
                output = await Http.get(method, token)
            }

            if (output.success == 1) {
                if (finishingTour && ![true, 1, '1'].includes(output.data?.finish)) {
                    setFinishError('Сервер не подтвердил завершение экскурсии. Попробуй ещё раз.')
                } else {
                    setGame(output.data)
                }
            } else if (finishingTour) {
                setFinishError(output.error || 'Не удалось завершить экскурсию. Попробуй ещё раз.')
            } else {
                if (output.error) {
                    setError(output.error)
                } else {
                    setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
                }
            }
        } catch (e) {
            console.error('Error:', e)
            if (finishingTour) {
                setFinishError('Не удалось завершить экскурсию. Попробуй ещё раз.')
            } else {
                setError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
            }
        } finally {
            if (finishingTour) setFinishing(false)
            else setLoader(false)
        }
    }

    if (loader) {
        return <Loader />
    }

    if (error === 'connection_error') {
        return <ConnectionError onRetry={fetchData} />
    }
    if (error) {
        return <Error text={error} onRetry={fetchData} />
    }

    return (
        <QuestLocationContext.Provider value={{ options: locationOptions, setOptions: setLocationOptions }}>
            <View style={mainStyle.pageBackground}>
                <GameTemplate
                    game={game}
                    setGame={setGame}
                    setModal={setModal}
                    nextGame={nextGame}
                    finishError={finishError}
                    finishing={finishing}
                    keyboardEnabled={!modal}
                />
                <Modal visible={!!modal} animationType="none" onRequestClose={closeModal}>
                    <SafeAreaView style={mainStyle.pageBackground} edges={['top', 'bottom']}>
                        {modal === 'ar' ? (
                            <ARScreen point={game.ar_point} onClose={closeModal} />
                        ) : modal ? (
                            <ModalTemplate
                                game={game}
                                modal={modal}
                                onClose={closeModal}
                                setModal={setModal}
                                setGame={setGame}
                                nextGame={nextGame}
                            />
                        ) : null}
                    </SafeAreaView>
                </Modal>
            </View>
        </QuestLocationContext.Provider>
    )
}
