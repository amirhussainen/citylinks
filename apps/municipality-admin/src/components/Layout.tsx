import { Outlet } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { useI18n } from '../i18n'
import Sidebar from './Sidebar'
import Header from './Header'

const Layout = () => {
  const { sidebarCollapsed } = useStore()
  const { dir } = useI18n()
  const rtl = dir === 'rtl'

  const mainOffset = sidebarCollapsed
    ? (rtl ? 'lg:mr-16' : 'lg:ml-16')
    : (rtl ? 'lg:mr-64' : 'lg:ml-64')

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 flex-col lg:flex-row">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      
      <div className="lg:hidden">
        <Sidebar />
      </div>
      
      <div className={`flex-1 flex flex-col transition-all duration-300 w-full ${mainOffset}`}>
        <Header />
        
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
