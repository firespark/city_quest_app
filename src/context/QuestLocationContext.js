import { createContext } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

export const defaultQuestLocationOptions = { showMap: true, showAddress: true }
export const QuestLocationContext = createContext({ options: defaultQuestLocationOptions })

const storageKey = questId => `QUEST_LOCATION_OPTIONS:${questId}`

export const loadQuestLocationOptions = async questId => {
    try {
        const saved = JSON.parse(await AsyncStorage.getItem(storageKey(questId)))
        return { showMap: saved?.showMap !== false, showAddress: saved?.showAddress !== false }
    } catch (error) {
        console.error('Не удалось загрузить настройки квеста:', error)
        return defaultQuestLocationOptions
    }
}

export const saveQuestLocationOptions = (questId, options) =>
    AsyncStorage.setItem(storageKey(questId), JSON.stringify(options))
