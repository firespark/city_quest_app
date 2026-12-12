import { useEffect, useState } from 'react'
import { AppState, Linking } from 'react-native'
import { useCameraPermissions } from 'expo-camera'
import * as Location from 'expo-location'
import { useArLocation } from '../../../hooks/useArLocation'
import { useArOrientation } from '../../../hooks/useArOrientation'
import { projectArObject } from '../../../scripts/arMath'
import { ARCameraPreview } from './ARCameraPreview'
import { ARSearchAction } from './ARSearchAction'
import { ARSearchStatus } from './ARSearchStatus'

const getCameraGuidance = projection => {
    if (!projection) return 'Медленно поворачивай телефон и ищи надпись.'
    if (projection.inView) return null
    return projection.behind || projection.horizontalError >= projection.verticalError
        ? projection.horizontalHint : projection.verticalHint
}

export const ARSearch = ({ point, onClose }) => {
    const [permission, requestPermission, getPermission] = useCameraPermissions({ get: false })
    const [active, setActive] = useState(false)
    const [cameraReady, setCameraReady] = useState(false)
    const [cameraSession, setCameraSession] = useState(0)
    const [cameraRequested, setCameraRequested] = useState(false)
    const [cameraError, setCameraError] = useState('')
    const [permissionError, setPermissionError] = useState('')
    const [retry, setRetry] = useState(0)
    const [locationRetry, setLocationRetry] = useState(0)
    const [busy, setBusy] = useState(false)
    const [found, setFound] = useState(false)
    const [viewport, setViewport] = useState({ width: 0, height: 0 })
    const gps = useArLocation(point, active, locationRetry)
    const atPoint = gps.status === 'inside'
    const cameraEnabled = active && atPoint && cameraRequested && !!permission?.granted && !cameraError
    const { pose, error } = useArOrientation(cameraEnabled && cameraReady, retry)
    const projection = projectArObject(pose, point.direction, point.elevationAngle, viewport.width, viewport.height)

    useEffect(() => {
        let mounted = true
        const refreshPermission = async () => {
            try {
                await getPermission()
            } catch {
                if (mounted) setPermissionError('Не удалось проверить доступ к камере.')
            }
            if (mounted && AppState.currentState === 'active') {
                setCameraSession(value => value + 1)
                setActive(true)
            }
        }
        const subscription = AppState.addEventListener('change', (state) => {
            setCameraReady(false)
            setActive(false)
            if (state === 'active') refreshPermission()
        })
        if (AppState.currentState === 'active') refreshPermission()
        return () => {
            mounted = false
            subscription.remove()
        }
    }, [getPermission])

    useEffect(() => {
        if (!cameraEnabled) setCameraReady(false)
        if (gps.status === 'outside') setCameraRequested(false)
    }, [cameraEnabled, gps.status])

    useEffect(() => {
        if (cameraEnabled && cameraReady && !error && projection?.inView) setFound(true)
    }, [cameraEnabled, cameraReady, error, projection?.inView])

    const retryLocation = () => setLocationRetry(value => value + 1)

    const requestLocation = async () => {
        if (gps.canAskAgain === false) await Linking.openSettings()
        else await Location.requestForegroundPermissionsAsync()
        retryLocation()
    }

    const enableLocation = async () => {
        await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS')
        retryLocation()
    }

    const openCamera = async () => {
        const result = permission?.granted ? permission : await requestPermission()
        if (result.granted) {
            setCameraError('')
            setCameraRequested(true)
        } else {
            setPermissionError('Для поиска надписи нужен доступ к камере. Разреши его в следующем запросе или в настройках приложения.')
        }
    }

    const getAction = () => {
        if (found) return { label: 'Ввести ответ', run: onClose }
        if (gps.status === 'permission') {
            return {
                label: gps.canAskAgain === false ? 'Открыть настройки' : 'Разрешить геолокацию',
                run: requestLocation,
            }
        }
        if (gps.status === 'disabled') return { label: 'Включить GPS', run: enableLocation }
        if (gps.status === 'error' || gps.status === 'stale') {
            return { label: 'Повторить поиск GPS', run: retryLocation }
        }
        if (!atPoint) return { label: 'Открыть камеру' }
        if (!permission?.granted && permission?.canAskAgain === false) {
            return { label: 'Открыть настройки камеры', run: () => Linking.openSettings() }
        }
        if (cameraError || error) {
            return {
                label: 'Повторить',
                run: error && cameraEnabled ? () => setRetry(value => value + 1) : openCamera,
            }
        }
        if (cameraEnabled) return { label: 'Ищи надпись в камере' }
        return { label: 'Открыть камеру', run: openCamera }
    }

    const action = getAction()
    const disabled = !action.run || busy || !active

    const handleAction = async () => {
        if (disabled) return
        if (found) {
            action.run()
            return
        }

        setBusy(true)
        setPermissionError('')
        try {
            await action.run()
        } catch {
            setPermissionError('Не удалось продолжить. Проверь доступ к камере и точному местоположению в настройках приложения.')
        } finally {
            setBusy(false)
        }
    }

    const camera = cameraEnabled ? {
        session: cameraSession,
        ready: cameraReady,
        hasPose: !!pose,
        orientationError: error,
        onReady: () => setCameraReady(true),
        onMountError: () => {
            setCameraReady(false)
            setCameraError('Не удалось открыть камеру. Закрой другие приложения, использующие её, и нажми «Повторить».')
        },
    } : null
    const guidance = getCameraGuidance(projection)

    return (
        <>
            <ARSearchStatus point={point} gps={gps} found={found} camera={camera} guidance={guidance} />
            <ARCameraPreview
                camera={camera}
                cameraError={cameraError}
                inscription={point.text}
                projection={projection}
                viewport={viewport}
                guidance={guidance}
                found={found}
                locating={active && gps.status === 'locating'}
                atPoint={atPoint}
                onLayout={({ nativeEvent }) => setViewport(nativeEvent.layout)}
            />
            <ARSearchAction
                point={point}
                found={found}
                busy={busy}
                disabled={disabled}
                label={action.label}
                error={permissionError}
                onPress={handleAction}
            />
        </>
    )
}
