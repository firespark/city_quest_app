import { useContext } from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { RemoteImage } from '../common/RemoteImage'

import { CitiesChildren } from './CitiesChildren'

import { mainStyle } from '../../styles/mainStyle'
import { citiesStyle } from '../../styles/citiesStyle'

import { QUESTS_SCREEN } from '../../context/types'
import { MainContext } from '../../context/mainContext'


export const City = ({ city }) => {

    const { changeScreen, setCityData } = useContext(MainContext)

    return (
        <View>
            <TouchableOpacity
                style={[mainStyle.panelRowLeft, citiesStyle.cityLineBlock]}
                activeOpacity={0.7}
                onPress={() => {
                    changeScreen(QUESTS_SCREEN)
                    setCityData({ id: city.id, title: city.title })
                }}
            >
                <RemoteImage
                    source={{ uri: city.image }}
                    style={citiesStyle.cityImageSmall}
                />
                <Text style={citiesStyle.cityTitleParent}>{city.title}</Text>
            </TouchableOpacity>

            <CitiesChildren
                cities={city.children}
            />
        </View>
    )


}


