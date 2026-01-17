import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Flame, Clock, TrendingUp } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import Sidebar from '@/components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCalories: 0,
    totalWorkouts: 0,
    totalDuration: 0,
    avgCaloriesPerDay: 0
  });
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('gym_token');
      const response = await axios.get(`${API}/progress`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const data = response.data;
      const totalCalories = data.reduce((sum, p) => sum + p.calories_burned, 0);
      const totalWorkouts = data.reduce((sum, p) => sum + p.exercises_completed, 0);
      const totalDuration = data.reduce((sum, p) => sum + p.workout_duration, 0);
      
      setStats({
        totalCalories,
        totalWorkouts,
        totalDuration,
        avgCaloriesPerDay: data.length > 0 ? Math.round(totalCalories / data.length) : 0
      });

      const chartData = data.slice(0, 7).reverse().map(p => ({
        date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        calories: p.calories_burned,
        duration: p.workout_duration
      }));
      setProgressData(chartData);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'TOTAL CALORIES', value: stats.totalCalories, icon: Flame, color: 'text-primary', testId: 'stat-calories' },
    { title: 'WORKOUTS', value: stats.totalWorkouts, icon: Activity, color: 'text-secondary', testId: 'stat-workouts' },
    { title: 'MINUTES', value: stats.totalDuration, icon: Clock, color: 'text-primary', testId: 'stat-duration' },
    { title: 'AVG/DAY', value: stats.avgCaloriesPerDay, icon: TrendingUp, color: 'text-secondary', testId: 'stat-avg' },
  ];

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-10 noise-bg" data-testid="dashboard">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl mb-10"
          data-testid="dashboard-title"
        >
          DASHBOARD
        </motion.h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="card-dark hover-lift" data-testid={stat.testId}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <Icon className={`w-10 h-10 ${stat.color}`} />
                    </div>
                    <div className="text-4xl font-bold mb-2">{stat.value}</div>
                    <div className="text-sm text-muted-foreground uppercase tracking-wider">{stat.title}</div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="card-dark" data-testid="progress-chart">
            <CardHeader>
              <CardTitle className="text-2xl">PROGRESS (LAST 7 DAYS)</CardTitle>
            </CardHeader>
            <CardContent>
              {progressData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                    <XAxis dataKey="date" stroke="#A1A1AA" />
                    <YAxis stroke="#A1A1AA" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181B', border: '1px solid #27272A', borderRadius: '0.5rem' }}
                      labelStyle={{ color: '#FAFAFA' }}
                    />
                    <Line type="monotone" dataKey="calories" stroke="#CCFF00" strokeWidth={3} dot={{ fill: '#CCFF00', r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-20 text-muted-foreground" data-testid="no-progress-data">
                  No progress data yet. Start tracking your workouts!
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
          <Card className="card-dark" data-testid="quick-stats-card">
            <CardHeader>
              <CardTitle className="text-2xl">QUICK STATS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-zinc-950 rounded-md">
                  <span className="text-muted-foreground">Total Exercises</span>
                  <span className="text-2xl font-bold text-primary">{stats.totalWorkouts}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-zinc-950 rounded-md">
                  <span className="text-muted-foreground">Avg Duration</span>
                  <span className="text-2xl font-bold text-secondary">{stats.totalWorkouts > 0 ? Math.round(stats.totalDuration / stats.totalWorkouts) : 0} min</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-dark" data-testid="motivation-card">
            <CardHeader>
              <CardTitle className="text-2xl">KEEP PUSHING</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Great work! You've burned <span className="text-primary font-bold">{stats.totalCalories}</span> calories. 
                Keep the momentum going and reach your fitness goals!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
