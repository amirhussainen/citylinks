import { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { api } from '../services/api'
import { useI18n, LOCALE_LABELS, type Locale } from '../i18n'
import { 
  User, 
  Bell, 
  Shield, 
  Database, 
  Globe, 
  Palette,
  Save,
  Key,
  Building2,
  Users,
  Plus,
  X,
  AlertCircle,
  CheckCircle
} from 'lucide-react'

const Settings = () => {
  const { t, locale, setLocale, dir, dateLocale } = useI18n()
  const textAlign = dir === 'rtl' ? 'text-right' : 'text-left'
  const { user, theme, setTheme } = useStore()
  const [activeTab, setActiveTab] = useState('profile')
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    maintenance: true,
    overflow: true,
    daily: false
  })
  const fireAlerts = useStore(state => state.fireAlerts)
  const setFireAlerts = useStore(state => state.setFireAlerts)

  // Normalize role from old to new format
  const normalizeRole = (role: string): 'superuser' | 'normaluser' | 'operator' => {
    if (role === 'admin' || role === 'superuser') return 'superuser'
    if (role === 'user' || role === 'normaluser') return 'normaluser'
    if (role === 'operator') return 'operator'
    return 'normaluser' // default
  }

  // Check if current user is superuser (support both old and new roles)
  const isSuperUser = user ? (normalizeRole(user.role) === 'superuser') : false

  const tabs = [
    { id: 'profile', name: t('settings.tabs.profile'), icon: User },
    { id: 'notifications', name: t('settings.tabs.notifications'), icon: Bell },
    { id: 'security', name: t('settings.tabs.security'), icon: Shield },
    ...(isSuperUser ? [{ id: 'users', name: t('settings.tabs.users'), icon: Users }] : []),
    { id: 'system', name: t('settings.tabs.system'), icon: Database },
    { id: 'appearance', name: t('settings.tabs.appearance'), icon: Palette }
  ]

  // User management state (only for superuser)
  const [users, setUsers] = useState<any[]>([])
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false)
  const [newUserName, setNewUserName] = useState('')
  const [newUserUsername, setNewUserUsername] = useState('')
  const [newUserPassword, setNewUserPassword] = useState('')
  const [newUserRole, setNewUserRole] = useState<'superuser' | 'normaluser' | 'operator'>('normaluser')
  const [createUserError, setCreateUserError] = useState('')
  const [createUserSuccess, setCreateUserSuccess] = useState(false)
  const [isLoadingUsers, setIsLoadingUsers] = useState(false)
  const [loadUsersError, setLoadUsersError] = useState('')
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [editUserName, setEditUserName] = useState('')
  const [editUserUsername, setEditUserUsername] = useState('')
  const [editUserRole, setEditUserRole] = useState<'superuser' | 'normaluser' | 'operator'>('normaluser')
  const [editUserPassword, setEditUserPassword] = useState('')
  const [updateUserError, setUpdateUserError] = useState('')
  const [updateUserSuccess, setUpdateUserSuccess] = useState(false)

  // Load users when superuser opens users tab
  useEffect(() => {
    if (activeTab === 'users' && isSuperUser) {
      // Check if token exists
      const token = api.getAuthToken()
      if (!token) {
        setLoadUsersError('settings.errors.authRequired')
        return
      }
      loadUsers()
    }
  }, [activeTab, isSuperUser])

  const loadUsers = async () => {
    setIsLoadingUsers(true)
    setLoadUsersError('')
    try {
      const usersList = await api.getUsers()
      setUsers(usersList)
      console.log('Users loaded:', usersList)
    } catch (err: any) {
      console.error('Failed to load users:', err)
      setLoadUsersError(err.message || 'api.fetchUsersFailed')
    } finally {
      setIsLoadingUsers(false)
    }
  }

  const handleEditUser = (user: any) => {
    setEditingUserId(user.id)
    setEditUserName(user.name)
    setEditUserUsername(user.username)
    // Ensure role is valid
    const validRole = ['superuser', 'normaluser', 'operator'].includes(user.role) 
      ? user.role 
      : 'normaluser'
    setEditUserRole(validRole as 'superuser' | 'normaluser' | 'operator')
    setEditUserPassword('')
    setUpdateUserError('')
    setUpdateUserSuccess(false)
  }


  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUserId) return

    setUpdateUserError('')
    setUpdateUserSuccess(false)

    // Validate required fields
    const trimmedName = editUserName.trim()
    const trimmedUsername = editUserUsername.trim()

    if (!trimmedName || trimmedName.length === 0) {
      setUpdateUserError('settings.errors.nameRequired')
      return
    }

    if (trimmedName.length < 2) {
      setUpdateUserError('settings.errors.nameMin')
      return
    }

    if (!trimmedUsername || trimmedUsername.length === 0) {
      setUpdateUserError('settings.errors.usernameRequired')
      return
    }

    if (trimmedUsername.length < 3) {
      setUpdateUserError('settings.errors.usernameMin')
      return
    }

    // Validate password if provided
    if (editUserPassword && editUserPassword.length > 0) {
      if (editUserPassword.length < 6) {
        setUpdateUserError('settings.errors.passwordMin')
        return
      }
    }

    // Validate role - ensure it's a valid value
    const validRoles = ['superuser', 'normaluser', 'operator']
    if (!editUserRole || !validRoles.includes(editUserRole)) {
      console.error('Invalid role in state:', editUserRole, 'Type:', typeof editUserRole)
      setUpdateUserError('settings.errors.invalidRole')
      return
    }

    try {
      // Normalize role to ensure it's valid
      const normalizedRole = String(editUserRole).toLowerCase().trim()
      if (!validRoles.includes(normalizedRole)) {
        console.error('Role normalization failed:', editUserRole, '->', normalizedRole)
        setUpdateUserError('settings.errors.invalidRoleShort')
        return
      }

      const updateData: any = {
        name: trimmedName,
        username: trimmedUsername
      }
      
      // Only add role if it's valid
      if (normalizedRole && validRoles.includes(normalizedRole)) {
        updateData.role = normalizedRole
      } else {
        console.error('Role is invalid, not including in update:', normalizedRole)
        setUpdateUserError('settings.errors.invalidRoleShort')
        return
      }
      
      // Only update password if provided
      if (editUserPassword && editUserPassword.length > 0) {
        updateData.password = editUserPassword
      }

      console.log('Sending update request:', { userId: editingUserId, updateData })
      console.log('Role value:', normalizedRole, 'Type:', typeof normalizedRole, 'Original:', editUserRole)
      console.log('UpdateData keys:', Object.keys(updateData))
      await api.updateUser(editingUserId, updateData)
      
      setUpdateUserSuccess(true)
      setUpdateUserError('')
      
      // Reload users list
      await loadUsers()
      
      // Clear form and close modal after 2 seconds
      setTimeout(() => {
        setEditingUserId(null)
        setEditUserName('')
        setEditUserUsername('')
        setEditUserRole('normaluser')
        setEditUserPassword('')
        setUpdateUserSuccess(false)
        setUpdateUserError('')
      }, 2000)
    } catch (err: any) {
      console.error('Update user error:', err)
      const errorMessage = err?.message || err?.toString() || 'api.updateUserFailed'
      setUpdateUserError(errorMessage)
      setUpdateUserSuccess(false)
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateUserError('')
    setCreateUserSuccess(false)

    try {
      await api.createUser({
        name: newUserName,
        username: newUserUsername,
        password: newUserPassword,
        role: newUserRole
      })
      
      setCreateUserSuccess(true)
      setNewUserName('')
      setNewUserUsername('')
      setNewUserPassword('')
      setNewUserRole('normaluser')
      
      // Reload users list
      await loadUsers()
      
      setTimeout(() => {
        setIsCreateUserModalOpen(false)
        setCreateUserSuccess(false)
      }, 2000)
    } catch (err: any) {
      setCreateUserError(err.message || 'api.createUserFailed')
    }
  }

  const handleSave = () => {
    // Mock save functionality
    alert(t('settings.savedAlert'))
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('settings.title')}</h1>
          <p className="text-gray-600">{t('settings.subtitle')}</p>
        </div>
        <button 
          onClick={handleSave}
          className="bg-municipality-primary hover:bg-municipality-primary/90 text-white px-4 py-2 rounded-lg flex items-center space-x-2 space-x-reverse"
        >
          <Save className="w-4 h-4" />
          <span>{t('settings.saveSettings')}</span>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 space-x-reverse px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 space-x-reverse ${
                    activeTab === tab.id
                      ? 'border-municipality-primary text-municipality-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">{t('settings.profileTitle')}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.fullName')}</label>
                  <input
                    type="text"
                    defaultValue={user?.name || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.username')}</label>
                  <input
                    type="text"
                    defaultValue={user?.username || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.role')}</label>
                  <input
                    type="text"
                    defaultValue={user?.role || ''}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.phone')}</label>
                  <input
                    type="tel"
                    placeholder={t('settings.phonePlaceholder')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">{t('settings.notificationsTitle')}</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{t('settings.emailNotif')}</h4>
                    <p className="text-sm text-gray-600">{t('settings.emailNotifDesc')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.email}
                      onChange={(e) => setNotifications({...notifications, email: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-municipality-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-municipality-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{t('settings.browserNotif')}</h4>
                    <p className="text-sm text-gray-600">{t('settings.browserNotifDesc')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.push}
                      onChange={(e) => setNotifications({...notifications, push: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-municipality-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-municipality-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{t('settings.maintenanceNotif')}</h4>
                    <p className="text-sm text-gray-600">{t('settings.maintenanceNotifDesc')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.maintenance}
                      onChange={(e) => setNotifications({...notifications, maintenance: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-municipality-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-municipality-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{t('settings.overflowNotif')}</h4>
                    <p className="text-sm text-gray-600">{t('settings.overflowNotifDesc')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.overflow}
                      onChange={(e) => setNotifications({...notifications, overflow: e.target.checked})}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-municipality-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-municipality-primary"></div>
                  </label>
                </div>
              </div>

              {/* Fire Alerts list (from store) */}
              <div className="mt-6">
                <h4 className="text-md font-medium text-gray-900 mb-2">{t('settings.fireAlarmsTitle')}</h4>
                {fireAlerts.length === 0 ? (
                  <div className="text-sm text-gray-500">{t('settings.noFireAlarms')}</div>
                ) : (
                  <div className="space-y-3">
                    {fireAlerts.map(f => {
                      const muted = f.mutedUntil && f.mutedUntil > Date.now()
                      const remaining = muted ? Math.max(0, Math.round((f.mutedUntil! - Date.now())/1000)) : 0
                      return (
                        <div key={f.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium">{f.name || t('settings.defaultBinName')}</div>
                            <div className="text-xs text-gray-500">{muted ? t('settings.soundMutedUntil', { time: `${Math.floor(remaining/60)}:${(remaining%60).toString().padStart(2,'0')}` }) : t('settings.soundActive')}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            {muted ? (
                              <button
                                onClick={() => {
                                  // unmute immediately
                                  setFireAlerts(fireAlerts.map(p => p.id === f.id ? { ...p, mutedUntil: 0 } : p))
                                }}
                                className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-sm"
                              >{t('settings.unmute')}</button>
                            ) : (
                              <span className="text-sm text-gray-600">{t('common.active')}</span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">{t('settings.securityTitle')}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.currentPassword')}</label>
                  <input
                    type="password"
                    placeholder={t('settings.currentPasswordPlaceholder')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.newPassword')}</label>
                  <input
                    type="password"
                    placeholder={t('settings.newPasswordPlaceholder')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.confirmPassword')}</label>
                  <input
                    type="password"
                    placeholder={t('settings.confirmPasswordPlaceholder')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  />
                </div>

                <div className="pt-4">
                  <button className="bg-municipality-primary hover:bg-municipality-primary/90 text-white px-4 py-2 rounded-lg">
                    {t('settings.changePassword')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* System Tab */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">{t('settings.systemTitle')}</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('settings.language')}</label>
                    <select
                      value={locale}
                      onChange={(e) => setLocale(e.target.value as Locale)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    >
                      {(Object.keys(LOCALE_LABELS) as Locale[]).map((code) => (
                        <option key={code} value={code}>{LOCALE_LABELS[code]}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.timezone')}</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent">
                      <option value="Asia/Tehran">{t('settings.timezoneTehran')}</option>
                      <option value="UTC">UTC</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.dateFormat')}</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent">
                      <option value="fa-IR">{t('settings.dateFormatFa')}</option>
                      <option value="en-US">{t('settings.dateFormatEn')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.measurement')}</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent">
                      <option value="metric">{t('settings.metric')}</option>
                      <option value="imperial">{t('settings.imperial')}</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Users Management Tab (Superuser only) */}
          {activeTab === 'users' && isSuperUser && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">{t('settings.usersTitle')}</h3>
                <button
                  onClick={() => setIsCreateUserModalOpen(true)}
                  className="bg-municipality-primary hover:bg-municipality-primary/90 text-white px-4 py-2 rounded-lg flex items-center space-x-2 space-x-reverse"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('settings.addUser')}</span>
                </button>
              </div>

              {loadUsersError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
                  <AlertCircle className="w-5 h-5" />
                  <div>
                    <p className="font-medium">{t('settings.loadUsersErrorTitle')}</p>
                    <p className="text-sm">{t(loadUsersError)}</p>
                    <button
                      onClick={loadUsers}
                      className="mt-2 text-sm underline hover:no-underline"
                    >
                      {t('settings.retry')}
                    </button>
                  </div>
                </div>
              )}

              {isLoadingUsers ? (
                <div className="text-center py-8 text-gray-500">{t('common.loading')}</div>
              ) : users.length === 0 && !loadUsersError ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p>{t('settings.noUsers')}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('settings.colName')}</th>
                        <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('settings.colUsername')}</th>
                        <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('settings.colRole')}</th>
                        <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('settings.colCreated')}</th>
                        <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('settings.colActions')}</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.username}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              u.role === 'superuser' ? 'bg-purple-100 text-purple-800' :
                              u.role === 'normaluser' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {u.role === 'superuser' ? t('roles.superuser') : u.role === 'normaluser' ? t('settings.roleNormal') : t('roles.operator')}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(u.createdAt).toLocaleDateString('fa-IR')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <button
                              onClick={() => handleEditUser(u)}
                              className="text-blue-600 hover:text-blue-900 font-medium"
                            >
                              {t('common.edit')}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Edit User Modal */}
              {editingUserId && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900">{t('settings.editUser')}</h3>
                      <button
                        onClick={() => {
                          setEditingUserId(null)
                          setUpdateUserError('')
                          setUpdateUserSuccess(false)
                        }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
                      {updateUserError && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
                          <AlertCircle className="w-5 h-5" />
                          <span>{t(updateUserError)}</span>
                        </div>
                      )}

                      {updateUserSuccess && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
                          <CheckCircle className="w-5 h-5" />
                          <span>{t('settings.userUpdated')}</span>
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.fullName')}</label>
                        <input
                          type="text"
                          value={editUserName}
                          onChange={(e) => setEditUserName(e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.username')}</label>
                        <input
                          type="text"
                          value={editUserUsername}
                          onChange={(e) => setEditUserUsername(e.target.value)}
                          required
                          minLength={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.role')}</label>
                        <select
                          value={editUserRole || 'normaluser'}
                          onChange={(e) => {
                            const newRole = e.target.value as 'superuser' | 'normaluser' | 'operator'
                            if (['superuser', 'normaluser', 'operator'].includes(newRole)) {
                              setEditUserRole(newRole)
                            } else {
                              console.error('Invalid role selected:', newRole)
                              setEditUserRole('normaluser')
                            }
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        >
                          <option value="operator">{t('roles.operator')}</option>
                          <option value="normaluser">{t('settings.roleNormal')}</option>
                          <option value="superuser">{t('roles.superuser')}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.newPasswordOptional')}</label>
                        <input
                          type="password"
                          value={editUserPassword}
                          onChange={(e) => setEditUserPassword(e.target.value)}
                          placeholder={t('settings.passwordChangePlaceholder')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        />
                        <p className="text-xs text-gray-500 mt-1">{t('settings.passwordChangeHint')}</p>
                      </div>

                      <div className="flex space-x-3 space-x-reverse pt-4">
                        <button
                          type="submit"
                          className="flex-1 bg-municipality-primary hover:bg-municipality-primary/90 text-white px-4 py-2 rounded-lg"
                        >
                          {t('common.saveChanges')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUserId(null)
                            setUpdateUserError('')
                            setUpdateUserSuccess(false)
                          }}
                          className="flex-1 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium px-4 py-2 rounded-lg transition-colors"
                        >
                          {t('common.cancel')}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Create User Modal */}
              {isCreateUserModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900">{t('settings.createUserTitle')}</h3>
                      <button
                        onClick={() => {
                          setIsCreateUserModalOpen(false)
                          setCreateUserError('')
                          setCreateUserSuccess(false)
                        }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <form onSubmit={handleCreateUser} className="p-6 space-y-4">
                      {createUserError && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
                          <AlertCircle className="w-5 h-5" />
                          <span>{t(createUserError)}</span>
                        </div>
                      )}

                      {createUserSuccess && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center space-x-2 space-x-reverse">
                          <CheckCircle className="w-5 h-5" />
                          <span>{t('settings.userCreated')}</span>
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.fullName')}</label>
                        <input
                          type="text"
                          value={newUserName}
                          onChange={(e) => setNewUserName(e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.username')}</label>
                        <input
                          type="text"
                          value={newUserUsername}
                          onChange={(e) => setNewUserUsername(e.target.value)}
                          required
                          minLength={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.password')}</label>
                        <input
                          type="password"
                          value={newUserPassword}
                          onChange={(e) => setNewUserPassword(e.target.value)}
                          required
                          minLength={6}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.role')}</label>
                        <select
                          value={newUserRole}
                          onChange={(e) => setNewUserRole(e.target.value as 'superuser' | 'normaluser' | 'operator')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                        >
                          <option value="operator">{t('roles.operator')}</option>
                          <option value="normaluser">{t('settings.roleNormal')}</option>
                          <option value="superuser">{t('roles.superuser')}</option>
                        </select>
                      </div>

                      <div className="flex space-x-3 space-x-reverse pt-4">
                        <button
                          type="submit"
                          className="flex-1 bg-municipality-primary hover:bg-municipality-primary/90 text-white px-4 py-2 rounded-lg"
                        >
                          {t('settings.createUser')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCreateUserModalOpen(false)
                            setCreateUserError('')
                            setCreateUserSuccess(false)
                          }}
                          className="flex-1 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium px-4 py-2 rounded-lg transition-colors"
                        >
                          {t('common.cancel')}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">{t('settings.appearanceTitle')}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.theme')}</label>
                  <div className="flex space-x-4 space-x-reverse">
                    <label className="flex items-center space-x-2 space-x-reverse">
                      <input
                        type="radio"
                        name="theme"
                        value="light"
                        checked={theme === 'light'}
                        onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                        className="text-municipality-primary focus:ring-municipality-primary"
                      />
                      <span>{t('settings.themeLight')}</span>
                    </label>
                    <label className="flex items-center space-x-2 space-x-reverse">
                      <input
                        type="radio"
                        name="theme"
                        value="dark"
                        checked={theme === 'dark'}
                        onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                        className="text-municipality-primary focus:ring-municipality-primary"
                      />
                      <span>{t('settings.themeDark')}</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.fontSize')}</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent">
                    <option value="small">{t('settings.fontSmall')}</option>
                    <option value="medium">{t('settings.fontMedium')}</option>
                    <option value="large">{t('settings.fontLarge')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('settings.uiDensity')}</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent">
                    <option value="compact">{t('settings.densityCompact')}</option>
                    <option value="comfortable">{t('settings.densityComfortable')}</option>
                    <option value="spacious">{t('settings.densitySpacious')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Settings
