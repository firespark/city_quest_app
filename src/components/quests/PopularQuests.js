import { useState, useEffect, useContext } from 'react'
import { View } from 'react-native'
import { Quest } from './Quest'

import { Loader } from '../common/Loader'
import { Notice } from '../common/Notice'
import { ConnectionError } from '../common/ConnectionError'

import { MainContext } from '../../context/mainContext'
import { Http } from '../../scripts/http'
import { mainStyle } from '../../styles/mainStyle'

export const PopularQuests = () => {

    const { token, countryId } = useContext(MainContext)

    const [data, setData] = useState();
    const [loader, setLoader] = useState(false)
    const [error, setError] = useState(null)

    const fetchData = async () => {

        if (!countryId) return

        setError(null)
        setLoader(true)

        try {
            const url = `${process.env.EXPO_PUBLIC_API_URL}/quests/featured?country_id=${countryId}`
            const output = await Http.get(url, token)


            if (output.success == 1) {
                setData(output.data.sort((a, b) => {
                    const statusOrder = ['in_progress', null, 'finished'];
                    const aIndex = statusOrder.indexOf(a.status);
                    const bIndex = statusOrder.indexOf(b.status);
                    return aIndex - bIndex;
                }))
            }
            else {
                setError(output.error || 'Возникли ошибки. Пожалуйста, сообщите разработчикам об этом')
            }
        }
        catch (e) {
            console.error('Error:', e)
            setError('connection_error')
        }
        finally {
            setLoader(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [countryId])

    if (loader) {
        return <Loader />
    }

    if (error === 'connection_error') {
        return <ConnectionError onRetry={fetchData} />
    }
    if (error) {
        return <Notice text={error} style={mainStyle.mb20} />
    }

    return (
        <View>
            {data && data.map((item, index) => (
                <View key={item.id || index}>
                    <Quest quest={item} />
                </View>
            ))}
        </View>
    )
}
