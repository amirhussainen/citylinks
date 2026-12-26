import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Eye, EyeOff, Lock, User, AlertCircle, CheckCircle } from 'lucide-react'
import { api } from '../services/api'
import { useI18n, LOCALE_LABELS, type Locale, assetUrl } from '../i18n'

const Login = () => {
  const navigate = useNavigate()
  const { setUser } = useStore()
  const { t, locale, setLocale, dir } = useI18n()
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const normalizeRole = (role: string): 'superuser' | 'normaluser' | 'operator' => {
    if (role === 'admin' || role === 'superuser') return 'superuser'
    if (role === 'user' || role === 'normaluser') return 'normaluser'
    if (role === 'operator') return 'operator'
    return 'normaluser'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const result = await api.login(formData.username, formData.password)
      api.setAuthToken(result.token)
      const normalizedRole = normalizeRole(result.user.role)
      setUser({
        id: result.user.id,
        name: result.user.name,
        role: normalizedRole,
        username: result.user.username
      })
      setSuccess(true)
      setIsLoading(false)

      setTimeout(() => {
        navigate('/')
      }, 800)
    } catch (err: any) {
      setError(t(err.message || 'api.loginFailed'))
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    if (error) setError('')
  }

  const iconSide = dir === 'rtl' ? 'right-0 pr-3' : 'left-0 pl-3'
  const inputPad = dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
  const passwordPad = dir === 'rtl' ? 'pr-10 pl-12' : 'pl-10 pr-12'
  const eyeSide = dir === 'rtl' ? 'left-0 pl-3' : 'right-0 pr-3'
  const textAlign = dir === 'rtl' ? 'text-right' : 'text-left'

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-0 right-0 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="flex justify-end">
          <label className="sr-only" htmlFor="login-locale">{t('login.language')}</label>
          <select
            id="login-locale"
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="rounded-lg border border-white/30 bg-white/15 px-3 py-1.5 text-sm text-white backdrop-blur-sm"
          >
            {(Object.keys(LOCALE_LABELS) as Locale[]).map((code) => (
              <option key={code} value={code} className="text-gray-900">
                {LOCALE_LABELS[code]}
              </option>
            ))}
          </select>
        </div>

        <div className="text-center">
          <div className="mx-auto w-48 h-48 bg-white rounded-full flex items-center justify-center shadow-2xl mb-6 p-6">
            <img
              src={assetUrl('logo.png')}
              alt="CityLinks Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="text-4xl font-bold text-white mb-3 drop-shadow-lg">{t('login.title')}</h2>
          <p className="text-white/90 text-lg">{t('login.subtitle')}</p>
        </div>

        <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${textAlign}`}>
                {t('login.username')}
              </label>
              <div className="relative group">
                <div className={`absolute inset-y-0 ${iconSide} flex items-center pointer-events-none`}>
                  <User className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className={`w-full ${inputPad} py-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${textAlign} bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200`}
                  placeholder={t('login.usernamePlaceholder')}
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 ${textAlign}`}>
                {t('login.password')}
              </label>
              <div className="relative group">
                <div className={`absolute inset-y-0 ${iconSide} flex items-center pointer-events-none`}>
                  <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full ${passwordPad} py-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${textAlign} bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200`}
                  placeholder={t('login.passwordPlaceholder')}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute inset-y-0 ${eyeSide} flex items-center hover:text-gray-600 dark:hover:text-gray-300 transition-colors`}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <span className="text-sm text-red-700 dark:text-red-400">{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                <span className="text-sm text-green-700 dark:text-green-400">{t('login.successRedirect')}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="rounded text-blue-500 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">{t('login.rememberMe')}</span>
              </label>
              <button
                type="button"
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
              >
                {t('login.forgotPassword')}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{t('login.signingIn')}</span>
                </>
              ) : success ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>{t('login.success')}</span>
                </>
              ) : (
                <span>{t('login.submit')}</span>
              )}
            </button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2">{t('login.demoTitle')}</h4>
            <div className={`text-xs text-blue-700 dark:text-blue-400 space-y-1 ${textAlign}`}>
              <p className="font-semibold">{t('login.superuserLabel')}</p>
              <p>{t('login.usernameLabel')} <span className="font-mono font-bold">superuser</span></p>
              <p>{t('login.passwordLabel')} <span className="font-mono font-bold">admin1405</span></p>
              <p className="mt-2 font-semibold">{t('login.adminLabel')}</p>
              <p>{t('login.usernameLabel')} <span className="font-mono font-bold">admin</span></p>
              <p>{t('login.passwordLabel')} <span className="font-mono font-bold">admin</span></p>
            </div>
          </div>
        </div>

        <div className="text-center text-white/80">
          <p className="text-sm">{t('login.footer')}</p>
        </div>
      </div>
    </div>
  )
}

export default Login
