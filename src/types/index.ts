export type VehicleType = 'hiace' | 'noah' | 'premio' | 'allion' | 'axio' | 'fielder'

export interface VehicleInfo {
  type: VehicleType
  brand: string
  /** মডেল, যেমন HiAce */
  name: string
  /** ব্র্যান্ড ও মডেল, যেমন Toyota HiAce */
  fullName: string
  seats: number
  image: string
  tagline: string
}

export type Availability = { kind: 'now' } | { kind: 'at'; time: string }

/** তালিকায় দেখানোর মতো তথ্য। ভাড়া এখানে নেই: ড্রাইভারের ভাড়া পাবলিক নয়। */
export interface DriverPublic {
  id: string
  /** গাড়ির নাম্বার প্লেট */
  plate?: string
  name: string
  initial: string
  rating: number
  trips: number
  vehicleType: VehicleType
  model: string
  year: number
  features: string[]
  condition: string
  stand: string
  availability: Availability
  verified: boolean
}

/** বুকিং পাঠানোর পর শুধু বুককারী ও অ্যাডমিন এটা পায়। */
export interface FareQuote {
  driverId: string
  listedFare: number
  negotiable: true
}

export interface SeatSharePost {
  id: string
  hostName: string
  hostInitial: string
  departAt: string
  pickup: string
  seats: 1 | 2
  /** হোস্টের লেখা শুরুর ভাড়া, চূড়ান্ত নয় */
  askingPrice: number
  /** শুধু নারী সহযাত্রী: হোস্ট নারী হলেই পোস্ট করা যায়, শুধু নারী যাত্রী রিকোয়েস্ট পাঠাতে পারে */
  womenOnly?: boolean
}

export interface ReturnPost {
  id: string
  driverId: string
  driverName: string
  driverInitial: string
  rating: number
  vehicleType: VehicleType
  seatsFree: number
  postedAt: number
  expiresAt: number
}

export type TripStep = 'requested' | 'fare_agreed' | 'departing' | 'arrived' | 'rated'

export interface Trip {
  id: string
  plate?: string
  driverId: string
  driverName: string
  driverInitial: string
  vehicleType: VehicleType
  model: string
  departAt: string
  agreedFare: number
  step: TripStep
}

export interface DriverBooking {
  id: string
  passengerName: string
  passengerInitial: string
  when: string
  passengers: number
  status: 'new' | 'pending' | 'confirmed'
  agreedFare?: number
}

export interface DriverStats {
  weekTrips: number
  rating: number
  dues: number
}
