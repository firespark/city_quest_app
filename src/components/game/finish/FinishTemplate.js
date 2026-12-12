import { useContext, useState } from 'react'
import { View } from 'react-native'

import { MainContext } from '../../../context/mainContext'
import { QUEST_SCREEN } from '../../../context/types'

import { gameStyle } from '../../../styles/gameStyle'

import { ProgressBar } from '../ProgressBar'
import { GameTitle } from '../GameTitle'

import { FinishQuestion } from './FinishQuestion'
import { FinishResult } from './FinishResult'
import { FinishRelatedQuests } from './FinishRelatedQuests'
import { FinishButton } from './FinishButton'

import { ResetModal } from '../../quests/ResetModal'

export const FinishTemplate = ({ title, content, game, setGame, setModal }) => {
    const { changeScreen } = useContext(MainContext)
    const [resetModalVisible, setResetModalVisible] = useState(false)
    const isTour = Number(game.format_id) === 2

    return (
        <View style={gameStyle.finishContainer}>
            <GameTitle
                title={title}
                description={game.finish || isTour ? 'Финиш!' : 'Финиш'}
                setModal={setModal}
            />
            <View style={gameStyle.playTemplateProgressContainer}>
                <ProgressBar
                    game={game}
                    setModal={setModal}
                />
            </View>

            {isTour ? (
                <FinishButton game={game} label="К списку квестов" />
            ) : !game.finish ? (
                <FinishQuestion question={game.finish_question} setGame={setGame} />
            ) : (
                <>
                    <FinishResult game={game} content={content} explanations={game.finish_explanations}
                        setModal={setModal} setResetModalVisible={setResetModalVisible} />
                    <FinishRelatedQuests game={game} />
                </>
            )}

            {!isTour && <ResetModal
                modalVisible={resetModalVisible}
                setModalVisible={setResetModalVisible}
                onSuccess={() => {
                    changeScreen(QUEST_SCREEN);
                }}
            />}
        </View>
    )
}
