import type { VehicleInfo, VehicleType } from '../types'

export const VEHICLES: Record<VehicleType, VehicleInfo> = {
  hiace: { type: 'hiace', name: 'হায়েস', seats: 10, image: '/cars/hiace.png', tagline: 'পুরো গাড়ি বা সিট শেয়ারের জন্য সেরা' },
  noah: { type: 'noah', name: 'নোহা', seats: 7, image: '/cars/noah.png', tagline: 'ছোট পরিবারের জন্য আরামদায়ক' },
  premio: { type: 'premio', name: 'প্রিমিও', seats: 4, image: '/cars/premio.png', tagline: 'কম যাত্রী, দ্রুত যাত্রা' },
  allion: { type: 'allion', name: 'অ্যালিয়ন', seats: 4, image: '/cars/allion.png', tagline: 'নতুন ও আরামদায়ক সেডান' },
  axio: { type: 'axio', name: 'এক্সিও', seats: 4, image: '/cars/axio.png', tagline: 'কম খরচে আরামের সেডান' },
  fielder: { type: 'fielder', name: 'ফিল্ডার', seats: 4, image: '/cars/fielder.png', tagline: 'বেশি লাগেজের জন্য স্টেশন ওয়াগন' },
}

export const VEHICLE_ORDER: VehicleType[] = ['hiace', 'noah', 'premio', 'allion', 'axio', 'fielder']

export function isVehicleType(v: string | null): v is VehicleType {
  return v !== null && v in VEHICLES
}
