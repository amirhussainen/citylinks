import { useState } from 'react'
import { useStore } from '../store/useStore'
import { useI18n } from '../i18n'
import { 
  Download, 
  Calendar, 
  BarChart3, 
  TrendingUp,
  FileText,
  Filter
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

const Reports = () => {
  const { trashBins, locations, getTrashBinsByStatus, getOverdueTrashBins } = useStore()
  const { t } = useI18n()
  const [dateRange, setDateRange] = useState('week')
  const [reportType, setReportType] = useState('overview')

  const weeklyData = [
    { day: t('reports.days.sat'), collected: 45, maintenance: 2, efficiency: 92 },
    { day: t('reports.days.sun'), collected: 52, maintenance: 1, efficiency: 95 },
    { day: t('reports.days.mon'), collected: 48, maintenance: 3, efficiency: 89 },
    { day: t('reports.days.tue'), collected: 55, maintenance: 0, efficiency: 98 },
    { day: t('reports.days.wed'), collected: 50, maintenance: 2, efficiency: 93 },
    { day: t('reports.days.thu'), collected: 47, maintenance: 1, efficiency: 94 },
    { day: t('reports.days.fri'), collected: 43, maintenance: 2, efficiency: 91 }
  ]

  const monthlyData = [
    { month: t('reports.months.farvardin'), waste: 1200, recyclable: 450, organic: 300 },
    { month: t('reports.months.ordibehesht'), waste: 1350, recyclable: 520, organic: 320 },
    { month: t('reports.months.khordad'), waste: 1280, recyclable: 480, organic: 310 },
    { month: t('reports.months.tir'), waste: 1420, recyclable: 550, organic: 350 },
    { month: t('reports.months.mordad'), waste: 1380, recyclable: 530, organic: 340 },
    { month: t('reports.months.shahrivar'), waste: 1450, recyclable: 570, organic: 360 }
  ]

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

  const handleExport = (format: 'pdf' | 'excel') => {
    alert(t('reports.exportDownloading', { format: format === 'pdf' ? 'PDF' : 'Excel' }))
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('reports.title')}</h1>
          <p className="text-sm sm:text-base text-gray-600">{t('reports.subtitle')}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button 
            onClick={() => handleExport('pdf')}
            className="flex-1 sm:flex-none bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-xs sm:text-base"
          >
            <FileText className="w-4 h-4" />
            <span>PDF</span>
          </button>
          <button 
            onClick={() => handleExport('excel')}
            className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white px-3 sm:px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-xs sm:text-base"
          >
            <Download className="w-4 h-4" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 border border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('reports.dateRange')}</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent text-xs sm:text-base"
            >
              <option value="week">{t('reports.week')}</option>
              <option value="month">{t('reports.month')}</option>
              <option value="quarter">{t('reports.quarter')}</option>
              <option value="year">{t('reports.year')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('reports.reportType')}</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-municipality-primary focus:border-transparent text-xs sm:text-base"
            >
              <option value="overview">{t('reports.overview')}</option>
              <option value="performance">{t('reports.performance')}</option>
              <option value="maintenance">{t('reports.maintenance')}</option>
              <option value="efficiency">{t('reports.efficiency')}</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="w-full bg-municipality-primary hover:bg-municipality-primary/90 text-white px-2 sm:px-4 py-2 rounded-lg flex items-center justify-center gap-1 text-xs sm:text-base">
              <Filter className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>{t('reports.filter')}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-6">
        <div className="bg-white rounded-lg shadow-md p-3 sm:p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600">{t('reports.totalBins')}</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{trashBins.length}</p>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <BarChart3 className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('reports.needsEmptying')}</p>
              <p className="text-2xl font-bold text-orange-600">{overdueBins.length}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('reports.needsMaintenance')}</p>
              <p className="text-2xl font-bold text-red-600">{maintenanceBins.length}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('reports.overallEfficiency')}</p>
              <p className="text-2xl font-bold text-green-600">92%</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('reports.weeklyPerformance')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="efficiency" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('reports.monthlyCollection')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="waste" stackId="1" stroke="#ef4444" fill="#ef4444" />
              <Area type="monotone" dataKey="recyclable" stackId="1" stroke="#10b981" fill="#10b981" />
              <Area type="monotone" dataKey="organic" stackId="1" stroke="#f59e0b" fill="#f59e0b" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('reports.statusDistribution')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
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

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('reports.typeDistribution')}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={typeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">{t('reports.detailedStats')}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('reports.colDistrict')}
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('reports.colBinCount')}
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('reports.colFullBins')}
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('reports.colNeedsEmptying')}
                </th>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('reports.colEfficiency')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {locations.map((location) => {
                const locationBins = trashBins.filter(bin => 
                  location.trashBins.includes(bin.id)
                )
                const fullBins = locationBins.filter(bin => 
                  bin.status === 'full' || bin.status === 'overflow'
                )
                const overdue = locationBins.filter(bin => 
                  new Date(bin.nextEmptyDate) < new Date()
                )
                const efficiency = locationBins.length > 0 
                  ? Math.round(((locationBins.length - fullBins.length) / locationBins.length) * 100)
                  : 0

                return (
                  <tr key={location.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{location.name}</div>
                        <div className="text-sm text-gray-500">{location.district}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {locationBins.length}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {fullBins.length}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {overdue.length}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        efficiency > 80 ? 'bg-green-100 text-green-800' :
                        efficiency > 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {efficiency}%
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Reports
