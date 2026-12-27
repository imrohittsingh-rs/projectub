import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion as Motion } from 'motion/react';

import { useAuth } from '../context/AuthContext';
import { AppPageSkeleton } from '../components/Skeletons';
import { PAGE_MOTION } from '../utils/motion';
import Home from '../pages/Home';

const Login = lazy(() => import('../pages/Login'));
const Signup = lazy(() => import('../pages/Signup'));
const Features = lazy(() => import('../pages/Features'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Workspace = lazy(() => import('../pages/Workspace'));
const Profile = lazy(() => import('../pages/Profile'));
const NotFound = lazy(() => import('../pages/NotFound'));
const Team = lazy(() => import('../pages/Team'));
const ResetPassword = lazy(() => import('../pages/ResetPassword'));
const AllTasks = lazy(() => import('../pages/AllTasks'));
const Calendar = lazy(() => import('../pages/Calendar'));
const Contact = lazy(() => import('../pages/Contact'));

const APP_PREFIXES = ['/dashboard', '/tasks', '/calendar', '/projects', '/profile', '/team'];

const LandingRoute = () => {
  const { user, loading } = useAuth();

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return <Home />;
};

const AppRoutes = () => {
  const location = useLocation();
  const isAppRoute = APP_PREFIXES.some(
    (prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`),
  );

  return (
    <Suspense fallback={isAppRoute ? <AppPageSkeleton /> : null}>
      <Motion.div key={location.pathname} {...PAGE_MOTION}>
        <Routes location={location}>
          {/* Public routes */}
          <Route path="/" element={<LandingRoute />} />
          <Route path="/features" element={<Features />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/reset-password/:resetToken" element={<ResetPassword />} />

          {/* Protected app routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<AllTasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/team" element={<Team />} />
          <Route path="/projects/:projectId" element={<Workspace />} />
          <Route path="/profile" element={<Profile />} />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Motion.div>
    </Suspense>
  );
};

export default AppRoutes;
