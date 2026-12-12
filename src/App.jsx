import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './context/Language'
import AuthLayout from './components/AuthLayout'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import CitizenDashboard from './pages/CitizenDashboard'
import AdminDashboard from './pages/AdminDashboard'
import AdminReports from './pages/AdminReports'
import AdminResolved from './pages/AdminResolved'
import Hotspots from './pages/Hotspots'
import AdminCitizens from './pages/AdminCitizens'
import AdminCitizenDetails from './pages/AdminCitizenDetails'
import AdminWorkers from './pages/AdminWorkers'
import AdminTeams from './pages/AdminTeams'
import NewReport from './pages/NewReport'
import MyReports from './pages/MyReports'
import ReportDetails from './pages/ReportDetails'
import Tasks from './pages/Tasks'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route path="/citizen" element={<AppLayout role="CITIZEN" />}>
            <Route index element={<CitizenDashboard />} />
            <Route path="new" element={<NewReport />} />
            <Route path="reports" element={<MyReports />} />
            <Route path="reports/:code" element={<ReportDetails />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="/maintenance" element={<AppLayout role="MAINTENANCE" />}>
            <Route index element={<Dashboard />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="tasks/:code" element={<ReportDetails />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="/admin" element={<AppLayout role="ADMIN" />}>
            <Route index element={<AdminDashboard />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="reports/category/:type" element={<AdminReports />} />
            <Route path="reports/:code" element={<ReportDetails />} />
            <Route path="resolved" element={<AdminResolved />} />
            <Route path="hotspots" element={<Hotspots />} />
            <Route path="citizens" element={<AdminCitizens />} />
            <Route path="citizens/:username" element={<AdminCitizenDetails />} />
            <Route path="workers" element={<AdminWorkers />} />
            <Route path="teams" element={<AdminTeams />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}