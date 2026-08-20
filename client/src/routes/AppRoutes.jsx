import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import ProfilePage from '../pages/ProfilePage';
import ProjectsPage from '../pages/ProjectsPage';
import TasksPage from '../pages/TasksPage';
import TeamPage from '../pages/TeamPage';
import UsersPage from '../pages/UsersPage';
import AdminPage from '../pages/AdminPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import AuthCallbackPage from '../pages/AuthCallbackPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Protected Routes - All Authenticated Roles (user/employee, manager, admin) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/tasks" element={<TasksPage />} />
      </Route>

      {/* Protected Routes - Manager & Admin Only */}
      <Route element={<ProtectedRoute allowedRoles={['manager', 'admin']} />}>
        <Route path="/team" element={<TeamPage />} />
      </Route>

      {/* Protected Routes - Admin Only */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/users" element={<UsersPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
