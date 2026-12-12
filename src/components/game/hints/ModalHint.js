import { View, Text } from "react-native";
import { MirroredHint } from './MirroredHint'

import { mainStyle } from '../../../styles/mainStyle'

export const ModalHint = ({ game, task }) => {
    const hint = task == 2 ? game.sight_hint2 : game.sight_hint1

    return (
        <View style={mainStyle.container}>
            <Text style={mainStyle.titleMain}>Подсказка</Text>
            <MirroredHint text={hint?.text} />
        </View>
    )
}
