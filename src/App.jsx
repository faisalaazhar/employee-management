import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminLayout from './pages/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ScheduleManager from './pages/ScheduleManager';
import ShiftViewer from './pages/ShiftViewer';
import Payroll from './pages/Payroll';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/login' element={<Login />} />

          <Route
            path='/employee'
            element={
              <ProtectedRoute requiredRole='employee'>
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />

          {/* <Route
            path='/admin'
            element={
              <ProtectedRoute requiredRole='admin'>
                <AdminDashboard />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path='/admin'
            element={
              <ProtectedRoute>
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path='users' element={<ManageUsers />} />
            <Route path='schedule' element={<ScheduleManager />} />
            <Route path='shifts' element={<ShiftViewer />} />
            <Route path='payroll' element={<Payroll />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
