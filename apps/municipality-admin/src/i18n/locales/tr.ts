import en, { type Messages } from './en'
import type { DeepPartial } from '../types'

/** Turkish overrides; missing keys fall back to English via t(). */
const trOverrides: DeepPartial<Messages> = {
  appName: 'CityLinks',
  appSubtitle: 'Yönetim Sistemi',
  version: 'Sürüm 1.0.0',
  municipalitySystem: 'Belediye Yönetim Sistemi',
  nav: {
    dashboard: 'Panel',
    dashboardDesc: 'Sistem özeti',
    trashBins: 'Çöp Kutuları',
    trashBinsDesc: 'Çöp kutusu yönetimi',
    locations: 'Konumlar',
    locationsDesc: 'Konum ve bölge yönetimi',
    map: 'Harita ve Rota',
    mapDesc: 'Kutu haritası ve rota',
    reports: 'Raporlar',
    reportsDesc: 'Raporlar ve analitik',
    settings: 'Ayarlar',
    settingsDesc: 'Sistem ayarları',
  },
  roles: {
    superuser: 'Süper kullanıcı',
    normaluser: 'Yönetici',
    operator: 'Operatör',
    admin: 'Yönetici',
    user: 'Kullanıcı',
  },
  login: {
    title: 'Belediye Yönetim Sistemi',
    subtitle: 'Atık kutusu yönetim paneline giriş',
    username: 'Kullanıcı adı',
    usernamePlaceholder: 'Kullanıcı adını girin',
    password: 'Şifre',
    passwordPlaceholder: 'Şifreyi girin',
    rememberMe: 'Beni hatırla',
    forgotPassword: 'Şifremi unuttum?',
    submit: 'Giriş yap',
    signingIn: 'Giriş yapılıyor...',
    success: 'Giriş başarılı',
    successRedirect: 'Giriş başarılı! Yönlendiriliyor...',
    demoTitle: 'Demo bilgileri:',
    superuserLabel: 'Süper kullanıcı:',
    adminLabel: 'Sistem yöneticisi:',
    usernameLabel: 'Kullanıcı adı:',
    passwordLabel: 'Şifre:',
    footer: '© Belediye Yönetim Sistemi. Tüm hakları saklıdır.',
    language: 'Dil',
  },
  header: {
    search: 'Ara...',
    darkMode: 'Karanlık moda geç',
    lightMode: 'Aydınlık moda geç',
    notifications: 'Bildirimler',
    fireAlerts: 'Yangın uyarıları ({{count}})',
    logout: 'Çıkış yap',
  },
  dashboard: {
    title: 'Panel',
    subtitle: 'Atık kutusu yönetimi özeti',
    lastUpdate: 'Son güncelleme',
    totalBins: 'Toplam kutu',
    totalLocations: 'Toplam konum',
    overdue: 'Gecikmiş',
    maintenance: 'Bakım gerekli',
    fromLastMonth: 'geçen aya göre',
    empty: 'Boş',
    half: 'Yarı dolu',
    full: 'Dolu',
    overflow: 'Taşmış',
    general: 'Genel',
    recyclable: 'Geri dönüşüm',
    organic: 'Organik',
    hazardous: 'Tehlikeli',
  },
  settings: {
    systemTitle: 'Sistem ayarları',
    language: 'Sistem dili',
    timezone: 'Saat dilimi',
    dateFormat: 'Tarih formatı',
    measurement: 'Ölçü birimi',
  },
  common: {
    openMenu: 'Menüyü aç',
    closeMenu: 'Menüyü kapat',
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

const tr: Messages = deepMerge(en, trOverrides)
export default tr
