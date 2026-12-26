// In development we want to use relative paths so Vite dev-server proxy handles CORS.
// In production set VITE_API_URL to the backend base URL (e.g. https://api.example.com)
// Default to `/api` in development so Vite proxy can forward requests without colliding with SPA routes.
const API_URL =
  (import.meta as any)?.env?.VITE_API_URL ??
  `${(import.meta as any)?.env?.BASE_URL?.replace(/\/$/, '') || '/municipality-admin'}/api`

export interface LoginResponse {
  token: string
  user: {
    id: string
    name: string
    username: string
    role: 'superuser' | 'normaluser' | 'operator'
  }
}

/** Map known Persian (or other) backend error strings to i18n keys. */
const BACKEND_ERROR_MAP: Record<string, string> = {
  'خطا در ورود': 'api.loginFailed',
  'رمز سوپر یوزر نادرست است': 'api.invalidSuperPassword',
  'نیاز به احراز هویت': 'api.authRequired',
  'خطا در ایجاد کاربر': 'api.createUserFailed',
  'خطا در دریافت لیست کاربران': 'api.fetchUsersFailed',
  'خطا در به‌روزرسانی کاربر': 'api.updateUserFailed',
  'خطا در حذف کاربر': 'api.deleteUserFailed',
  'دسترسی غیرمجاز. لطفاً دوباره وارد شوید.': 'api.unauthorized',
  'شما دسترسی لازم برای این عملیات را ندارید.': 'api.forbidden',
  'کاربر یافت نشد.': 'api.userNotFound',
  'این نام کاربری قبلاً استفاده شده است.': 'api.usernameTaken',
  'داده‌های ارسالی نامعتبر است.': 'api.invalidData',
  'خطا در ارتباط با سرور': 'api.serverError',
  'خطا در حذف سطل': 'api.deleteBinFailed',
  'خطا در ایجاد سطل جدید': 'api.createBinFailed',
}

function toErrorKey(message: string | undefined, fallback: string): string {
  if (!message) return fallback
  if (message.startsWith('api.')) return message
  return BACKEND_ERROR_MAP[message] || message
}

export const api = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(toErrorKey(data.error, 'api.loginFailed'))
    }
    return res.json()
  },

  async verifySuperUser(password: string): Promise<boolean> {
    const res = await fetch(`${API_URL}/auth/verify-superuser`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    })
    const data = await res.json()
    if (!res.ok || !data.ok) {
      throw new Error(toErrorKey(data.error, 'api.invalidSuperPassword'))
    }
    return true
  },

  async getLocations() {
    const res = await fetch(`${API_URL}/locations`)
    if (!res.ok) throw new Error('api.fetchLocationsFailed')
    return res.json()
  },

  async getTrashBins(signal?: AbortSignal) {
    const res = await fetch(`${API_URL}/trash-bins`, { signal })
    if (!res.ok) throw new Error('api.fetchBinsFailed')
    return res.json()
  },

  async getFireAlerts() {
    const res = await fetch(`${API_URL}/trash/fire-alert`)
    if (!res.ok) throw new Error('api.fetchFireAlertsFailed')
    return res.json()
  },

  async createTrashBin(payload: {
    name: string
    locationId: string | null
    lat: number
    lng: number
    address: string
    capacity: number
    type: string
  }) {
    const res = await fetch(`${API_URL}/trash-bins`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error('api.createBinFailed')
    return res.json()
  },

  async deleteTrashBin(id: string, reason: string, superPassword: string) {
    await this.verifySuperUser(superPassword)
    const res = await fetch(`${API_URL}/trash-bins/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    })
    if (!res.ok) throw new Error('api.deleteBinFailed')
    return res.json()
  },

  getAuthToken(): string | null {
    return localStorage.getItem('auth_token')
  },

  setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token)
  },

  removeAuthToken(): void {
    localStorage.removeItem('auth_token')
  },

  async createUser(payload: {
    name: string
    username: string
    password: string
    role: 'superuser' | 'normaluser' | 'operator'
  }) {
    const token = this.getAuthToken()
    if (!token) {
      throw new Error('api.authRequired')
    }

    const res = await fetch(`${API_URL}/auth/create-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(toErrorKey(data.error, 'api.createUserFailed'))
    }
    return res.json()
  },

  async getUsers() {
    const token = this.getAuthToken()
    if (!token) {
      throw new Error('api.authRequired')
    }

    const res = await fetch(`${API_URL}/auth/users`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(toErrorKey(data.error, 'api.fetchUsersFailed'))
    }
    return res.json()
  },

  async updateUser(id: string, payload: {
    name?: string
    username?: string
    role?: 'admin' | 'user' | 'operator'
    password?: string
  }) {
    const token = this.getAuthToken()
    if (!token) {
      throw new Error('api.authRequired')
    }

    try {
      const requestBody = JSON.stringify(payload)
      const res = await fetch(`${API_URL}/auth/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: requestBody
      })

      let data: any = {}
      try {
        data = await res.json()
      } catch {
        data = { error: 'api.serverError' }
      }

      if (!res.ok) {
        let errorMessage = 'api.updateUserFailed'
        if (data.error) {
          errorMessage = toErrorKey(data.error, 'api.updateUserFailed')
        } else if (data.details) {
          errorMessage = toErrorKey(data.details, 'api.updateUserFailed')
        } else if (res.status === 401) {
          errorMessage = 'api.unauthorized'
        } else if (res.status === 403) {
          errorMessage = 'api.forbidden'
        } else if (res.status === 404) {
          errorMessage = 'api.userNotFound'
        } else if (res.status === 409) {
          errorMessage = 'api.usernameTaken'
        } else if (res.status === 400) {
          errorMessage = 'api.invalidData'
        }

        throw new Error(errorMessage)
      }
      return data
    } catch (err: any) {
      if (err instanceof Error) {
        throw err
      }
      throw new Error(err?.message || 'api.updateUserFailed')
    }
  },

  async deleteUser(id: string) {
    const token = this.getAuthToken()
    if (!token) {
      throw new Error('api.authRequired')
    }

    try {
      const res = await fetch(`${API_URL}/auth/users/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      let data: any = {}
      try {
        data = await res.json()
      } catch {
        data = { error: 'api.serverError' }
      }

      if (!res.ok) {
        let errorMessage = 'api.deleteUserFailed'
        if (data.error) {
          errorMessage = toErrorKey(data.error, 'api.deleteUserFailed')
        } else if (data.details) {
          errorMessage = toErrorKey(data.details, 'api.deleteUserFailed')
        } else if (res.status === 401) {
          errorMessage = 'api.unauthorized'
        } else if (res.status === 403) {
          errorMessage = 'api.forbidden'
        } else if (res.status === 404) {
          errorMessage = 'api.userNotFound'
        }

        throw new Error(errorMessage)
      }
      return data
    } catch (err: any) {
      if (err instanceof Error) {
        throw err
      }
      throw new Error(err?.message || 'api.deleteUserFailed')
    }
  }
}
