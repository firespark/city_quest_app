import { Text, View } from 'react-native'
import { getArActivationRadius } from '../../../scripts/arLocation'
import { arStyle } from '../../../styles/arStyle'

const gpsMessages = {
    inactive: 'Поиск приостановлен, пока приложение не активно.',
    locating: 'Определяем твоё местоположение. Кнопка камеры станет доступна, когда ты подойдёшь к точке.',
    permission: 'Разреши точное местоположение, чтобы мы определили, дошёл ли ты до точки.',
    disabled: 'Включи геолокацию на телефоне, чтобы найти точку.',
    error: 'Не удалось получить координаты. Проверь, включена ли геолокация, и повтори поиск.',
    stale: 'Потеряли свежие координаты. Ждём новый сигнал GPS.',
    inside: 'Ты у точки! Открой камеру, затем медленно поворачивай телефон и следуй подсказке на экране.',
}

const getDescription = (point, gps, camera, guidance) => {
    if (camera) return camera.ready ? guidance : 'Открываем камеру…'
    if (gps.status !== 'outside') return gpsMessages[gps.status]

    const radius = Math.round(getArActivationRadius(point, gps.accuracy))
    return `Подойди к координатам ниже. С учётом погрешности GPS камера доступна примерно в пределах ${radius} м от точки.`
}

export const ARSearchStatus = ({ point, gps, found, camera, guidance }) => {
    let title = '1. Подойди к точке'
    if (found) title = '3. Надпись найдена!'
    else if (gps.status === 'inside') title = '2. Найди ответ через камеру'

    const description = found ? null : getDescription(point, gps, camera, guidance)
    const distance = gps.distance === null ? 'определяем…' : `${Math.round(gps.distance)} м`
    const accuracy = gps.accuracy === null ? 'определяем…' : `±${Math.ceil(gps.accuracy)} м`

    return (
        <View style={arStyle.status} accessibilityLiveRegion="polite">
            <Text style={arStyle.title}>{title}</Text>
            {description ? <Text style={arStyle.text}>{description}</Text> : null}
            {!found ? <Text style={arStyle.hint}>До точки: {distance} · точность GPS: {accuracy}</Text> : null}
        </View>
    )
}
