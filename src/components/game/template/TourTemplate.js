import { View, Text, TouchableOpacity, Linking } from 'react-native'
import { RemoteImage } from '../../common/RemoteImage'
import { Notice } from '../../common/Notice'
import { Ionicons } from '@expo/vector-icons'

import { mainStyle } from '../../../styles/mainStyle'
import { gameStyle } from '../../../styles/gameStyle'

import { GameTitle } from '../GameTitle'
import { ProgressBar } from '../ProgressBar'

import { NextGame } from '../NextGame'

import { FormattedContent } from '../../common/FormattedContent'
import { isLastTourSight } from '../../../scripts/tourProgress'

export const TourTemplate = ({ game, setGame, setModal, nextGame, finishError, finishing }) => {
    const location = game.sight_latitude + ',' + game.sight_longitude

    return (
        <View style={gameStyle.playTemplateContainer}>
            <GameTitle
                title={game.quest_title}
                description={`Шаг ${game.step}`}
                setModal={setModal}
            />

            <View style={gameStyle.playTemplateProgressContainer}>
                <ProgressBar
                    game={game}
                    setGame={setGame}
                    setModal={setModal}
                />
            </View>


                <View style={[mainStyle.card, mainStyle.mt15]}>
                    
                    {game.sight_image ? (
                        <View style={gameStyle.modalAnswerImageBg}>
                            <RemoteImage
                                source={{ uri: game.sight_image }}
                                style={gameStyle.sightImage}
                            />
                        </View>
                    ) : null}

                    
                        <View style={mainStyle.p20}>
                            {game.sight_address ? (
                                <View style={gameStyle.gameDetailRow}>
                                    <View style={gameStyle.gameIconWrapper}>
                                        <Ionicons name="location-sharp" size={18} color="#17A2B8" />
                                    </View>
                                    <Text selectable style={gameStyle.gameDetailValue}>{game.sight_address}</Text>
                                </View>
                            ) : null}

                            {location ? (
                                <View style={gameStyle.gameDetailRow}>
                                    <View style={gameStyle.gameIconWrapper}>
                                        <Ionicons name="compass-outline" size={18} color="#17A2B8" />
                                    </View>
                                    <TouchableOpacity
                                        activeOpacity={0.7}
                                        onPress={() => Linking.openURL(`geo:0,0?q=${location}`)}
                                    >
                                        <Text selectable style={gameStyle.gameLink}>{location}</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null}
                        </View>
                   
                </View>


            {game.sight_content ? (
                <View style={[mainStyle.card, mainStyle.mt15]}>
                    <FormattedContent text={game.sight_content} />
                </View>
            ) : null}

            <View style={mainStyle.mt15}>
                {finishError && <Notice text={finishError} />}
                <NextGame
                    nextGame={nextGame}
                    label={isLastTourSight(game) ? 'Завершить экскурсию' : undefined}
                    disabled={finishing}
                />
            </View>


        </View>
    )
}
