import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Brain, Dumbbell, Calculator, Apple, TrendingUp, Calendar, User } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const links = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, testId: 'nav-dashboard' },
    { path: '/ai-assistant', label: 'AI Assistant', icon: Brain, testId: 'nav-ai' },
    { path: '/exercises', label: 'Exercises', icon: Dumbbell, testId: 'nav-exercises' },
    { path: '/calculator', label: 'Calculator', icon: Calculator, testId: 'nav-calculator' },
    { path: '/diet', label: 'Diet Plans', icon: Apple, testId: 'nav-diet' },
    { path: '/progress', label: 'Progress', icon: TrendingUp, testId: 'nav-progress' },
    { path: '/planner', label: 'Planner', icon: Calendar, testId: 'nav-planner' },
    { path: '/profile', label: 'Profile', icon: User, testId: 'nav-profile' },
  ];

  return (
    <div className="w-64 h-screen bg-zinc-900 border-r border-zinc-800 fixed left-0 top-0 flex flex-col" data-testid="sidebar">
      <div className="p-8">
        <h1 className="text-3xl font-extrabold text-primary" data-testid="sidebar-logo">GYM.AI</h1>
      </div>
      <nav className="flex-1 px-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`sidebar-link flex items-center gap-4 px-4 py-4 mb-2 rounded-md ${isActive ? 'active' : ''}`}
              data-testid={link.testId}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
