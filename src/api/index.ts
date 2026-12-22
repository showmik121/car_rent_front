// API স্তর। এখন নকল ডাটা ফেরত দেয়; ব্যাকএন্ড তৈরি হলে এখানে fetch() বসবে।
import { DRIVERS, DRIVER_BOOKINGS, DRIVER_STATS, MY_TRIP, PRIVATE_FARES, RETURN_POSTS, SHARE_POSTS } from '../data/mock'
import type { DriverPublic, FareQuote, VehicleType } from '../types'

const delay = <T,>(data: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(data), ms))

/** অনুমোদিত ড্রাইভার, রেটিং বেশি আগে। ভাড়া থাকে না। */
export function listDrivers(type?: VehicleType): Promise<DriverPublic[]> {
  const list = DRIVERS.filter((d) => d.verified && (!type || d.vehicleType === type)).sort((a, b) => b.rating - a.rating)
  return delay(list)
}

export function getDriver(id: string): Promise<DriverPublic | undefined> {
  return delay(DRIVERS.find((d) => d.id === id))
}

/** গাড়ির ধরন অনুযায়ী কয়জন ড্রাইভার এখন আছে */
export function vehicleSummary(): Promise<Record<VehicleType, number>> {
  const counts = { hiace: 0, noah: 0, premio: 0, allion: 0, axio: 0, fielder: 0 } as Record<VehicleType, number>
  DRIVERS.forEach((d) => { if (d.verified) counts[d.vehicleType] += 1 })
  return delay(counts)
}

/**
 * বুকিং পাঠানোর পর ড্রাইভারের ভাড়া।
 * সত্যিকার সার্ভারে এটা শুধু লগইন করা বুককারী আর অ্যাডমিনকে দেবে।
 */
export function requestBookingQuote(driverId: string): Promise<FareQuote> {
  return delay({ driverId, listedFare: PRIVATE_FARES[driverId] ?? 2400, negotiable: true }, 400)
}

export interface BookingInput {
  driverId: string
  date: string
  time: string
  pickup: string
  passengers: number
  agreedFare: number
}

export function confirmBooking(input: BookingInput): Promise<{ tripId: string }> {
  void input
  return delay({ tripId: 't1' }, 400)
}

export const listSharePosts = () => delay(SHARE_POSTS)
export const getSharePost = (id: string) => delay(SHARE_POSTS.find((p) => p.id === id))
export const listReturnPosts = () => delay(RETURN_POSTS.filter((p) => p.expiresAt > Date.now()))
export const getMyTrip = () => delay(MY_TRIP)
export const listDriverBookings = () => delay(DRIVER_BOOKINGS)
export const getDriverStats = () => delay(DRIVER_STATS)
