import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface TrashBin {
  id: string
  name: string
  location: {
    lat: number
    lng: number
    address: string
  }
  capacity: number
  currentLevel: number
  status: 'empty' | 'half' | 'full' | 'overflow'
  lastEmptied: Date
  nextEmptyDate: Date
  type: 'general' | 'recyclable' | 'organic' | 'hazardous'
  maintenanceRequired: boolean
  fireAlarm?: boolean
}

export interface Location {
  id: string
  name: string
  coordinates: {
    lat: number
    lng: number
  }
  address: string
  district: string
  trashBins: string[] // IDs of trash bins in this location
}

export interface User {
  id: string
  name: string
  role: string
  username: string
  avatar?: string
  email?: string
}

export interface MunicipalityStore {
  // State
  user: User | null
  trashBins: TrashBin[]
  locations: Location[]
  selectedLocation: Location | null
  selectedTrashBin: TrashBin | null
  sidebarCollapsed: boolean
  theme: 'light' | 'dark'
  
  // Actions
  setUser: (user: User | null) => void
  setTrashBins: (trashBins: TrashBin[]) => void
  setLocations: (locations: Location[]) => void
  addTrashBin: (trashBin: TrashBin) => void
  updateTrashBin: (id: string, updates: Partial<TrashBin>) => void
  removeTrashBin: (id: string) => void
  addLocation: (location: Location) => void
  updateLocation: (id: string, updates: Partial<Location>) => void
  removeLocation: (id: string) => void
  setSelectedLocation: (location: Location | null) => void
  setSelectedTrashBin: (trashBin: TrashBin | null) => void
  toggleSidebar: () => void
  setTheme: (theme: 'light' | 'dark') => void
  // Fire alerts (transient)
  fireAlerts: Array<{ id: string; name?: string; mutedUntil?: number }>
  setFireAlerts: (alerts: Array<{ id: string; name?: string; mutedUntil?: number }>) => void
  
  // Computed
  getTrashBinsByLocation: (locationId: string) => TrashBin[]
  getTrashBinsByStatus: (status: TrashBin['status']) => TrashBin[]
  getOverdueTrashBins: () => TrashBin[]
}

export const useStore = create<MunicipalityStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      trashBins: [],
      locations: [],
      selectedLocation: null,
      selectedTrashBin: null,
      sidebarCollapsed: false,
      theme: 'light',
      // transient fire alerts shown in header/notifications
      fireAlerts: [],
      
  // Actions
  setUser: (user) => set({ user }),
  
  // Set multiple trash bins at once (replaces existing)
  setTrashBins: (trashBins: TrashBin[]) => set({ trashBins }),
  
  // Set multiple locations at once (replaces existing)
  setLocations: (locations: Location[]) => set({ locations }),
  
  addTrashBin: (trashBin) =>
        set((state) => {
          // Check if trash bin already exists
          const exists = state.trashBins.some(bin => bin.id === trashBin.id)
          if (exists) {
            return state // Don't add duplicate
          }
          return { 
            trashBins: [...state.trashBins, trashBin] 
          }
        }),
      
      updateTrashBin: (id, updates) =>
        set((state) => ({
          trashBins: state.trashBins.map(bin =>
            bin.id === id ? { ...bin, ...updates } : bin
          )
        })),
      
      removeTrashBin: (id) =>
        set((state) => ({
          trashBins: state.trashBins.filter(bin => bin.id !== id)
        })),
      
      addLocation: (location) =>
        set((state) => {
          // Check if location already exists
          const exists = state.locations.some(loc => loc.id === location.id)
          if (exists) {
            return state // Don't add duplicate
          }
          return {
            locations: [...state.locations, location]
          }
        }),
      
      updateLocation: (id, updates) =>
        set((state) => ({
          locations: state.locations.map(loc =>
            loc.id === id ? { ...loc, ...updates } : loc
          )
        })),
      
      removeLocation: (id) =>
        set((state) => ({
          locations: state.locations.filter(loc => loc.id !== id)
        })),
      
      setSelectedLocation: (location) => set({ selectedLocation: location }),
      setSelectedTrashBin: (trashBin) => set({ selectedTrashBin: trashBin }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setTheme: (theme) => set({ theme }),
      setFireAlerts: (alerts) => set({ fireAlerts: alerts }),
      
      // Computed
      getTrashBinsByLocation: (locationId) => {
        const state = get()
        return state.trashBins.filter(bin => {
          const location = state.locations.find(loc => loc.id === locationId)
          return location?.trashBins.includes(bin.id)
        })
      },
      
      getTrashBinsByStatus: (status) => {
        const state = get()
        return state.trashBins.filter(bin => bin.status === status)
      },
      
      getOverdueTrashBins: () => {
        const state = get()
        const now = new Date()
        return state.trashBins.filter(bin => 
          new Date(bin.nextEmptyDate) < now
        )
      }
    }),
    {
      name: 'municipality-store',
      partialize: (state) => ({
        user: state.user,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed
      })
    }
  )
)
