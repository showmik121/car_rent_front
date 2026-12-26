import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { RequireAuth } from './components/RequireAuth'
import { DriverLayout, PassengerLayout, PlainLayout } from './components/Layout'
import Chat from './pages/Chat'
import ChooseRide from './pages/ChooseRide'
import DriverProfile from './pages/DriverProfile'
import Drivers from './pages/Drivers'
import DriverCommunity from './pages/driver/Community'
import DriverCommunityPost from './pages/driver/CommunityPost'
import DriverDashboard from './pages/driver/Dashboard'
import Home from './pages/Home'
import Login from './pages/Login'
import MyTrip from './pages/MyTrip'
import PlaceSearch from './pages/PlaceSearch'
import Profile from './pages/Profile'
import Placeholder from './pages/Placeholder'
import ReturnTrips from './pages/ReturnTrips'
import SeatShare from './pages/SeatShare'
import ShareChat from './pages/ShareChat'
import ShareNew from './pages/ShareNew'

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    // যাত্রীর পেজ: ড্রাইভার ঢুকলে নিজের ড্যাশবোর্ডে ফিরে যায়
    element: <RequireAuth role="passenger" />,
    children: [
      {
        element: <PassengerLayout />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/drivers', element: <Drivers /> },
          { path: '/share', element: <SeatShare /> },
          { path: '/return', element: <ReturnTrips /> },
          { path: '/trip', element: <MyTrip /> },
          { path: '/profile', element: <Profile /> },
        ],
      },
      {
        element: <PlainLayout />,
        children: [
          { path: '/choose', element: <ChooseRide /> },
          { path: '/share/new', element: <ShareNew /> },
          { path: '/share/chat/:kind/:id', element: <ShareChat /> },
          { path: '/places', element: <PlaceSearch /> },
          { path: '/drivers/:id', element: <DriverProfile /> },
          { path: '/chat/:driverId', element: <Chat /> },
        ],
      },
    ],
  },
  {
    // ড্রাইভারের পেজ: যাত্রী ঢুকলে নিজের হোমে ফিরে যায়
    element: <RequireAuth role="driver" />,
    children: [
      {
        path: '/driver',
        element: <DriverLayout />,
        children: [
          { index: true, element: <DriverDashboard /> },
          { path: 'bookings', element: <Placeholder title="বুকিং" /> },
          { path: 'return', element: <Placeholder title="ফিরতি পোস্ট" /> },
          { path: 'community', element: <DriverCommunity /> },
          { path: 'community/:id', element: <DriverCommunityPost /> },
          { path: 'bill', element: <Placeholder title="সাপ্তাহিক বিল" /> },
          { path: 'profile', element: <Profile /> },
        ],
      },
    ],
  },
  { path: '*', element: <PlainLayout />, children: [{ path: '*', element: <Placeholder title="পেজ পাওয়া যায়নি" /> }] },
])

export default function App() {
  return <RouterProvider router={router} />
}
