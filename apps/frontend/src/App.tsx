import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CustomerLayout from './components/layout/CustomerLayout';
import HomePage from './pages/home/HomePage';
import ServicesPage from './pages/services/ServicesPage';
import BookingPage from './pages/booking/BookingPage';
import AboutPage from './pages/about/AboutPage';
import ContactPage from './pages/contact/ContactPage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CustomerDashboard from './pages/dashboard/CustomerDashboard';
import ProfilePage from './pages/dashboard/ProfilePage';
import VehicleDetail from './pages/dashboard/VehicleDetail';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBookings from './pages/admin/AdminBookings';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminLocations from './pages/admin/AdminLocations';
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard';
import TechnicianDashboard from './pages/technician/TechnicianDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import ProtectedRoute from './components/routing/ProtectedRoute';
import { Toaster } from './components/ui/Toaster';

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* All public + customer routes share Navbar + Footer */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Customer protected pages (also get Navbar+Footer) */}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/vehicles/:id" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <VehicleDetail />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute allowedRoles={['customer']}>
              <ProfilePage />
            </ProtectedRoute>
          } />
        </Route>

        {/* Auth — no layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Staff dashboards — no public layout */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/bookings" element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <AdminBookings />
          </ProtectedRoute>
        } />
        <Route path="/admin/orders" element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <AdminOrders />
          </ProtectedRoute>
        } />
        <Route path="/admin/customers" element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <AdminCustomers />
          </ProtectedRoute>
        } />
        <Route path="/admin/locations" element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <AdminLocations />
          </ProtectedRoute>
        } />
        <Route path="/receptionist" element={
          <ProtectedRoute allowedRoles={['receptionist', 'manager', 'super_admin']}>
            <ReceptionistDashboard />
          </ProtectedRoute>
        } />
        <Route path="/technician" element={
          <ProtectedRoute allowedRoles={['technician', 'super_admin']}>
            <TechnicianDashboard />
          </ProtectedRoute>
        } />
        <Route path="/manager" element={
          <ProtectedRoute allowedRoles={['manager', 'super_admin']}>
            <ManagerDashboard />
          </ProtectedRoute>
        } />
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

export default App;
