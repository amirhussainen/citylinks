import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { useI18n, assetUrl } from '../i18n'
import { 
  LayoutDashboard, 
  Trash2, 
  MapPin, 
  Map, 
  BarChart3, 
  Settings, 
  ChevronRight,
  ChevronLeft,
  X,
  Menu
} from 'lucide-react'

const Sidebar = () => {
  const { sidebarCollapsed, toggleSidebar, user } = useStore()
  const { t, dir } = useI18n()
  const [mobileOpen, setMobileOpen] = useState(false)
  const rtl = dir === 'rtl'

  const normalizeRole = (role: string): 'superuser' | 'normaluser' | 'operator' => {
    if (role === 'admin' || role === 'superuser') return 'superuser'
    if (role === 'user' || role === 'normaluser') return 'normaluser'
    if (role === 'operator') return 'operator'
    return 'normaluser'
  }

  const userRole = user ? normalizeRole(user.role) : null

  const allNavigationItems = [
    {
      name: t('nav.dashboard'),
      href: '/',
      icon: LayoutDashboard,
      description: t('nav.dashboardDesc'),
      roles: ['superuser', 'normaluser', 'operator']
    },
    {
      name: t('nav.trashBins'),
      href: '/trash-bins',
      icon: Trash2,
      description: t('nav.trashBinsDesc'),
      roles: ['superuser', 'normaluser']
    },
    {
      name: t('nav.locations'),
      href: '/locations',
      icon: MapPin,
      description: t('nav.locationsDesc'),
      roles: ['superuser', 'normaluser', 'operator']
    },
    {
      name: t('nav.map'),
      href: '/map',
      icon: Map,
      description: t('nav.mapDesc'),
      roles: ['superuser', 'normaluser']
    },
    {
      name: t('nav.reports'),
      href: '/reports',
      icon: BarChart3,
      description: t('nav.reportsDesc'),
      roles: ['superuser', 'normaluser']
    },
    {
      name: t('nav.settings'),
      href: '/settings',
      icon: Settings,
      description: t('nav.settingsDesc'),
      roles: ['superuser', 'normaluser']
    }
  ]

  const navigation = userRole 
    ? allNavigationItems.filter(item => item.roles.includes(userRole))
    : []

  const roleLabel = user
    ? t(`roles.${normalizeRole(user.role)}` as 'roles.superuser')
    : ''

  const sidePos = rtl ? 'right-0 border-l' : 'left-0 border-r'
  const mobileBtnPos = rtl ? 'right-4' : 'left-4'
  const textAlign = rtl ? 'text-right' : 'text-left'

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-3 flex-1">
            <img 
              src={assetUrl('logo.png')} 
              alt="CityLinks Logo" 
              className="w-10 h-10 object-contain"
            />
            <div className={textAlign}>
              <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">{t('appName')}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('appSubtitle')}</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex justify-center">
            <img 
              src={assetUrl('logo.png')} 
              alt="CityLinks Logo" 
              className="w-8 h-8 object-contain"
            />
          </div>
        )}
        <button
          onClick={() => toggleSidebar()}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors hidden lg:block"
        >
          {sidebarCollapsed ? (
            rtl ? <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          ) : (
            rtl ? <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" /> : <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors lg:hidden z-50"
          aria-label={t('common.closeMenu')}
        >
          <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {!sidebarCollapsed && user && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-municipality-primary rounded-full flex items-center justify-center text-white font-semibold">
              {user.name.charAt(0)}
            </div>
            <div className={textAlign}>
              <p className="font-medium text-gray-900 dark:text-gray-100">{user.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{roleLabel}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="p-4 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg transition-colors group ${
                  isActive
                    ? 'bg-municipality-primary text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`
              }
              title={sidebarCollapsed ? item.description : undefined}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${sidebarCollapsed ? 'mx-auto' : ''}`} />
              {!sidebarCollapsed && (
                <div className={`flex-1 ${textAlign}`}>
                  <span className="font-medium">{item.name}</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-gray-400 dark:group-hover:text-gray-300">
                    {item.description}
                  </p>
                </div>
              )}
            </NavLink>
          )
        })}
      </nav>

      {!sidebarCollapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700 hidden lg:block">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">{t('version')}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">{t('municipalitySystem')}</p>
          </div>
        </div>
      )}
    </>
  )

  return (
    <>
      <div className={`hidden lg:block fixed top-0 h-full bg-white dark:bg-gray-800 ${sidePos} border-gray-200 dark:border-gray-700 transition-all duration-300 z-40 ${
        sidebarCollapsed ? 'w-16' : 'w-64'
      }`}>
        {sidebarContent}
      </div>

      {mobileOpen && (
        <>
          <div 
            className="lg:hidden fixed inset-0 bg-black/40 z-30"
            onClick={() => setMobileOpen(false)}
          />
          <div className={`lg:hidden fixed top-0 h-full w-64 bg-white dark:bg-gray-800 ${sidePos} border-gray-200 dark:border-gray-700 transition-all duration-300 z-40 overflow-y-auto`}>
            {sidebarContent}
          </div>
        </>
      )}

      {!mobileOpen && (
        <div className={`lg:hidden fixed ${mobileBtnPos} top-4 z-50`}>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
            aria-label={t('common.openMenu')}
          >
            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      )}
    </>
  )
}

export default Sidebar
