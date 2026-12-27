import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'motion/react';

import { useAuth } from '../context/AuthContext';
import { AppPageSkeleton } from '../components/Skeletons';
import { PAGE_MOTION } from '../utils/motion';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import Home from '../pages/Home';
import Features from '../pages/Features';
import Dashboard from '../pages/Dashboard';
import Workspace from '../pages/Workspace';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';
import Team from '../pages/Team';
import ResetPassword from '../pages/ResetPassword';
import AllTasks from '../pages/AllTasks';
import Contact from '../pages/Contact';

const LandingRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return <AppPageSkeleton />;
  if (user) return <Navigate to="/dashboard" replace />;

  return <Home />;
};

const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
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
          <Route path="/team" element={<Team />} />
          <Route path="/projects/:projectId" element={<Workspace />} />
          <Route path="/profile" element={<Profile />} />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Motion.div>
    </AnimatePresence>
  );
};

export default AppRoutes;
