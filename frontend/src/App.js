import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AIAssistant from './pages/AIAssistant';
import ExerciseLibrary from './pages/ExerciseLibrary';
import CalorieCalculator from './pages/CalorieCalculator';
import DietPlans from './pages/DietPlans';
import Progress from './pages/Progress';
import WorkoutPlanner from './pages/WorkoutPlanner';
import Profile from './pages/Profile';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('gym_token');
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/ai-assistant" element={<ProtectedRoute><AIAssistant /></ProtectedRoute>} />
          <Route path="/exercises" element={<ProtectedRoute><ExerciseLibrary /></ProtectedRoute>} />
          <Route path="/calculator" element={<ProtectedRoute><CalorieCalculator /></ProtectedRoute>} />
          <Route path="/diet" element={<ProtectedRoute><DietPlans /></ProtectedRoute>} />
          <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
          <Route path="/planner" element={<ProtectedRoute><WorkoutPlanner /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
