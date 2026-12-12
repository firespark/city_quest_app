import { View, Text } from "react-native";
import { MirroredHint } from './MirroredHint'
import { mainStyle } from '../../../styles/mainStyle'


export const Hint = ({ hint }) => {

	return (
		<View style={mainStyle.mt20}>
			<Text style={[mainStyle.textThin, mainStyle.textCenter]}>Подсказка:</Text>
			<MirroredHint text={hint.text} />
		</View>

	)
}
