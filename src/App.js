import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './Admin/Components/Sidebar';
import Dashboard from './Admin/Components/Dashboard';
import JobMaster from './Admin/Components/JobMaster';
import RegisteredUser from './Admin/Components/RegisteredUser';
import AdminLogin from './Admin/Components/AdminLogin';
import JobPortal from './Employee/Components/JobPortal';
import SavedJob from './Employee/Components/SavedJob';
import EmployeeRegistration from './Employee/Components/EmployeeRegistration';
import EmployeeLogin from './Employee/Components/EmployeeLogin';
import Layout from './Employee/Components/Layout';
import PaymentScreen from './Employee/Components/PaymentScreen';
import ForgotPassword from './Employee/Components/ForgotPassword';
import ResetPassword from './Employee/Components/ResetPassword';
import TermsAndConditions from './Employee/Components/TermsAndConditions';


import { useSelector } from 'react-redux';

function App() {
  const isEmployeeLoggedIn = useSelector((state) => state.auth.isAuthenticated);
  const isAdminLoggedIn = useSelector((state) => state.admin.isAuthenticated);

  // Employee Protected Route
  const ProtectedEmployeeRoute = ({ children }) => {
    if (!isEmployeeLoggedIn) {
      return <Navigate to="/login" />;
    }
    return children;
  };

  // Admin Protected Route
  const ProtectedAdminRoute = ({ children }) => {
    if (!isAdminLoggedIn) {
      return <Navigate to="/admin/login" />;
    }
    return children;
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Employee routes */}
        <Route path="/" element={<Layout />}>
          <Route path="paymentscreen" element={<PaymentScreen />} />
          <Route
            index
            element={
              <ProtectedEmployeeRoute>
                <JobPortal />
              </ProtectedEmployeeRoute>
            }
          />
          <Route
            path="saved-job"
            element={
              <ProtectedEmployeeRoute>
                <SavedJob />
              </ProtectedEmployeeRoute>
            }
          />

           {/* <Route 
          path="/jobs" 
          element={
            // <ProtectedRoute>
              <JobPortal />
            // </ProtectedRoute>
          } 
        /> */}
          <Route path="register" element={<EmployeeRegistration />} />
          <Route path="login" element={<EmployeeLogin />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword/>} />
          <Route path="terms&conditions" element={<TermsAndConditions/>} />

          


        </Route>

        {/* Admin login (NO sidebar) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin protected routes (with sidebar) */}
        <Route path="/admin" element={<Sidebar />}>
          <Route
            index
            element={
              <ProtectedAdminRoute>
                <Dashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="job"
            element={
              <ProtectedAdminRoute>
                <JobMaster />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="register-user"
            element={
              <ProtectedAdminRoute>
                <RegisteredUser />
              </ProtectedAdminRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
