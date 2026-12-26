import { useEffect, useRef, useState, useMemo } from 'react'
import { api } from '../services/api'
import { useStore } from '../store/useStore'
import { useI18n } from '../i18n'

type AlertBin = { id: string; name?: string; location?: { lat: number; lng: number; address?: string }; fireAlarm?: boolean }

export default function FireAlert() {
  const { t } = useI18n()
  const [alerts, setAlerts] = useState<AlertBin[]>([])
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>({})
  const [userInteracted, setUserInteracted] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const pollingRef = useRef<number | null>(null)
  const timersRef = useRef<number[]>([])
  const setFireAlerts = useStore(state => state.setFireAlerts)
  const storeFireAlerts = useStore(state => state.fireAlerts)

  useEffect(() => {
    audioRef.current = new Audio('/sounds/firealarm.mp3')
    audioRef.current.loop = true
    audioRef.current.preload = 'auto'

    const fetchAlerts = async () => {
      try {
        const data = await api.getFireAlerts()
        setAlerts(data || [])
      } catch (e) {
        console.error('Fire alert polling error', e)
      }
    }

    fetchAlerts()
    pollingRef.current = window.setInterval(fetchAlerts, 3000)

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      timersRef.current.forEach(id => clearTimeout(id))
      timersRef.current = []
    }
  }, [])

  useEffect(() => {
    const onFirst = () => {
      setUserInteracted(true)
      try {
        if (!audioRef.current) return
        void audioRef.current.play().then(() => {
          audioRef.current?.pause()
          if (audioRef.current) audioRef.current.currentTime = 0
        }).catch(() => {})
      } catch {
        // ignore
      }
      window.removeEventListener('pointerdown', onFirst)
      window.removeEventListener('touchstart', onFirst)
    }

    window.addEventListener('pointerdown', onFirst, { once: true })
    window.addEventListener('touchstart', onFirst, { once: true })
    return () => {
      window.removeEventListener('pointerdown', onFirst)
      window.removeEventListener('touchstart', onFirst)
    }
  }, [])

  useEffect(() => {
    const now = Date.now()
    const mutedMap: Record<string, number> = {}
    storeFireAlerts.forEach(f => { mutedMap[f.id] = f.mutedUntil ?? 0 })

    const active = alerts.some(a => {
      const muted = (mutedMap[a.id] ?? 0) > now
      const hidden = !!hiddenIds[a.id]
      return !muted && !hidden
    })
    if (active) {
      if (userInteracted) {
        audioRef.current?.play().catch(() => {
          console.warn('Autoplay blocked')
        })
      }
    } else {
      audioRef.current?.pause()
      if (audioRef.current) audioRef.current.currentTime = 0
    }
  }, [alerts, storeFireAlerts, userInteracted, hiddenIds])

  useEffect(() => {
    const list = alerts.map(a => ({ id: a.id, name: a.name, mutedUntil: (storeFireAlerts.find(f => f.id === a.id)?.mutedUntil) ?? 0 }))
    setFireAlerts(list)
    return () => {
      setFireAlerts([])
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alerts, setFireAlerts])

  useEffect(() => {
    const now = Date.now()
    let changed = false
    const next = { ...hiddenIds }
    storeFireAlerts.forEach(f => {
      if (next[f.id] && (!f.mutedUntil || f.mutedUntil <= now)) {
        delete next[f.id]
        changed = true
      }
    })
    if (changed) setHiddenIds(next)
  }, [storeFireAlerts])

  const visibleAlerts = useMemo(() => alerts.filter(a => !hiddenIds[a.id]), [alerts, hiddenIds])
  if (!visibleAlerts || visibleAlerts.length === 0) return null

  const formatRemaining = (ts?: number) => {
    if (!ts) return ''
    const rem = Math.max(0, Math.round((ts - Date.now()) / 1000))
    const m = Math.floor(rem / 60)
    const s = rem % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div aria-live="assertive" style={{ position: 'fixed', inset: 20, zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <div style={{ background: '#fff5f5', border: '2px solid #ff4d4f', color: '#a8071a', padding: 20, borderRadius: 8, minWidth: 320, boxShadow: '0 6px 24px rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: 26, marginRight: 8 }}>🔥</div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{t('fireAlert.title')}</div>
        </div>

        <div style={{ marginBottom: 12 }}>
          {visibleAlerts.map(a => {
            const mutedTs = storeFireAlerts.find(f => f.id === a.id)?.mutedUntil ?? 0
            const muted = mutedTs > Date.now()
            return (
              <div key={a.id} style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 600 }}>
                  {a.name || t('fireAlert.defaultBinName')}
                  {muted ? t('fireAlert.mutedSuffix') : ''}
                </div>
                <div style={{ fontSize: 13 }}>
                  {a.location?.address ?? `lat:${a.location?.lat}, lng:${a.location?.lng}`}
                  {muted ? t('fireAlert.until', { time: formatRemaining(mutedTs) }) : ''}
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              const ids = visibleAlerts.map(a => a.id)
              const until = Date.now() + 5 * 60 * 1000

              {
                const other = storeFireAlerts.filter(p => !ids.includes(p.id))
                const updated = ids.map(id => ({ id, name: alerts.find(a => a.id === id)?.name, mutedUntil: until }))
                setFireAlerts([...other, ...updated])
              }

              setHiddenIds(prev => {
                const next = { ...prev }
                ids.forEach(id => { next[id] = true })
                return next
              })

              const tId = window.setTimeout(() => {
                setFireAlerts(storeFireAlerts.map(p => ids.includes(p.id) ? { ...p, mutedUntil: 0 } : p))
                setHiddenIds(prev => {
                  const next = { ...prev }
                  ids.forEach(id => delete next[id])
                  return next
                })
              }, 5 * 60 * 1000)
              timersRef.current.push(tId as unknown as number)

              audioRef.current?.pause()
              if (audioRef.current) audioRef.current.currentTime = 0
            }}
            style={{ background: '#ff4d4f', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6, cursor: 'pointer' }}
          >
            {t('fireAlert.acknowledge')}
          </button>
        </div>
      </div>
    </div>
  )
}
