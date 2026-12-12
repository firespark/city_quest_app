import Constants from 'expo-constants'

const configured = Constants.expoConfig?.extra?.socialAuth

export const SOCIAL_AUTH = {
    google: process.env.EXPO_PUBLIC_WEBCLIENT_ID?.trim() || '',
    vk: configured?.vk || process.env.EXPO_PUBLIC_VK_CLIENT_ID?.trim() || '',
    yandex: configured?.yandex || process.env.EXPO_PUBLIC_YANDEX_CLIENT_ID?.trim() || '',
}
