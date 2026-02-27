import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en/translation.json'
import rw from './locales/rw/translation.json'

const STORAGE_KEY = 'eparking_lang'

type SupportedLanguage = 'en' | 'rw'

function normalizeLanguage(value: string | null | undefined): SupportedLanguage {
    if (!value) return 'en'
    const v = value.toLowerCase()
    if (v.startsWith('rw')) return 'rw'
    return 'en'
}

const initialLanguage: SupportedLanguage = normalizeLanguage(
    (typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null) ??
    (typeof navigator !== 'undefined' ? navigator.language : null),
)

void i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            rw: { translation: rw },
        },
        lng: initialLanguage,
        fallbackLng: 'en',
        supportedLngs: ['en', 'rw'],
        interpolation: { escapeValue: false },
    })

export function getAppLanguage(): SupportedLanguage {
    return normalizeLanguage(i18n.language)
}

export function setAppLanguage(lng: SupportedLanguage) {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, lng)
    void i18n.changeLanguage(lng)
}

export default i18n
