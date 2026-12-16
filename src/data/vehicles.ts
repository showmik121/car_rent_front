import type { VehicleInfo, VehicleType } from '../types'

export const VEHICLES: Record<VehicleType, VehicleInfo> = {
  hiace: { type: 'hiace', brand: 'Toyota', name: 'HiAce', fullName: 'Toyota HiAce', seats: 10, image: '/cars/hiace.png', tagline: 'পুরো গাড়ি বা সিট শেয়ারের জন্য সেরা' },
  noah: { type: 'noah', brand: 'Toyota', name: 'Noah', fullName: 'Toyota Noah', seats: 7, image: '/cars/noah.png', tagline: 'ছোট পরিবারের জন্য আরামদায়ক' },
  premio: { type: 'premio', brand: 'Toyota', name: 'Premio', fullName: 'Toyota Premio', seats: 4, image: '/cars/premio.png', tagline: 'কম যাত্রী, দ্রুত যাত্রা' },
  allion: { type: 'allion', brand: 'Toyota', name: 'Allion', fullName: 'Toyota Allion', seats: 4, image: '/cars/allion.png', tagline: 'নতুন ও আরামদায়ক সেডান' },
  axio: { type: 'axio', brand: 'Toyota', name: 'Axio', fullName: 'Toyota Axio', seats: 4, image: '/cars/axio.png', tagline: 'কম খরচে আরামের সেডান' },
  fielder: { type: 'fielder', brand: 'Toyota', name: 'Fielder', fullName: 'Toyota Fielder', seats: 4, image: '/cars/fielder.png', tagline: 'বেশি লাগেজের জন্য স্টেশন ওয়াগন' },
}

export const VEHICLE_ORDER: VehicleType[] = ['hiace', 'noah', 'premio', 'allion', 'axio', 'fielder']

export function isVehicleType(v: string | null): v is VehicleType {
  return v !== null && v in VEHICLES
}
