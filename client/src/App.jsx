import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import ServicesPage from './pages/ServicesPage';
import ContactPage from './pages/ContactPage';
import Login from './pages/Login';
import Register from './pages/Register';

// Customer Pages
import CustomerDashboard from './pages/CustomerDashboard';
import PlaceOrder from './pages/PlaceOrder';
import OrderTracking from './pages/OrderTracking';
import ProfilePage from './pages/ProfilePage';
import QuoteManagement from './pages/QuoteManagement';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminProducts from './pages/AdminProducts';
import AdminQuotes from './pages/AdminQuotes';
import AdminCustomers from './pages/AdminCustomers';

// Route Guards
const RequireAuth = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <span className="text-xs font-semibold uppercase tracking-widest font-poppins">Restoring Session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // If admin tries to access customer or vice versa, redirect to respective home
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      
      {/* PUBLIC PATHS (Wrapped in MainLayout) */}
      <Route path="/" element={<MainLayout><LandingPage /></MainLayout>} />
      <Route path="/services" element={<MainLayout><ServicesPage /></MainLayout>} />
      <Route path="/contact" element={<MainLayout><ContactPage /></MainLayout>} />
      <Route path="/login" element={<MainLayout><Login /></MainLayout>} />
      <Route path="/register" element={<MainLayout><Register /></MainLayout>} />

      {/* CUSTOMER PRIVATE PATHS (Wrapped in DashboardLayout) */}
      <Route 
        path="/dashboard" 
        element={
          <RequireAuth allowedRole="customer">
            <DashboardLayout><CustomerDashboard /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/dashboard/order/new" 
        element={
          <RequireAuth allowedRole="customer">
            <DashboardLayout><PlaceOrder /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/dashboard/orders" 
        element={
          <RequireAuth allowedRole="customer">
            <DashboardLayout><CustomerDashboard /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/dashboard/orders/:id" 
        element={
          <RequireAuth allowedRole="customer">
            <DashboardLayout><OrderTracking /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/dashboard/quotes" 
        element={
          <RequireAuth allowedRole="customer">
            <DashboardLayout><QuoteManagement /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/dashboard/profile" 
        element={
          <RequireAuth allowedRole="customer">
            <DashboardLayout><ProfilePage /></DashboardLayout>
          </RequireAuth>
        } 
      />

      {/* ADMIN PRIVATE PATHS (Wrapped in DashboardLayout) */}
      <Route 
        path="/admin" 
        element={
          <RequireAuth allowedRole="admin">
            <DashboardLayout><AdminDashboard /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/admin/orders" 
        element={
          <RequireAuth allowedRole="admin">
            <DashboardLayout><AdminOrders /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/admin/products" 
        element={
          <RequireAuth allowedRole="admin">
            <DashboardLayout><AdminProducts /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/admin/quotes" 
        element={
          <RequireAuth allowedRole="admin">
            <DashboardLayout><AdminQuotes /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/admin/customers" 
        element={
          <RequireAuth allowedRole="admin">
            <DashboardLayout><AdminCustomers /></DashboardLayout>
          </RequireAuth>
        } 
      />
      <Route 
        path="/admin/profile" 
        element={
          <RequireAuth allowedRole="admin">
            <DashboardLayout><ProfilePage /></DashboardLayout>
          </RequireAuth>
        } 
      />

      {/* Fallback redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

export default App;
