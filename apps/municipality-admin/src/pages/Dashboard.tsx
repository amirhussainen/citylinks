import { useStore } from '../store/useStore'
import { useI18n } from '../i18n'
import { 
  Trash2, 
  MapPin, 
  AlertTriangle, 
  Clock,
  TrendingUp,
  TrendingDown
} from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const Dashboard = () => {
  const { trashBins, locations, getTrashBinsByStatus, getOverdueTrashBins } = useStore()
  const { t, dateLocale } = useI18n()

  const statusData = [
    { name: t('dashboard.empty'), value: getTrashBinsByStatus('empty').length, color: '#10b981' },
    { name: t('dashboard.half'), value: getTrashBinsByStatus('half').length, color: '#f59e0b' },
    { name: t('dashboard.full'), value: getTrashBinsByStatus('full').length, color: '#ef4444' },
    { name: t('dashboard.overflow'), value: getTrashBinsByStatus('overflow').length, color: '#dc2626' }
  ]

  const typeData = [
    { name: t('dashboard.general'), value: trashBins.filter(bin => bin.type === 'general').length, color: '#3b82f6' },
    { name: t('dashboard.recyclable'), value: trashBins.filter(bin => bin.type === 'recyclable').length, color: '#10b981' },
    { name: t('dashboard.organic'), value: trashBins.filter(bin => bin.type === 'organic').length, color: '#f59e0b' },
    { name: t('dashboard.hazardous'), value: trashBins.filter(bin => bin.type === 'hazardous').length, color: '#ef4444' }
  ]

  const overdueBins = getOverdueTrashBins()
  const maintenanceBins = trashBins.filter(bin => bin.maintenanceRequired)

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{t('dashboard.title')}</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{t('dashboard.subtitle')}</p>
        </div>
        <div className="text-left rtl:text-right">
          <p className="text-xs sm:text-sm text-gray-500">{t('dashboard.lastUpdate')}</p>
          <p className="text-sm sm:text-base font-medium text-gray-900 dark:text-gray-100">{new Date().toLocaleDateString(dateLocale)}</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">{t('dashboard.totalBins')}</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{trashBins.length}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center flex-shrink-0">
              <Trash2 className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 ml-1" />
            <span className="text-green-600 dark:text-green-400">+2</span>
            <span className="text-gray-500 dark:text-gray-400 mr-1 sm:mr-2">{t('dashboard.fromLastMonth')}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">{t('dashboard.totalLocations')}</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{locations.length}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center flex-shrink-0">
              <MapPin className="w-4 h-4 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 ml-1" />
            <span className="text-green-600 dark:text-green-400">+1</span>
            <span className="text-gray-500 dark:text-gray-400 mr-1 sm:mr-2">{t('dashboard.fromLastMonth')}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">{t('dashboard.overdue')}</p>
              <p className="text-lg sm:text-2xl font-bold text-orange-600 dark:text-orange-400">{overdueBins.length}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center flex-shrink-0">
              <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4 text-red-500 ml-1" />
            <span className="text-red-600 dark:text-red-400">-1</span>
            <span className="text-gray-500 dark:text-gray-400 mr-1 sm:mr-2">{t('dashboard.fromYesterday')}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">{t('dashboard.maintenance')}</p>
              <p className="text-lg sm:text-2xl font-bold text-red-600 dark:text-red-400">{maintenanceBins.length}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-4 h-4 sm:w-6 sm:h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 ml-1" />
            <span className="text-green-600 dark:text-green-400">-2</span>
            <span className="text-gray-500 dark:text-gray-400 mr-1 sm:mr-2">{t('dashboard.fromLastWeek')}</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Status Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">{t('dashboard.statusDistribution')}</h3>
          
          {/* Status Legend Box */}
          <div className="mb-3 sm:mb-4 p-3 sm:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {statusData.map((entry, index) => {
                const total = statusData.reduce((sum, item) => sum + item.value, 0)
                const percentage = total > 0 ? ((entry.value / total) * 100).toFixed(0) : 0
                return (
                  <div key={index} className="flex items-center space-x-2 space-x-reverse">
                    <div 
                      className="w-3 h-3 sm:w-4 sm:h-4 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: entry.color }}
                    ></div>
                    <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                      {entry.name}: {percentage}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={60}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Type Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">{t('dashboard.typeDistribution')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={typeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{fontSize: 12}} />
              <YAxis tick={{fontSize: 12}} />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">{t('dashboard.recentActivity')}</h3>
        <div className="space-y-2 sm:space-y-4">
          {overdueBins.slice(0, 5).map((bin) => (
            <div key={bin.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-2 sm:p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 gap-2">
              <div className="flex items-start sm:items-center space-x-2 sm:space-x-3 space-x-reverse min-w-0">
                <div className="w-2 h-2 sm:w-3 sm:h-3 bg-red-500 rounded-full flex-shrink-0 mt-1 sm:mt-0"></div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-medium text-gray-900 dark:text-gray-100 truncate">{bin.name}</p>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">{bin.location.address}</p>
                </div>
              </div>
              <div className="text-left text-xs sm:text-sm">
                <p className="text-red-600 dark:text-red-400 font-medium">{t('dashboard.overdue')}</p>
                <p className="text-gray-500 dark:text-gray-400">
                  {new Date(bin.nextEmptyDate).toLocaleDateString(dateLocale)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
