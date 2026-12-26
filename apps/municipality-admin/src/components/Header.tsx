import { Bell, Search, Sun, Moon, LogOut } from 'lucide-react'
import { useStore } from '../store/useStore'
import { useNavigate } from 'react-router-dom'
import { useI18n, assetUrl, LOCALE_LABELS, type Locale } from '../i18n'

const Header = () => {
  const { user, theme, setTheme, setUser } = useStore()
  const fireAlerts = useStore(state => state.fireAlerts)
  const navigate = useNavigate()
  const { t, locale, setLocale, dir } = useI18n()

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  const handleLogout = () => {
    setUser(null)
    navigate('/login')
  }

  const normalizeRole = (role: string): 'superuser' | 'normaluser' | 'operator' => {
    if (role === 'admin' || role === 'superuser') return 'superuser'
    if (role === 'user' || role === 'normaluser') return 'normaluser'
    if (role === 'operator') return 'operator'
    return 'normaluser'
  }

  const roleLabel = user ? t(`roles.${normalizeRole(user.role)}` as 'roles.superuser') : ''
  const textAlign = dir === 'rtl' ? 'text-right' : 'text-left'
  const searchIconPos = dir === 'rtl' ? 'right-3' : 'left-3'
  const searchPad = dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-3 sm:px-6 py-4">
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        <div className="hidden sm:flex items-center gap-3">
          <img 
            src={assetUrl('logo.png')} 
            alt="CityLinks Logo" 
            className="h-8 sm:h-10 w-auto object-contain"
          />
        </div>
        
        <div className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className={`absolute ${searchIconPos} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400`} />
            <input
              type="text"
              placeholder={t('header.search')}
              className={`w-full ${searchPad} py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="hidden sm:block rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-2 py-1.5 text-xs text-gray-700 dark:text-gray-200"
            aria-label={t('settings.language')}
          >
            {(Object.keys(LOCALE_LABELS) as Locale[]).map((code) => (
              <option key={code} value={code}>{LOCALE_LABELS[code]}</option>
            ))}
          </select>

          <button className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 dark:text-gray-400" />
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title={theme === 'light' ? t('header.darkMode') : t('header.lightMode')}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 dark:text-gray-400" />
            ) : (
              <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 dark:text-gray-400" />
            )}
          </button>

          <button
            onClick={() => navigate('/settings')}
            className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors hidden sm:block"
            title={fireAlerts && fireAlerts.length ? t('header.fireAlerts', { count: fireAlerts.length }) : t('header.notifications')}
          >
            <style>{`@keyframes blinkBg { 0% { background: #fff } 50% { background: #ff3b30 } 100% { background: #fff } }`}</style>
            <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 dark:text-gray-400" />
            {fireAlerts && fireAlerts.length > 0 ? (
              <span
                aria-live="polite"
                className="absolute -top-2 -right-2 rounded-full"
                style={{ width: 14, height: 14, border: '2px solid white', boxSizing: 'content-box', animation: 'blinkBg 1s steps(2,start) infinite' }}
              />
            ) : (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-municipality-accent rounded-full" />
            )}
          </button>

          <div className="hidden sm:flex items-center gap-3">
            <div className={`${textAlign} hidden md:block`}>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{roleLabel}</p>
            </div>
            <div className="w-8 h-8 bg-municipality-primary rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0)}
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors"
            title={t('header.logout')}
          >
            <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
