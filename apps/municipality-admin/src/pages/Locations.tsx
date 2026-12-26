import { useState } from 'react'
import { useStore } from '../store/useStore'
import { useI18n } from '../i18n'
import { 
  Plus, 
  Search, 
  MapPin, 
  Trash2, 
  Edit, 
  Eye,
} from 'lucide-react'

const Locations = () => {
  const { locations, removeLocation, getTrashBinsByLocation } = useStore()
  const { t, dir } = useI18n()
  const [searchTerm, setSearchTerm] = useState('')
  const searchIconPos = dir === 'rtl' ? 'right-3' : 'left-3'
  const searchPad = dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
  const textAlign = dir === 'rtl' ? 'text-right' : 'text-left'

  const filteredLocations = locations.filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.district.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = (id: string) => {
    if (confirm(t('locations.confirmDelete'))) {
      removeLocation(id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('locations.title')}</h1>
          <p className="text-sm sm:text-base text-gray-600">{t('locations.subtitle')}</p>
        </div>
        <button className="w-full sm:w-auto bg-municipality-primary hover:bg-municipality-primary/90 text-white px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center sm:justify-start gap-2 text-sm sm:text-base">
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>{t('locations.addLocation')}</span>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 border border-gray-200">
        <div className="relative w-full sm:max-w-md">
          <Search className={`absolute ${searchIconPos} top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400`} />
          <input
            type="text"
            placeholder={t('locations.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full ${searchPad} py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent text-sm ${textAlign}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredLocations.map((location) => {
          const locationTrashBins = getTrashBinsByLocation(location.id)
          const fullBins = locationTrashBins.filter(bin => bin.status === 'full' || bin.status === 'overflow')
          const emptyBins = locationTrashBins.filter(bin => bin.status === 'empty')
          
          return (
            <div key={location.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden flex flex-col">
              <div className="p-3 sm:p-6 border-b border-gray-200">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-4 flex-1">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-municipality-primary rounded-lg flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                      </div>
                      <div className={`min-w-0 ml-2 ${textAlign}`}>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{location.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-500">{location.district}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button className="text-blue-600 hover:text-blue-900 p-1" title={t('common.view')}>
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-green-600 hover:text-green-900 p-1" title={t('common.edit')}>
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(location.id)}
                      className="text-red-600 hover:text-red-900 p-1"
                      title={t('common.delete')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-3 sm:p-6 space-y-3 sm:space-y-4 flex-1">
                <div>
                  <p className="text-xs sm:text-sm text-gray-500 mb-1">{t('locations.address')}</p>
                  <p className="text-sm text-gray-900 line-clamp-2">{location.address}</p>
                </div>

                <div>
                  <p className="text-xs sm:text-sm text-gray-500 mb-1">{t('locations.coordinates')}</p>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-900 flex-wrap">
                    <span>{t('locations.lat')}: {location.coordinates.lat.toFixed(4)}</span>
                    <span>{t('locations.lng')}: {location.coordinates.lng.toFixed(4)}</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs sm:text-sm text-gray-500 mb-2">{t('locations.trashBins')}</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 sm:p-3 bg-green-50 rounded-lg">
                      <div className="text-base sm:text-lg font-semibold text-green-600">{emptyBins.length}</div>
                      <div className="text-xs text-green-600">{t('locations.empty')}</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-yellow-50 rounded-lg">
                      <div className="text-base sm:text-lg font-semibold text-yellow-600">
                        {locationTrashBins.length - emptyBins.length - fullBins.length}
                      </div>
                      <div className="text-xs text-yellow-600">{t('locations.half')}</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-red-50 rounded-lg">
                      <div className="text-base sm:text-lg font-semibold text-red-600">{fullBins.length}</div>
                      <div className="text-xs text-red-600">{t('locations.full')}</div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 sm:pt-3">
                  <button className="flex-1 bg-municipality-primary hover:bg-municipality-primary/90 text-white px-3 py-2 rounded-lg text-xs sm:text-sm font-medium">
                    {t('locations.map')}
                  </button>
                  <button className="flex-1 bg-municipality-secondary hover:bg-municipality-secondary/90 text-white px-3 py-2 rounded-lg text-xs sm:text-sm font-medium">
                    {t('locations.bins')}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {filteredLocations.length === 0 && (
        <div className="text-center py-8 sm:py-12">
          <MapPin className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">{t('locations.emptyTitle')}</h3>
          <p className="text-sm sm:text-base text-gray-500">{t('locations.emptyHint')}</p>
        </div>
      )}
    </div>
  )
}

export default Locations
