import { ActivityIndicator, Text, View } from 'react-native'
import { CameraView } from 'expo-camera'
import { arStyle } from '../../../styles/arStyle'

const CameraNotice = ({ message, loading, pointerEvents }) => (
    <View style={arStyle.center} pointerEvents={pointerEvents}>
        {loading ? <ActivityIndicator color={arStyle.message.color} /> : null}
        <Text style={arStyle.message}>{message}</Text>
    </View>
)

const CameraOverlay = ({ inscription, projection, viewport, guidance }) => (
    <View style={arStyle.camera} pointerEvents="none">
        <View style={[arStyle.reticle, projection?.inView && arStyle.reticleActive]} />
        {projection?.visible ? (
            <View style={[arStyle.object, { left: projection.x - viewport.width * 0.4, top: projection.y - 60 }]}>
                <Text style={arStyle.objectText} adjustsFontSizeToFit minimumFontScale={0.5}>{inscription}</Text>
            </View>
        ) : null}
        {guidance ? (
            <View style={arStyle.guidance}>
                <Text style={arStyle.message}>{guidance}</Text>
            </View>
        ) : null}
    </View>
)

export const ARCameraPreview = ({
    camera, cameraError, inscription, projection, viewport, guidance, found, locating, atPoint, onLayout,
}) => {
    let content = null

    if (camera) {
        const { session, ready, hasPose, orientationError, onReady, onMountError } = camera
        const message = orientationError || (ready ? 'Готовим поиск надписи…' : 'Открываем камеру…')
        content = (
            <>
                <CameraView
                    key={session}
                    style={arStyle.camera}
                    facing="back"
                    mode="picture"
                    zoom={0}
                    onCameraReady={onReady}
                    onMountError={onMountError}
                />
                {ready && !orientationError && hasPose ? (
                    <CameraOverlay inscription={inscription} projection={projection} viewport={viewport} guidance={guidance} />
                ) : <CameraNotice message={message} loading={!orientationError} pointerEvents="none" />}
            </>
        )
    } else if (!found) {
        const message = cameraError || (atPoint
            ? 'Камера готова к поиску. Нажми «Открыть камеру».'
            : 'Сначала подойди к точке. Затем здесь появится камера для поиска надписи.')
        content = <CameraNotice message={message} loading={locating} />
    }

    return <View style={arStyle.preview} onLayout={onLayout}>{content}</View>
}
