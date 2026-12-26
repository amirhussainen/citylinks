import { TrashBin, Location, User } from '../store/useStore'

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'احمد محمدی',
    role: 'admin',
    username: 'ahmad',
    email: 'ahmad@municipality.ir',
    avatar: '/avatars/ahmad.jpg'
  },
  {
    id: '2',
    name: 'فاطمه احمدی',
    role: 'supervisor',
    username: 'fateme',
    email: 'fateme@municipality.ir',
    avatar: '/avatars/fateme.jpg'
  },
  {
    id: '3',
    name: 'علی رضایی',
    role: 'operator',
    username: 'ali',
    email: 'ali@municipality.ir',
    avatar: '/avatars/ali.jpg'
  }
]

export const mockLocations: Location[] = [
  {
    id: '1',
    name: 'پارک شهر',
    coordinates: { lat: 35.6892, lng: 51.3890 },
    address: 'خیابان ولیعصر، پارک شهر تهران',
    district: 'منطقه ۱۱',
    trashBins: ['1', '2', '3']
  },
  {
    id: '2',
    name: 'میدان تجریش',
    coordinates: { lat: 35.8044, lng: 51.4345 },
    address: 'میدان تجریش، شمیران',
    district: 'منطقه ۱',
    trashBins: ['4', '5', '6']
  },
  {
    id: '3',
    name: 'پارک ملت',
    coordinates: { lat: 35.7749, lng: 51.4194 },
    address: 'خیابان ولیعصر، پارک ملت',
    district: 'منطقه ۶',
    trashBins: ['7', '8', '9']
  },
  {
    id: '4',
    name: 'بازار تهران',
    coordinates: { lat: 35.6719, lng: 51.4243 },
    address: 'بازار بزرگ تهران',
    district: 'منطقه ۱۲',
    trashBins: ['10', '11', '12']
  },
  {
    id: '5',
    name: 'پارک لاله',
    coordinates: { lat: 35.7696, lng: 51.4097 },
    address: 'خیابان کارگر شمالی، پارک لاله',
    district: 'منطقه ۶',
    trashBins: ['13', '14', '15']
  }
]

export const mockTrashBins: TrashBin[] = [
  {
    id: '1',
    name: 'سطل زباله پارک شهر ۱',
    location: {
      lat: 35.6892,
      lng: 51.3890,
      address: 'پارک شهر، نزدیک درب اصلی'
    },
    capacity: 120,
    currentLevel: 85,
    status: 'full',
    lastEmptied: new Date('2024-01-15'),
    nextEmptyDate: new Date('2024-01-20'),
    type: 'general',
    maintenanceRequired: false
  },
  {
    id: '2',
    name: 'سطل زباله پارک شهر ۲',
    location: {
      lat: 35.6895,
      lng: 51.3895,
      address: 'پارک شهر، نزدیک آبنما'
    },
    capacity: 120,
    currentLevel: 45,
    status: 'half',
    lastEmptied: new Date('2024-01-18'),
    nextEmptyDate: new Date('2024-01-23'),
    type: 'recyclable',
    maintenanceRequired: false
  },
  {
    id: '3',
    name: 'سطل زباله پارک شهر ۳',
    location: {
      lat: 35.6890,
      lng: 51.3885,
      address: 'پارک شهر، نزدیک زمین بازی'
    },
    capacity: 120,
    currentLevel: 110,
    status: 'overflow',
    lastEmptied: new Date('2024-01-10'),
    nextEmptyDate: new Date('2024-01-15'),
    type: 'general',
    maintenanceRequired: true
  },
  {
    id: '4',
    name: 'سطل زباله تجریش ۱',
    location: {
      lat: 35.8044,
      lng: 51.4345,
      address: 'میدان تجریش، نزدیک مترو'
    },
    capacity: 150,
    currentLevel: 20,
    status: 'empty',
    lastEmptied: new Date('2024-01-19'),
    nextEmptyDate: new Date('2024-01-24'),
    type: 'general',
    maintenanceRequired: false
  },
  {
    id: '5',
    name: 'سطل زباله تجریش ۲',
    location: {
      lat: 35.8047,
      lng: 51.4350,
      address: 'میدان تجریش، نزدیک بازار'
    },
    capacity: 150,
    currentLevel: 75,
    status: 'half',
    lastEmptied: new Date('2024-01-17'),
    nextEmptyDate: new Date('2024-01-22'),
    type: 'organic',
    maintenanceRequired: false
  },
  {
    id: '6',
    name: 'سطل زباله تجریش ۳',
    location: {
      lat: 35.8040,
      lng: 51.4340,
      address: 'میدان تجریش، نزدیک مسجد'
    },
    capacity: 150,
    currentLevel: 140,
    status: 'full',
    lastEmptied: new Date('2024-01-12'),
    nextEmptyDate: new Date('2024-01-17'),
    type: 'general',
    maintenanceRequired: false
  },
  {
    id: '7',
    name: 'سطل زباله پارک ملت ۱',
    location: {
      lat: 35.7749,
      lng: 51.4194,
      address: 'پارک ملت، نزدیک درب ورودی'
    },
    capacity: 100,
    currentLevel: 30,
    status: 'empty',
    lastEmptied: new Date('2024-01-20'),
    nextEmptyDate: new Date('2024-01-25'),
    type: 'recyclable',
    maintenanceRequired: false
  },
  {
    id: '8',
    name: 'سطل زباله پارک ملت ۲',
    location: {
      lat: 35.7752,
      lng: 51.4199,
      address: 'پارک ملت، نزدیک کافه'
    },
    capacity: 100,
    currentLevel: 80,
    status: 'half',
    lastEmptied: new Date('2024-01-16'),
    nextEmptyDate: new Date('2024-01-21'),
    type: 'general',
    maintenanceRequired: false
  },
  {
    id: '9',
    name: 'سطل زباله پارک ملت ۳',
    location: {
      lat: 35.7746,
      lng: 51.4189,
      address: 'پارک ملت، نزدیک زمین ورزشی'
    },
    capacity: 100,
    currentLevel: 95,
    status: 'full',
    lastEmptied: new Date('2024-01-14'),
    nextEmptyDate: new Date('2024-01-19'),
    type: 'organic',
    maintenanceRequired: false
  },
  {
    id: '10',
    name: 'سطل زباله بازار ۱',
    location: {
      lat: 35.6719,
      lng: 51.4243,
      address: 'بازار تهران، ورودی اصلی'
    },
    capacity: 200,
    currentLevel: 180,
    status: 'full',
    lastEmptied: new Date('2024-01-11'),
    nextEmptyDate: new Date('2024-01-16'),
    type: 'general',
    maintenanceRequired: false
  },
  {
    id: '11',
    name: 'سطل زباله بازار ۲',
    location: {
      lat: 35.6722,
      lng: 51.4248,
      address: 'بازار تهران، نزدیک مسجد امام'
    },
    capacity: 200,
    currentLevel: 120,
    status: 'full',
    lastEmptied: new Date('2024-01-13'),
    nextEmptyDate: new Date('2024-01-18'),
    type: 'recyclable',
    maintenanceRequired: false
  },
  {
    id: '12',
    name: 'سطل زباله بازار ۳',
    location: {
      lat: 35.6716,
      lng: 51.4238,
      address: 'بازار تهران، نزدیک ترمینال'
    },
    capacity: 200,
    currentLevel: 60,
    status: 'half',
    lastEmptied: new Date('2024-01-18'),
    nextEmptyDate: new Date('2024-01-23'),
    type: 'general',
    maintenanceRequired: false
  },
  {
    id: '13',
    name: 'سطل زباله پارک لاله ۱',
    location: {
      lat: 35.7696,
      lng: 51.4097,
      address: 'پارک لاله، نزدیک درب ورودی'
    },
    capacity: 120,
    currentLevel: 25,
    status: 'empty',
    lastEmptied: new Date('2024-01-21'),
    nextEmptyDate: new Date('2024-01-26'),
    type: 'general',
    maintenanceRequired: false
  },
  {
    id: '14',
    name: 'سطل زباله پارک لاله ۲',
    location: {
      lat: 35.7699,
      lng: 51.4102,
      address: 'پارک لاله، نزدیک رستوران'
    },
    capacity: 120,
    currentLevel: 70,
    status: 'half',
    lastEmptied: new Date('2024-01-15'),
    nextEmptyDate: new Date('2024-01-20'),
    type: 'organic',
    maintenanceRequired: false
  },
  {
    id: '15',
    name: 'سطل زباله پارک لاله ۳',
    location: {
      lat: 35.7693,
      lng: 51.4092,
      address: 'پارک لاله، نزدیک دریاچه'
    },
    capacity: 120,
    currentLevel: 100,
    status: 'full',
    lastEmptied: new Date('2024-01-13'),
    nextEmptyDate: new Date('2024-01-18'),
    type: 'recyclable',
    maintenanceRequired: false
  }
]

export const mockDashboardStats = {
  totalTrashBins: 15,
  totalLocations: 5,
  binsByStatus: {
    empty: 3,
    half: 6,
    full: 5,
    overflow: 1
  },
  binsByType: {
    general: 8,
    recyclable: 4,
    organic: 3,
    hazardous: 0
  },
  maintenanceRequired: 1,
  overdueForEmptying: 2
}
