import { useState, useContext } from 'react'
import { View, ScrollView } from 'react-native'
import { KeyboardFormLayout } from '../components/common/KeyboardFormLayout'
import { useKeyboardScroll } from '../hooks/useKeyboardScroll'

import { mainStyle } from '../styles/mainStyle'
import { headerStyle } from '../styles/headerStyle'

import { Back } from '../components/common/Back'
import { HeaderTitle } from '../components/common/HeaderTitle'
import { Menu } from '../components/common/Menu'

import { SearchInput } from '../components/common/SearchInput'
import { CitiesSearch } from '../components/cities/CitiesSearch'
import { ConnectionError } from '../components/common/ConnectionError'
import { Footer } from '../components/common/Footer'
import { Error } from '../components/common/Error'

import { Http } from '../scripts/http'
import { MainContext } from '../context/mainContext'

export const SearchScreen = () => {
    const keyboardScroll = useKeyboardScroll()

    const { countryId } = useContext(MainContext)

    const [loadError, setLoadError] = useState(null)
    const [data, setData] = useState(null)
    const [input, setInput] = useState(null)

    const searchData = async (value = null, search = false) => {
        setLoadError(null)

        if (!search) {
            setInput(value)
        }

        const str = (search) ? input : value

        if (!str || str.trim().length === 0) {
            setData(null)
            return
        }

        try {

            const postdata = {
                str: str,
                country_id: countryId
            }

            const output = await Http.post(`${process.env.EXPO_PUBLIC_API_URL}/cities/search`, postdata)

            if (output.success == 1) {
                setData(output.data)
            }
            else {
                setLoadError(output.error || 'Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
            }
        }
        catch (e) {
            console.error('Error:', e)
            setLoadError('Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
        }
    }

    return (
        <KeyboardFormLayout>
            <View style={[mainStyle.panelRow, headerStyle.panelHeader]}>
                <Back />
                <HeaderTitle title="Поиск" />
                <Menu />
            </View>
            <ScrollView
                {...keyboardScroll}
                style={mainStyle.pageBackground}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
            >
                <View style={mainStyle.container}>
                    <SearchInput
                        searchData={searchData}
                    />
                    {
                        loadError === 'connection_error' ? (
                            <ConnectionError onRetry={() => searchData(input, true)} />
                        ) : loadError ? (
                            <Error text={loadError} />
                        ) : (
                            <CitiesSearch
                                data={data}
                            />
                        )
                    }
                </View>
            </ScrollView>
            <Footer active="search" />
        </KeyboardFormLayout>
    )
}
