import { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { api } from '../services/api'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react'
import { useI18n } from '../i18n'

const TrashBins = () => {
  const { trashBins, locations, addTrashBin, updateTrashBin, updateLocation, removeTrashBin, user, setTrashBins } = useStore()
  const { t, dateLocale, dir } = useI18n()
  const textAlign = dir === 'rtl' ? 'text-right' : 'text-left'
  const searchIconPos = dir === 'rtl' ? 'right-3' : 'left-3'
  const searchPad = dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
  
  // Normalize role from old to new format
  const normalizeRole = (role: string): 'superuser' | 'normaluser' | 'operator' => {
    if (role === 'admin' || role === 'superuser') return 'superuser'
    if (role === 'user' || role === 'normaluser') return 'normaluser'
    if (role === 'operator') return 'operator'
    return 'normaluser' // default
  }
  
  // Users who can add/edit/delete trash bins: superuser and normaluser
  const canManageBins = user ? (normalizeRole(user.role) === 'superuser' || normalizeRole(user.role) === 'normaluser') : false
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newBinName, setNewBinName] = useState('')
  const [newLocationId, setNewLocationId] = useState('')
  const [newCapacity, setNewCapacity] = useState('120')
  const [newType, setNewType] = useState<'general' | 'recyclable' | 'organic' | 'hazardous'>('general')
  const [newAddress, setNewAddress] = useState('')
  const [newLat, setNewLat] = useState<number | null>(null)
  const [newLng, setNewLng] = useState<number | null>(null)
  const [viewBinId, setViewBinId] = useState<string | null>(null)
  const [editBinId, setEditBinId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editLocationId, setEditLocationId] = useState('')
  const [editCapacity, setEditCapacity] = useState('')
  const [editType, setEditType] = useState<'general' | 'recyclable' | 'organic' | 'hazardous'>('general')
  const [editAddress, setEditAddress] = useState('')
  const [deleteBinId, setDeleteBinId] = useState<string | null>(null)
  const [deleteReason, setDeleteReason] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'empty': return 'bg-green-100 text-green-800'
      case 'half': return 'bg-yellow-100 text-yellow-800'
      case 'full': return 'bg-red-100 text-red-800'
      case 'overflow': return 'bg-red-200 text-red-900'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'empty': return t('trashBins.status.empty')
      case 'half': return t('trashBins.status.half')
      case 'full': return t('trashBins.status.full')
      case 'overflow': return t('trashBins.status.overflow')
      default: return t('trashBins.status.unknown')
    }
  }

  // Compute a deterministic display percentage for a bin based on its status.
  // - 'full' => 100
  // - 'half' => 50
  // - 'empty' => deterministic value between 10 and 25 (based on id hash)
  // - 'overflow' => 100
  const getDisplayLevelPercent = (bin: any) => {
    if (!bin) return 0
    switch (bin.status) {
      case 'full':
        return 100
      case 'half':
        return 50
      case 'overflow':
        return 100
      case 'empty': {
        // deterministic pseudo-random between 10 and 25 using id
        const id = String(bin.id || '')
        let hash = 0
        for (let i = 0; i < id.length; i++) {
          hash = ((hash << 5) - hash) + id.charCodeAt(i)
          hash = hash & hash
        }
        const min = 10
        const max = 25
        const v = Math.abs(hash) % (max - min + 1)
        return min + v
      }
      default:
        // fallback to actual ratio if available
        if (bin.capacity && bin.currentLevel !== undefined) {
          return Math.round(Math.min((bin.currentLevel / bin.capacity) * 100, 100))
        }
        return 0
    }
  }

  const getTypeText = (type: string) => {
    switch (type) {
      case 'general': return t('trashBins.types.general')
      case 'recyclable': return t('trashBins.types.recyclable')
      case 'organic': return t('trashBins.types.organic')
      case 'hazardous': return t('trashBins.types.hazardous')
      default: return t('trashBins.types.unknown')
    }
  }

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const selectedLocation = locations.find(loc => loc.id === newLocationId)
    if (!selectedLocation) {
      alert(t('trashBins.selectLocationAlert'))
      return
    }

    const id = Date.now().toString()
    const capacityNumber = Number(newCapacity) || 0
    const now = new Date()
    const nextEmpty = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)

    const lat = newLat ?? selectedLocation.coordinates.lat
    const lng = newLng ?? selectedLocation.coordinates.lng

    addTrashBin({
      id,
      name: newBinName || t('trashBins.unnamedBin'),
      location: {
        lat,
        lng,
        address: newAddress || selectedLocation.address
      },
      capacity: capacityNumber > 0 ? capacityNumber : 120,
      currentLevel: 0,
      status: 'empty',
      lastEmptied: now,
      nextEmptyDate: nextEmpty,
      type: newType,
      maintenanceRequired: false
    })

    // پیوند دادن سطل به مکان انتخاب‌شده
    updateLocation(selectedLocation.id, {
      trashBins: [...selectedLocation.trashBins, id]
    })

    setIsAddModalOpen(false)
    setNewBinName('')
    setNewLocationId('')
    setNewCapacity('120')
    setNewType('general')
    setNewAddress('')
    setNewLat(null)
    setNewLng(null)
  }

  const openEditModal = (binId: string) => {
    const bin = trashBins.find(b => b.id === binId)
    if (!bin) return

    // پیدا کردن مکان مربوطه بر اساس نزدیک‌ترین مختصات
    const relatedLocation = locations.find(loc =>
      loc.trashBins.includes(bin.id)
    )

    setEditBinId(bin.id)
    setEditName(bin.name)
    setEditCapacity(String(bin.capacity))
    setEditType(bin.type)
    setEditAddress(bin.location.address)
    setEditLocationId(relatedLocation ? relatedLocation.id : '')
  }

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editBinId) return

    updateTrashBin(editBinId, {
      name: editName || t('trashBins.unnamedBin'),
      capacity: Number(editCapacity) || 120,
      type: editType,
      location: {
        lat: trashBins.find(b => b.id === editBinId)?.location.lat || 0,
        lng: trashBins.find(b => b.id === editBinId)?.location.lng || 0,
        address: editAddress
      }
    })

    // اگر مکان عوض شده باشد، آرایه trashBins مکان‌ها را به‌روز می‌کنیم
    const previousLocations = locations.filter(loc => loc.trashBins.includes(editBinId))
    previousLocations.forEach(loc => {
      updateLocation(loc.id, {
        trashBins: loc.trashBins.filter(id => id !== editBinId)
      })
    })

    if (editLocationId) {
      const newLoc = locations.find(loc => loc.id === editLocationId)
      if (newLoc) {
        updateLocation(newLoc.id, {
          trashBins: [...newLoc.trashBins, editBinId]
        })
      }
    }

    setEditBinId(null)
  }

  const filteredBins = trashBins.filter(bin => {
    const matchesSearch = bin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bin.location.address.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || bin.status === statusFilter
    const matchesType = typeFilter === 'all' || bin.type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  const handleDelete = (id: string) => {
    setDeleteBinId(id)
    setDeleteReason('')
    setDeletePassword('')
    setDeleteError('')
  }

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!deleteBinId) return

    if (!deleteReason.trim()) {
      setDeleteError('trashBins.deleteReasonRequired')
      return
    }

    try {
      const id = deleteBinId

      // اول سمت سرور رمز سوپر یوزر و سپس حذف در دیتابیس
      await api.deleteTrashBin(id, deleteReason, deletePassword)

      // بعد، state فرانت‌اند را به‌روز می‌کنیم
      removeTrashBin(id)
      locations.forEach(location => {
        if (location.trashBins.includes(id)) {
          updateLocation(location.id, {
            trashBins: location.trashBins.filter(binId => binId !== id)
          })
        }
      })

      setDeleteBinId(null)
      setDeleteReason('')
      setDeletePassword('')
      setDeleteError('')
    } catch (err: any) {
      setDeleteError(err.message || 'api.deleteBinFailed')
    }
  }

  // Fetch latest trash bins from server every 5 minutes and update store
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal

    const fetchBins = async () => {
      console.debug('[TrashBins] fetching trash bins via api.getTrashBins')
      try {
        const data = await api.getTrashBins(signal)
        if (Array.isArray(data)) {
          // Normalize incoming data: ensure numeric fields and keep dates as-is (ISO strings or timestamps are fine)
          const normalized = data.map((item: any) => ({
            id: String(item.id),
            name: item.name || t('trashBins.unnamedBin'),
            location: {
              lat: Number(item.location?.lat) || 0,
              lng: Number(item.location?.lng) || 0,
              address: item.location?.address || ''
            },
            capacity: Number(item.capacity) || 120,
            currentLevel: Number(item.currentLevel) || 0,
            status: item.status || 'empty',
            lastEmptied: item.lastEmptied || item.last_emptied || null,
            nextEmptyDate: item.nextEmptyDate || item.next_empty_date || null,
            type: item.type || 'general',
            maintenanceRequired: Boolean(item.maintenanceRequired)
          }))
          console.debug('[TrashBins] fetched', normalized.length, 'items')
          // Update persistent store
          setTrashBins(normalized)
        } else {
          console.warn('[TrashBins] Unexpected response format from api.getTrashBins', data)
        }
      } catch (err: any) {
        if (err.name === 'AbortError') return
        console.error('[TrashBins] Error fetching trash bins:', err)
      }
    }

    // initial fetch
    fetchBins()

    // poll every 30 seconds
    const intervalId = window.setInterval(fetchBins, 30 * 1000)

    return () => {
      controller.abort()
      clearInterval(intervalId)
    }
  }, [setTrashBins])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('trashBins.title')}</h1>
          <p className="text-sm sm:text-base text-gray-600">{t('trashBins.subtitle')}</p>
        </div>
        {canManageBins && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="w-full sm:w-auto bg-municipality-primary hover:bg-municipality-primary/90 text-white px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center sm:justify-start space-x-2 space-x-reverse text-sm sm:text-base"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{t('trashBins.addNew')}</span>
          </button>
        )}
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 border border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
          {/* Search */}
          <div className="relative">
            <Search className={`absolute ${searchIconPos} top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400`} />
            <input
              type="text"
              placeholder={t('trashBins.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full ${searchPad} py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent ${textAlign}`}
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
          >
            <option value="all">{t('trashBins.allStatuses')}</option>
            <option value="empty">{t('trashBins.status.empty')}</option>
            <option value="half">{t('trashBins.status.half')}</option>
            <option value="full">{t('trashBins.status.full')}</option>
            <option value="overflow">{t('trashBins.status.overflow')}</option>
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
          >
            <option value="all">{t('trashBins.allTypes')}</option>
            <option value="general">{t('trashBins.types.general')}</option>
            <option value="recyclable">{t('trashBins.types.recyclable')}</option>
            <option value="organic">{t('trashBins.types.organic')}</option>
            <option value="hazardous">{t('trashBins.types.hazardous')}</option>
          </select>

          {/* Results Count */}
          <div className="flex items-center justify-center px-4 py-2 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-600">
              {t('trashBins.resultsCount', { filtered: filteredBins.length, total: trashBins.length })}
            </span>
          </div>
        </div>
      </div>

      {/* Trash Bins Table - Desktop */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('trashBins.colBin')}
                </th>
                <th className="px-4 sm:px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('trashBins.colLocation')}
                </th>
                <th className="px-4 sm:px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('trashBins.colStatus')}
                </th>
                <th className="px-4 sm:px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('trashBins.colType')}
                </th>
                <th className="px-4 sm:px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('trashBins.colFillLevel')}
                </th>
                <th className="px-4 sm:px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('trashBins.colNextEmpty')}
                </th>
                <th className="px-4 sm:px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('trashBins.colActions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBins.map((bin) => (
                <tr key={bin.id} className="hover:bg-gray-50">
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{bin.name}</div>
                      <div className="text-xs sm:text-sm text-gray-500">{t('trashBins.capacityLabel', { capacity: bin.capacity })}</div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{bin.location.address}</div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(bin.status)}`}>
                      {getStatusText(bin.status)}
                    </span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{getTypeText(bin.type)}</div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      {(() => {
                        const pct = getDisplayLevelPercent(bin)
                        const colorClass = pct > 80 ? 'bg-red-500' : pct > 50 ? 'bg-yellow-500' : 'bg-green-500'
                        return (
                          <>
                            <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${colorClass}`}
                                style={{ width: `${Math.min(pct, 100)}%` }}
                              ></div>
                            </div>
                            <span className="text-xs sm:text-sm text-gray-600 min-w-[2rem]">{Math.round(pct)}%</span>
                          </>
                        )
                      })()}
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-1 sm:space-x-2 space-x-reverse">
                      {new Date(bin.nextEmptyDate) < new Date() ? (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      ) : (
                        <Clock className="w-4 h-4 text-gray-400" />
                      )}
                      <span className={`text-xs sm:text-sm ${
                        new Date(bin.nextEmptyDate) < new Date() ? 'text-red-600 font-medium' : 'text-gray-900'
                      }`}>
                        {new Date(bin.nextEmptyDate).toLocaleDateString(dateLocale)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-1 sm:space-x-2 space-x-reverse">
                      <button
                        onClick={() => setViewBinId(bin.id)}
                        className="text-blue-600 hover:text-blue-900 p-1"
                        title={t('trashBins.viewDetails')}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {canManageBins && (
                        <>
                          <button
                            onClick={() => openEditModal(bin.id)}
                            className="text-green-600 hover:text-green-900 p-1"
                            title={t('trashBins.edit')}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(bin.id)}
                            className="text-red-600 hover:text-red-900 p-1"
                            title={t('trashBins.delete')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Trash Bins Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {filteredBins.length > 0 ? (
          filteredBins.map((bin) => (
            <div key={bin.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-4">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{bin.name}</h3>
                  <p className="text-xs text-gray-500">{t('trashBins.capacityLabel', { capacity: bin.capacity })}</p>
                </div>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(bin.status)}`}>
                  {getStatusText(bin.status)}
                </span>
              </div>

              {/* Content */}
              <div className="space-y-2 mb-3 text-xs sm:text-sm">
                <div>
                  <p className="text-gray-500">{t('trashBins.colLocation')}</p>
                  <p className="text-gray-900">{bin.location.address}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">{t('trashBins.typeLabel', { type: getTypeText(bin.type) })}</span>
                  <span className="text-gray-500">{t('trashBins.lastEmptied')}: {new Date(bin.lastEmptied).toLocaleDateString(dateLocale)}</span>
                </div>
                
                {/* Progress Bar */}
                <div>
                  {(() => {
                    const pct = getDisplayLevelPercent(bin)
                    const colorClass = pct > 80 ? 'bg-red-500' : pct > 50 ? 'bg-yellow-500' : 'bg-green-500'
                    return (
                      <>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-gray-600">{t('trashBins.colFillLevel')}</span>
                          <span className="text-gray-900 font-medium">{Math.round(pct)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${colorClass}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          ></div>
                        </div>
                      </>
                    )
                  })()}
                </div>

                {/* Next Empty Date */}
                <div className="flex items-center space-x-2 space-x-reverse p-2 bg-gray-50 rounded">
                  {new Date(bin.nextEmptyDate) < new Date() ? (
                    <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                  <span className={`${
                    new Date(bin.nextEmptyDate) < new Date() ? 'text-red-600 font-medium' : 'text-gray-900'
                  }`}>
                    {t('trashBins.nextEmptyLabel', { date: new Date(bin.nextEmptyDate).toLocaleDateString(dateLocale) })}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2 space-x-reverse pt-3 border-t border-gray-200">
                <button
                  onClick={() => setViewBinId(bin.id)}
                  className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 text-sm font-medium py-2 rounded transition-colors"
                >
                  {t('trashBins.view')}
                </button>
                {canManageBins && (
                  <>
                    <button
                      onClick={() => openEditModal(bin.id)}
                      className="flex-1 bg-green-50 hover:bg-green-100 text-green-600 text-sm font-medium py-2 rounded transition-colors"
                    >
                      {t('trashBins.edit')}
                    </button>
                    <button 
                      onClick={() => handleDelete(bin.id)}
                      className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium py-2 rounded transition-colors"
                    >
                      {t('trashBins.delete')}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 text-center">
            <p className="text-gray-600">{t('trashBins.emptyState')}</p>
          </div>
        )}
      </div>

      {/* Add Trash Bin Modal - Only for superuser and normaluser */}
      {isAddModalOpen && canManageBins && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl border border-gray-200 w-full max-w-lg mx-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">{t('trashBins.addModalTitle')}</h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.binName')}</label>
                <input
                  type="text"
                  value={newBinName}
                  onChange={(e) => setNewBinName(e.target.value)}
                  placeholder={t('trashBins.binNamePlaceholder')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('common.location')}</label>
                <select
                  value={newLocationId}
                  onChange={(e) => setNewLocationId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  required
                >
                  <option value="">{t('trashBins.selectLocation')}</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name} - {location.district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.addressOptional')}</label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder={t('trashBins.addressPlaceholder')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.capacityLiters')}</label>
                  <input
                    type="number"
                    min={10}
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.binType')}</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  >
                    <option value="general">{t('trashBins.types.general')}</option>
                    <option value="recyclable">{t('trashBins.types.recyclable')}</option>
                    <option value="organic">{t('trashBins.types.organic')}</option>
                    <option value="hazardous">{t('trashBins.types.hazardous')}</option>
                  </select>
                </div>
              </div>

              {/* Simple map-like picker */}
              {newLocationId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('trashBins.mapPickerLabel')}
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    {t('trashBins.mapPickerHint')}
                  </p>
                  <div
                    className="relative w-full h-48 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg cursor-crosshair overflow-hidden"
                    onClick={(e) => {
                      const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
                      const x = e.clientX - rect.left
                      const y = e.clientY - rect.top
                      const baseLocation = locations.find(loc => loc.id === newLocationId)
                      if (!baseLocation) return

                      const relX = x / rect.width
                      const relY = y / rect.height

                      const baseLat = baseLocation.coordinates.lat
                      const baseLng = baseLocation.coordinates.lng

                      const lat = baseLat + (0.01 - relY * 0.02)
                      const lng = baseLng + (-0.01 + relX * 0.02)

                      setNewLat(lat)
                      setNewLng(lng)
                    }}
                  >
                    {/* center marker for location */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-600 border-2 border-white shadow" />
                    {/* selected bin marker */}
                    {newLat !== null && newLng !== null && (() => {
                      const baseLocation = locations.find(loc => loc.id === newLocationId)
                      if (!baseLocation) return null
                      const baseLat = baseLocation.coordinates.lat
                      const baseLng = baseLocation.coordinates.lng

                      const latDiff = newLat - baseLat
                      const lngDiff = newLng - baseLng

                      const relX = (lngDiff + 0.01) / 0.02
                      const relY = (0.01 - latDiff) / 0.02

                      const clampedX = Math.max(0, Math.min(1, relX))
                      const clampedY = Math.max(0, Math.min(1, relY))

                      return (
                        <div
                          className="absolute w-3 h-3 rounded-full bg-green-500 border-2 border-white shadow"
                          style={{
                            left: `${clampedX * 100}%`,
                            top: `${clampedY * 100}%`,
                            transform: 'translate(-50%, -50%)'
                          }}
                        />
                      )
                    })()}
                  </div>
                  <div className="mt-2 text-xs text-gray-600">
                    {t('trashBins.selectedCoords')}
                    <span className="mr-2">
                      {t('common.lat')}: {newLat?.toFixed(5) ?? '—'}
                    </span>
                    <span>
                      {t('common.lng')}: {newLng?.toFixed(5) ?? '—'}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 space-x-reverse pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="bg-municipality-primary hover:bg-municipality-primary/90 text-white px-4 py-2 rounded-lg"
                >
                  {t('trashBins.saveNew')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Trash Bin Modal */}
      {viewBinId && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl border border-gray-200 w-full max-w-lg mx-4">
            {(() => {
              const bin = trashBins.find(b => b.id === viewBinId)
              if (!bin) return null
              const relatedLocation = locations.find(loc =>
                loc.trashBins.includes(bin.id)
              )
              return (
                <>
                  <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">{t('trashBins.detailsTitle')}</h2>
                    <button
                      onClick={() => setViewBinId(null)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="px-6 py-4 space-y-3 text-sm text-gray-800">
                    <div>
                      <span className="font-medium">{t('trashBins.binName')}: </span>
                      <span>{bin.name}</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('common.location')}: </span>
                      <span>{relatedLocation ? relatedLocation.name : '—'}</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('common.address')}: </span>
                      <span>{bin.location.address}</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('common.capacity')}: </span>
                      <span>{bin.capacity} {t('common.liters')}</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('common.type')}: </span>
                      <span>{getTypeText(bin.type)}</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('common.status')}: </span>
                      <span>{getStatusText(bin.status)}</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('trashBins.currentLevel')}: </span>
                      <span>{Math.round(getDisplayLevelPercent(bin))}%</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('trashBins.lastEmptied')}: </span>
                      <span>{new Date(bin.lastEmptied).toLocaleDateString(dateLocale)}</span>
                    </div>
                    <div>
                      <span className="font-medium">{t('trashBins.colNextEmpty')}: </span>
                      <span>{new Date(bin.nextEmptyDate).toLocaleDateString(dateLocale)}</span>
                    </div>
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* Edit Trash Bin Modal */}
      {editBinId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl border border-gray-200 w-full max-w-lg mx-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">{t('trashBins.editModalTitle')}</h2>
              <button
                onClick={() => setEditBinId(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.binName')}</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('common.location')}</label>
                <select
                  value={editLocationId}
                  onChange={(e) => setEditLocationId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                >
                  <option value="">{t('trashBins.noLocationChange')}</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name} - {location.district}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.address')}</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.capacityLiters')}</label>
                  <input
                    type="number"
                    min={10}
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.binType')}</label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  >
                    <option value="general">{t('trashBins.types.general')}</option>
                    <option value="recyclable">{t('trashBins.types.recyclable')}</option>
                    <option value="organic">{t('trashBins.types.organic')}</option>
                    <option value="hazardous">{t('trashBins.types.hazardous')}</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 space-x-reverse pt-2">
                <button
                  type="button"
                  onClick={() => setEditBinId(null)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="bg-municipality-primary hover:bg-municipality-primary/90 text-white px-4 py-2 rounded-lg"
                >
                  {t('common.saveChanges')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Trash Bin Modal (requires superuser password and reason) */}
      {deleteBinId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl border border-gray-200 w-full max-w-lg mx-4">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">{t('trashBins.deleteModalTitle')}</h2>
              <button
                onClick={() => {
                  setDeleteBinId(null)
                  setDeleteReason('')
                  setDeletePassword('')
                  setDeleteError('')
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleConfirmDelete} className="px-6 py-4 space-y-4">
              <p className="text-sm text-gray-700">
                {t('trashBins.deleteIntroBefore')}{' '}
                <span className="font-semibold">{t('trashBins.deleteIntroSuperPassword')}</span>{' '}
                {t('trashBins.deleteIntroAnd')}{' '}
                <span className="font-semibold">{t('trashBins.deleteIntroReason')}</span>{' '}
                {t('trashBins.deleteIntroAfter')}
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.deleteReason')}</label>
                <textarea
                  value={deleteReason}
                  onChange={(e) => {
                    setDeleteReason(e.target.value)
                    if (deleteError) setDeleteError('')
                  }}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  placeholder={t('trashBins.deleteReasonPlaceholder')}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('trashBins.superuserPassword')}</label>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => {
                    setDeletePassword(e.target.value)
                    if (deleteError) setDeleteError('')
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent"
                  placeholder="admin1405"
                  required
                />
              </div>

              {deleteError && (
                <div className="text-sm text-red-600">
                  {t(deleteError)}
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 space-x-reverse pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteBinId(null)
                    setDeleteReason('')
                    setDeletePassword('')
                    setDeleteError('')
                  }}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                >
                  {t('trashBins.confirmDelete')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default TrashBins
