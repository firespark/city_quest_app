import { useState } from 'react'
import { Image } from 'react-native'
import { RemoteImage } from './RemoteImage'
import { mainStyle } from '../../styles/mainStyle'

const FullWidthRemoteImage = ({ source, ratio, style }) => {
    const [aspectRatio, setAspectRatio] = useState(4 / 3)

    return (
        <RemoteImage
            source={source}
            style={[style, mainStyle.fullWidthImage, { aspectRatio: ratio ? 1 / ratio : aspectRatio }]}
            resizeMode="contain"
            onLoad={({ nativeEvent }) => {
                const { width, height } = nativeEvent.source ?? {}
                if (width > 0 && height > 0) setAspectRatio(width / height)
            }}
        />
    )
}

export default function FullWidthImage({ source, ratio, style }) {
    if (typeof source === 'number') {
        const asset = Image.resolveAssetSource(source)
        const aspectRatio = ratio ? 1 / ratio : asset.width / asset.height

        return <Image source={source} resizeMode="contain" style={[style, mainStyle.fullWidthImage, { aspectRatio }]} />
    }

    return <FullWidthRemoteImage key={source.uri} source={source} ratio={ratio} style={style} />
}
