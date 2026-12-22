// নকল ডাটা। ব্যাকএন্ড এলে src/api/index.ts-এর ফাংশনগুলো সত্যিকার API কল করবে, পেজগুলো বদলাতে হবে না।
import type { DriverBooking, DriverPublic, DriverStats, ReturnPost, SeatSharePost, Trip } from '../types'

export const DRIVERS: DriverPublic[] = [
  { id: 'd1', plate: 'ঢাকা মেট্রো ছ-১২-৩৪৫৬', name: 'করিম ভাই', initial: 'ক', rating: 4.9, trips: 120, vehicleType: 'hiace', model: 'Toyota HiAce', year: 2019, features: ['AC', '10 seats'], condition: 'Good', stand: 'Kapasia Bazar Stand', availability: { kind: 'now' }, verified: true },
  { id: 'd2', name: 'রহিম মিয়া', initial: 'র', rating: 4.8, trips: 95, vehicleType: 'premio', model: 'Toyota Premio', year: 2018, features: ['AC', '4 seats'], condition: 'Good', stand: 'Kapasia Bazar Stand', availability: { kind: 'now' }, verified: true },
  { id: 'd3', name: 'জাহিদ ভাই', initial: 'জ', rating: 4.6, trips: 68, vehicleType: 'noah', model: 'Toyota Noah', year: 2017, features: ['AC', '7 seats'], condition: 'Fair', stand: 'Bus Stand', availability: { kind: 'at', time: 'At 10 AM' }, verified: true },
  { id: 'd4', name: 'সোহেল ভাই', initial: 'স', rating: 4.5, trips: 42, vehicleType: 'allion', model: 'Toyota Allion', year: 2020, features: ['AC', '4 seats'], condition: 'New', stand: 'Kapasia Bazar Stand', availability: { kind: 'now' }, verified: true },
  { id: 'd5', name: 'মামুন ভাই', initial: 'মা', rating: 4.7, trips: 81, vehicleType: 'axio', model: 'Toyota Axio', year: 2019, features: ['AC', '4 seats'], condition: 'Good', stand: 'Bus Stand', availability: { kind: 'now' }, verified: true },
  { id: 'd6', name: 'বাবুল ভাই', initial: 'বা', rating: 4.4, trips: 37, vehicleType: 'fielder', model: 'Toyota Fielder', year: 2016, features: ['AC', '4 seats', 'Big luggage'], condition: 'Good', stand: 'Kapasia Bazar Stand', availability: { kind: 'at', time: 'At 12 PM' }, verified: true },
  { id: 'd7', name: 'আলমগীর ভাই', initial: 'আ', rating: 4.8, trips: 150, vehicleType: 'hiace', model: 'Toyota HiAce', year: 2021, features: ['AC', '12 seats'], condition: 'New', stand: 'Bus Stand', availability: { kind: 'now' }, verified: true },
]

/** সার্ভারে থাকবে, পাবলিক API ফেরত দেবে না। শুধু বুকিং কোটে আসে। */
export const PRIVATE_FARES: Record<string, number> = {
  d1: 2400, d2: 2300, d3: 2350, d4: 2500, d5: 2200, d6: 2250, d7: 2500,
}

export const SHARE_POSTS: SeatSharePost[] = [
  { id: 's1', hostName: 'সুমি আপা', hostInitial: 'সু', departAt: 'আজ দুপুর ২:৩০', pickup: 'কাপাসিয়া বাজার', seats: 2, askingPrice: 800 },
  { id: 's2', hostName: 'রফিক ভাই', hostInitial: 'র', departAt: 'আজ বিকাল ৩:০০', pickup: 'বাসস্ট্যান্ড', seats: 1, askingPrice: 1000 },
  { id: 's3', hostName: 'নাজমা আপা', hostInitial: 'ন', departAt: 'কাল সকাল ৮:০০', pickup: 'কাপাসিয়া বাজার', seats: 2, askingPrice: 850, womenOnly: true },
  { id: 's4', hostName: 'শিউলি আপা', hostInitial: 'শি', departAt: 'আজ বিকাল ৪:৩০', pickup: 'কাপাসিয়া বাজার', seats: 1, askingPrice: 900, womenOnly: true },
]

const now = Date.now()
const min = 60_000
export const RETURN_POSTS: ReturnPost[] = [
  { id: 'r1', driverId: 'd1', driverName: 'করিম ভাই', driverInitial: 'ক', rating: 4.9, vehicleType: 'hiace', seatsFree: 2, postedAt: now - 40 * min, expiresAt: now + 80 * min },
  { id: 'r2', driverId: 'd3', driverName: 'জাহিদ ভাই', driverInitial: 'জ', rating: 4.6, vehicleType: 'noah', seatsFree: 1, postedAt: now - 80 * min, expiresAt: now + 40 * min },
  { id: 'r3', driverId: 'd2', driverName: 'রহিম মিয়া', driverInitial: 'র', rating: 4.8, vehicleType: 'premio', seatsFree: 3, postedAt: now - 10 * min, expiresAt: now + 110 * min },
]

export const MY_TRIP: Trip = {
  id: 't1', plate: 'ঢাকা মেট্রো ছ-১২-৩৪৫৬', driverId: 'd1', driverName: 'করিম ভাই', driverInitial: 'ক', vehicleType: 'hiace', model: 'Toyota HiAce', departAt: 'আজ বিকাল ৩:০০', agreedFare: 2300, step: 'departing',
}

export const DRIVER_BOOKINGS: DriverBooking[] = [
  { id: 'b1', passengerName: 'সুমি আপা', passengerInitial: 'সু', when: 'আজ ৩:০০', passengers: 3, status: 'new' },
  { id: 'b2', passengerName: 'রফিক ভাই', passengerInitial: 'র', when: 'কাল ৮:০০', passengers: 2, status: 'pending' },
  { id: 'b3', passengerName: 'নাজমা আপা', passengerInitial: 'না', when: 'আজ ১২:০০', passengers: 3, status: 'confirmed', agreedFare: 2300 },
]

export const DRIVER_STATS: DriverStats = { weekTrips: 18, rating: 4.9, dues: 900 }
