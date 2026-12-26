import React, { useEffect, useMemo, useRef, useState } from 'react'
import '@neshan-maps-platform/mapbox-gl/dist/NeshanMapboxGl.css'
import nmp_mapboxgl from '@neshan-maps-platform/mapbox-gl'
import { Navigation, Trash2, ZoomIn, ZoomOut, MapPin, Info, Download, PlusCircle, Crosshair } from 'lucide-react'
import { useI18n } from '../i18n'

const WEB_API_KEY = import.meta.env.VITE_NESHAN_WEB_API_KEY as string
const SERVICE_API_KEY = import.meta.env.VITE_NESHAN_SERVICE_API_KEY as string

const MAP_CENTER: [number, number] = [50.2820, 37.1450]
const MAP_ZOOM = 13

const ROUTE_SOURCE_ID = 'roudsar-route-source'
const ROUTE_LAYER_ID = 'roudsar-route-layer'

const POINT_COORDS: [number, number][] = [
  [50.2820, 37.1350],
  [50.2840, 37.1380],
  [50.2855, 37.1420],
  [50.2825, 37.1450],
]

function decodePolyline(encoded: string): [number, number][] {
  const coords: [number, number][] = []
  let index = 0
  let lat = 0
  let lng = 0

  while (index < encoded.length) {
    let result = 0
    let shift = 0
    let b: number
    do {
      b = encoded.charCodeAt(index++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    const dlat = (result & 1) ? ~(result >> 1) : result >> 1
    lat += dlat

    result = 0
    shift = 0
    do {
      b = encoded.charCodeAt(index++) - 63
      result |= (b & 0x1f) << shift
      shift += 5
    } while (b >= 0x20)
    const dlng = (result & 1) ? ~(result >> 1) : result >> 1
    lng += dlng

    coords.push([lng * 1e-5, lat * 1e-5])
  }
  return coords
}

const RoudsarMap: React.FC = () => {
  const { t, dateLocale } = useI18n()
  const mapRef = useRef<any | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastRouteCoords, setLastRouteCoords] = useState<[number, number][] | null>(null)

  const points = useMemo(() => [
    { name: t('map.pointMunicipality'), coords: POINT_COORDS[0] },
    { name: t('map.pointMainSquare'), coords: POINT_COORDS[1] },
    { name: t('map.pointBazaar'), coords: POINT_COORDS[2] },
    { name: t('map.pointDestination'), coords: POINT_COORDS[3] },
  ], [t])

  useEffect(() => {
    if (!containerRef.current) return

    const map = new nmp_mapboxgl.Map({
      mapType: nmp_mapboxgl.Map.mapTypes.neshanVector,
      container: containerRef.current,
      zoom: MAP_ZOOM,
      pitch: 0,
      center: MAP_CENTER,
      minZoom: 2,
      maxZoom: 21,
      trackResize: true,
      mapKey: WEB_API_KEY,
      poi: true,
      traffic: false,
    })

    mapRef.current = map

    points.forEach((p, i) => {
      new nmp_mapboxgl.Marker({ color: i === points.length - 1 ? 'red' : 'green' })
        .setLngLat(p.coords)
        .setPopup(new nmp_mapboxgl.Popup({ offset: 25 }).setText(p.name))
        .addTo(map)
    })

    return () => {
      try {
        if (mapRef.current) mapRef.current.remove()
      } catch {}
      mapRef.current = null
    }
  // Initialize once; point labels use English fallback on first paint if locale changes later
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const drawRoute = (coords: [number, number][]) => {
    const map = mapRef.current
    if (!map || coords.length === 0) return

    try {
      if (map.getLayer(ROUTE_LAYER_ID)) map.removeLayer(ROUTE_LAYER_ID)
      if (map.getSource(ROUTE_SOURCE_ID)) map.removeSource(ROUTE_SOURCE_ID)

      const geojson = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } }

      map.addSource(ROUTE_SOURCE_ID, { type: 'geojson', data: geojson })
      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: 'line',
        source: ROUTE_SOURCE_ID,
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#2563EB', 'line-width': 5 },
      })

      if (coords.length >= 2) {
        const bounds = coords.reduce(
          (b: any, c) => b.extend(c),
          new nmp_mapboxgl.LngLatBounds(coords[0], coords[0])
        )
        map.fitBounds(bounds, { padding: 40 })
      } else {
        map.setCenter(coords[0])
        map.setZoom(MAP_ZOOM)
      }
      setLastRouteCoords(coords)
    } catch (e) {
      console.error('Draw route error', e)
    }
  }

  const centerToMunicipality = () => {
    const coords = POINT_COORDS[0]
    mapRef.current?.flyTo?.({ center: coords, zoom: 15, speed: 0.8 })
  }

  const locateMe = () => {
    if (!navigator.geolocation) {
      setError(t('map.geoUnsupported'))
      return
    }

    const tryLocate = () => {
      const options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setError(null)
          const lat = pos.coords.latitude
          const lng = pos.coords.longitude
          mapRef.current?.flyTo?.({ center: [lng, lat], zoom: 15 })
          try {
            new nmp_mapboxgl.Marker({ color: 'blue' })
              .setLngLat([lng, lat])
              .setPopup(new nmp_mapboxgl.Popup({ offset: 20 }).setText(t('map.yourLocation')))
              .addTo(mapRef.current)
          } catch (e) {
            console.error('Add marker error', e)
          }
        },
        (err) => {
          let msg = ''
          if (err && typeof err.code === 'number') {
            switch (err.code) {
              case 1:
                msg = t('map.geoDenied')
                break
              case 2:
                msg = t('map.geoUnavailable')
                break
              case 3:
                msg = t('map.geoTimeout')
                break
              default:
                msg = t('map.geoFailed', { message: err.message || t('map.geoUnknown') })
            }
          } else {
            msg = t('map.geoFailed', { message: (err as any)?.message || t('map.geoUnknown') })
          }

          if ((err && err.message && /secure|Only secure origins/i.test(err.message)) || window.location.protocol === 'http:') {
            msg += t('map.geoHttpHint')
          }

          setError(msg)
          console.error('Geolocation error', err)
        },
        options
      )
    }

    try {
      if (navigator.permissions && (navigator.permissions as any).query) {
        ;(navigator.permissions as any)
          .query({ name: 'geolocation' })
          .then((status: any) => {
            if (status.state === 'denied') {
              setError(t('map.geoBlocked'))
              return
            }
            tryLocate()
          })
          .catch(() => tryLocate())
      } else {
        tryLocate()
      }
    } catch {
      tryLocate()
    }
  }

  const exportRouteGeoJSON = () => {
    if (!lastRouteCoords || lastRouteCoords.length === 0) {
      setError(t('map.noRouteExport'))
      return
    }
    const geojson = {
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: lastRouteCoords },
    }
    const dataStr = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(geojson))
    const a = document.createElement('a')
    a.setAttribute('href', dataStr)
    a.setAttribute('download', 'route.geojson')
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  const addPointPrompt = () => {
    const input = prompt(t('map.coordsPrompt'))
    if (!input) return
    const parts = input.split(',').map((s) => parseFloat(s.trim()))
    if (parts.length !== 2 || parts.some((n) => Number.isNaN(n))) {
      alert(t('map.invalidInput'))
      return
    }
    try {
      new nmp_mapboxgl.Marker({ color: 'purple' }).setLngLat([parts[0], parts[1]]).addTo(mapRef.current)
    } catch (e) {
      console.error(e)
      setError(t('map.addPointFailed'))
    }
  }

  const handleRouting = async () => {
    setError(null)
    setLoading(true)
    try {
      const origin = `${POINT_COORDS[0][1]},${POINT_COORDS[0][0]}`
      const destination = `${POINT_COORDS[POINT_COORDS.length - 1][1]},${POINT_COORDS[POINT_COORDS.length - 1][0]}`
      const waypoints = POINT_COORDS.slice(1, -1)
        .map((c) => `${c[1]},${c[0]}`)
        .join('|')

      const url = `https://api.neshan.org/v4/direction?type=car&origin=${encodeURIComponent(
        origin
      )}&destination=${encodeURIComponent(destination)}&waypoints=${encodeURIComponent(
        waypoints
      )}&alternative=false`

      const res = await fetch(url, { headers: { 'Api-Key': SERVICE_API_KEY } })
      if (!res.ok) throw new Error(`API error ${res.status}`)

      const data = await res.json()
      if (!data.routes || data.routes.length === 0) throw new Error('No route found')

      const steps = data.routes[0].legs.flatMap((leg: any) => leg.steps)
      let coords: [number, number][] = []
      for (const step of steps) {
        if (step.polyline) coords = coords.concat(decodePolyline(step.polyline))
      }

      drawRoute(coords)
    } catch (e: any) {
      console.error(e)
      setError(e.message || t('map.routingFailed'))
    }
    finally {
      setLoading(false)
    }
  }

  const clearRoute = () => {
    const map = mapRef.current
    if (!map) return
    if (map.getLayer(ROUTE_LAYER_ID)) map.removeLayer(ROUTE_LAYER_ID)
    if (map.getSource(ROUTE_SOURCE_ID)) map.removeSource(ROUTE_SOURCE_ID)
  }

  const zoomIn = () => mapRef.current?.zoomIn()
  const zoomOut = () => mapRef.current?.zoomOut()

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{t('map.title')}</h1>
          <p className="text-sm sm:text-base text-gray-600">{t('map.subtitle')}</p>
        </div>
        <div className="text-start">
          <p className="text-xs sm:text-sm text-gray-500">{t('map.operations')}</p>
          <p className="text-sm sm:text-base font-medium text-gray-900">
            {t('map.lastUpdate', { date: new Date().toLocaleDateString(dateLocale) })}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden relative">
        <div className="absolute top-3 left-3 sm:left-4 z-20 flex flex-col gap-2">
          <button
            onClick={handleRouting}
            disabled={loading}
            className="flex items-center gap-2 bg-municipality-primary text-white px-3 py-2 rounded-lg shadow hover:opacity-95 disabled:opacity-60 transition-colors"
          >
            <Navigation className="w-4 h-4" />
            <span className="text-sm">{loading ? t('map.calculating') : t('map.showRoute')}</span>
          </button>
          <button
            onClick={clearRoute}
            className="flex items-center gap-2 bg-white border border-gray-200 text-red-600 px-3 py-2 rounded-lg shadow hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span className="text-sm">{t('map.clearRoute')}</span>
          </button>
        </div>

        <div ref={containerRef} style={{ width: '100%', height: 520 }} />

        <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
          <button
            onClick={zoomIn}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 shadow hover:bg-gray-50 transition-colors"
            title={t('map.zoomIn')}
          >
            <ZoomIn className="w-4 h-4 text-gray-700 dark:text-gray-200" />
          </button>
          <button
            onClick={zoomOut}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 shadow hover:bg-gray-50 transition-colors"
            title={t('map.zoomOut')}
          >
            <ZoomOut className="w-4 h-4 text-gray-700 dark:text-gray-200" />
          </button>
        </div>
      </div>

      {error && <p className="text-red-600 font-medium">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-300" />
            </div>
            <div className="text-start">
              <p className="font-medium text-gray-900 dark:text-gray-100">{t('map.addBinTitle')}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('map.addBinDesc')}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
              <Navigation className="w-5 h-5 text-green-600 dark:text-green-300" />
            </div>
            <div className="text-start">
              <p className="font-medium text-gray-900 dark:text-gray-100">{t('map.optimizeTitle')}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('map.optimizeDesc')}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
              <Info className="w-5 h-5 text-purple-600 dark:text-purple-300" />
            </div>
            <div className="text-start">
              <p className="font-medium text-gray-900 dark:text-gray-100">{t('map.reportTitle')}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('map.reportDesc')}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">{t('map.shortcuts')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button onClick={centerToMunicipality} className="flex flex-col items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition">
            <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-md flex items-center justify-center mb-2 shadow-sm">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-xs text-gray-700 dark:text-gray-200">{t('map.centerMunicipality')}</span>
          </button>

          <button onClick={locateMe} className="flex flex-col items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition">
            <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-md flex items-center justify-center mb-2 shadow-sm">
              <Crosshair className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-xs text-gray-700 dark:text-gray-200">{t('map.locateMe')}</span>
          </button>

          <button onClick={exportRouteGeoJSON} className="flex flex-col items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition">
            <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-md flex items-center justify-center mb-2 shadow-sm">
              <Download className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-xs text-gray-700 dark:text-gray-200">{t('map.downloadRoute')}</span>
          </button>

          <button onClick={addPointPrompt} className="flex flex-col items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition">
            <div className="w-10 h-10 bg-white dark:bg-gray-800 rounded-md flex items-center justify-center mb-2 shadow-sm">
              <PlusCircle className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="text-xs text-gray-700 dark:text-gray-200">{t('map.addPoint')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default RoudsarMap
