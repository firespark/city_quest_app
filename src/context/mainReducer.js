import {
    CHANGE_SCREEN,
    PREVIOUS_SCREEN,
    SET_QUEST_ID,
    SET_CITY_DATA,
    SET_TOKEN,
    QUEST_CLEANUP,
    SET_COUNTRY_ID,
    SET_COUNTRIES,
    AUTH_SCREEN,
    PASSWORDRESET_SCREEN,
    PROFILE_SCREEN
} from './types'

export const mainReducer = (state, action) => {

    switch (action.type) {

        case CHANGE_SCREEN: {
            let previousScreens = state.screens.slice();
            const lastScreen = previousScreens[previousScreens.length - 1];

            if (lastScreen == action.screen) return state

            if (action.screen === PROFILE_SCREEN && [AUTH_SCREEN, PASSWORDRESET_SCREEN].includes(lastScreen)) {
                while ([AUTH_SCREEN, PASSWORDRESET_SCREEN].includes(previousScreens.at(-1))) {
                    previousScreens.pop()
                }
                if (previousScreens.at(-1) !== PROFILE_SCREEN) previousScreens.push(PROFILE_SCREEN)

                return {
                    ...state,
                    screens: previousScreens,
                }
            }

            if (lastScreen == 'MENU_SCREEN') previousScreens.pop()

            if (action.screen == 'MAIN_SCREEN') {
                previousScreens = []
            }
            else {
                previousScreens.push(action.screen)
            }

            if (previousScreens.length > 15) {
                previousScreens.shift()
            }

            return {
                ...state,
                screens: previousScreens,
            }
        }

        case PREVIOUS_SCREEN: {
            const screens = state.screens.slice();
            screens.pop();
            return {
                ...state,
                screens: screens,
            }
        }

        case QUEST_CLEANUP: {
            const filteredScreens = state.screens.filter((screen, index) =>
                screen !== 'GAME_SCREEN' || index === state.screens.length - 1
            );
            return {
                ...state,
                screens: filteredScreens,
            }
        }

        case SET_QUEST_ID:
            return {
                ...state,
                questId: action.questId
            }

        case SET_CITY_DATA:
            return {
                ...state,
                cityData: action.cityData
            }

        case SET_TOKEN:
            return {
                ...state,
                token: action.token
            }

        case SET_COUNTRY_ID:
            return {
                ...state,
                countryId: action.countryId
            }

        case SET_COUNTRIES:
            return {
                ...state,
                countries: action.countries
            }

        default:
            return state
    }
}
