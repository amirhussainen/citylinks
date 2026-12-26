import en, { type Messages } from './en'
import type { DeepPartial } from '../types'

/** Estonian overrides; missing keys fall back to English via t(). */
const etOverrides: DeepPartial<Messages> = {
  appName: 'CityLinks',
  appSubtitle: 'Haldussüsteem',
  version: 'Versioon 1.0.0',
  municipalitySystem: 'Omavalitsuse haldussüsteem',
  nav: {
    dashboard: 'Töölaud',
    dashboardDesc: 'Süsteemi ülevaade',
    trashBins: 'Prügikastid',
    trashBinsDesc: 'Prügikastide haldus',
    locations: 'Asukohad',
    locationsDesc: 'Asukohtade ja tsoonide haldus',
    map: 'Kaart ja marsruudid',
    mapDesc: 'Kastide kaart ja marsruudid',
    reports: 'Aruanded',
    reportsDesc: 'Aruanded ja analüütika',
    settings: 'Seaded',
    settingsDesc: 'Süsteemi seaded',
  },
  roles: {
    superuser: 'Superadmin',
    normaluser: 'Admin',
    operator: 'Operaator',
    admin: 'Admin',
    user: 'Kasutaja',
  },
  login: {
    title: 'Omavalitsuse haldussüsteem',
    subtitle: 'Logi sisse prügikastide adminpaneeli',
    username: 'Kasutajanimi',
    usernamePlaceholder: 'Sisesta kasutajanimi',
    password: 'Parool',
    passwordPlaceholder: 'Sisesta parool',
    rememberMe: 'Jäta mind meelde',
    forgotPassword: 'Unustasid parooli?',
    submit: 'Logi sisse',
    signingIn: 'Sisselogimine...',
    success: 'Sisselogimine õnnestus',
    successRedirect: 'Sisselogitud! Suunamine...',
    demoTitle: 'Demo andmed:',
    superuserLabel: 'Superadmin:',
    adminLabel: 'Süsteemi admin:',
    usernameLabel: 'Kasutajanimi:',
    passwordLabel: 'Parool:',
    footer: '© Omavalitsuse haldussüsteem. Kõik õigused kaitstud.',
    language: 'Keel',
  },
  header: {
    search: 'Otsi...',
    darkMode: 'Lülita tumedale režiimile',
    lightMode: 'Lülita heledale režiimile',
    notifications: 'Teavitused',
    fireAlerts: 'Tulekahjuhäired ({{count}})',
    logout: 'Logi välja',
  },
  dashboard: {
    title: 'Töölaud',
    subtitle: 'Prügikastide halduse ülevaade',
    lastUpdate: 'Viimati uuendatud',
    totalBins: 'Kaste kokku',
    totalLocations: 'Asukohti kokku',
    overdue: 'Tähtaja ületanud',
    maintenance: 'Vajab hooldust',
    fromLastMonth: 'eelmisest kuust',
    empty: 'Tühi',
    half: 'Pooltäis',
    full: 'Täis',
    overflow: 'Ületäitunud',
    general: 'Üldine',
    recyclable: 'Taaskasutatav',
    organic: 'Orgaaniline',
    hazardous: 'Ohtlik',
  },
  settings: {
    systemTitle: 'Süsteemi seaded',
    language: 'Süsteemi keel',
    timezone: 'Ajavöönd',
    dateFormat: 'Kuupäeva formaat',
    measurement: 'Mõõtühik',
  },
  common: {
    openMenu: 'Ava menüü',
    closeMenu: 'Sulge menüü',
  },
}

function deepMerge<T>(base: T, override: DeepPartial<T>): T {
  if (!override) return base
  const result: any = Array.isArray(base) ? [...(base as any)] : { ...(base as any) }
  for (const key of Object.keys(override as object) as (keyof T)[]) {
    const ov = (override as any)[key]
    const bv = (base as any)[key]
    if (ov && typeof ov === 'object' && !Array.isArray(ov) && bv && typeof bv === 'object') {
      result[key] = deepMerge(bv, ov)
    } else if (ov !== undefined) {
      result[key] = ov
    }
  }
  return result
}

const et: Messages = deepMerge(en, etOverrides)
export default et
