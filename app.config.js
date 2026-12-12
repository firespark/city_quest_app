// EAS disables Expo's automatic dotenv loading while reading this config.
require('dotenv').config({ path: require('node:path').join(__dirname, '.env') })

const googleClientId = process.env.EXPO_PUBLIC_WEBCLIENT_ID?.trim() || ''
const iosUrlScheme = process.env.GOOGLE_IOS_URL_SCHEME?.trim() || (googleClientId ? 'com.googleusercontent.apps.' + googleClientId.replace(/\.apps\.googleusercontent\.com$/, '') : '')
const socialAuth = {
    vk: process.env.EXPO_PUBLIC_VK_CLIENT_ID?.trim() || process.env.VK_CLIENT_ID?.trim() || '',
    yandex: process.env.EXPO_PUBLIC_YANDEX_CLIENT_ID?.trim() || process.env.YANDEX_CLIENT_ID?.trim() || '',
}

module.exports = ({ config }) => ({
    ...config,
    android: {
        ...config.android,
        package: process.env.EXPO_PUBLIC_ANDROID_PACKAGE?.trim() || '',
        permissions: [...(config.android.permissions || []), 'android.permission.HIGH_SAMPLING_RATE_SENSORS'],
        blockedPermissions: [...(config.android.blockedPermissions || []), 'android.permission.RECORD_AUDIO'],
    },
    extra: { ...config.extra, socialAuth, eas: { projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim() || '' } },
    plugins: [
        ...(config.plugins || []),
        ['expo-camera', { cameraPermission: 'Разреши доступ к камере для поиска AR-надписей.', microphonePermission: false, recordAudioAndroid: false }],
        ['expo-sensors', { motionPermission: 'Разреши доступ к датчикам движения для AR-режима.' }],
        ['expo-location', { locationWhenInUsePermission: 'Разреши доступ к местоположению для поиска AR-точек.', locationAlwaysPermission: false, locationAlwaysAndWhenInUsePermission: false, isAndroidBackgroundLocationEnabled: false, isAndroidForegroundServiceEnabled: false }],
        ['@react-native-google-signin/google-signin', iosUrlScheme ? { iosUrlScheme } : {}],
        './SocialAuth.js',
        ['expo-build-properties', { android: { kotlinVersion: '1.9.25', compileSdkVersion: 34 } }],
        ['./RuStore.js', { appId: process.env.RUSTORE_APP_ID?.trim() || '', scheme: process.env.RUSTORE_SCHEME?.trim() || '' }],
    ],
})
