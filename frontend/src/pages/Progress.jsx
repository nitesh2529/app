import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Plus } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import Sidebar from '@/components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Progress = () => {
  const [progressData, setProgressData] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    weight: '',
    calories_burned: '',
    workout_duration: '',
    exercises_completed: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('gym_token');
      const response = await axios.get(`${API}/progress`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProgressData(response.data);
    } catch (error) {
      toast.error('Failed to load progress data');
    }
  };

  const handleAddProgress = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('gym_token');
      await axios.post(
        `${API}/progress`,
        {
          weight: formData.weight ? parseFloat(formData.weight) : null,
          calories_burned: parseFloat(formData.calories_burned),
          workout_duration: parseInt(formData.workout_duration),
          exercises_completed: parseInt(formData.exercises_completed)
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Progress logged!');
      setShowAddForm(false);
      setFormData({
        weight: '',
        calories_burned: '',
        workout_duration: '',
        exercises_completed: ''
      });
      fetchProgress();
    } catch (error) {
      toast.error('Failed to log progress');
    } finally {
      setLoading(false);
    }
  };

  const chartData = progressData.slice(0, 10).reverse().map(p => ({
    date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    calories: p.calories_burned,
    duration: p.workout_duration,
    weight: p.weight
  }));

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-10 noise-bg" data-testid="progress-page">
        <div className="flex justify-between items-center mb-10">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl"
            data-testid="progress-title"
          >
            PROGRESS TRACKING
          </motion.h1>
          <Button 
            onClick={() => setShowAddForm(!showAddForm)} 
            className="primary-btn"
            data-testid="add-progress-btn"
          >
            <Plus className="w-5 h-5 mr-2" />
            LOG PROGRESS
          </Button>
        </div>

        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-10"
          >
            <Card className="card-dark" data-testid="progress-form">
              <CardHeader>
                <CardTitle className="text-2xl">LOG TODAY'S PROGRESS</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddProgress} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    type="number"
                    placeholder="Weight (kg) - Optional"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    data-testid="progress-weight-input"
                  />
                  <Input
                    type="number"
                    placeholder="Calories Burned"
                    value={formData.calories_burned}
                    onChange={(e) => setFormData({ ...formData, calories_burned: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="progress-calories-input"
                  />
                  <Input
                    type="number"
                    placeholder="Workout Duration (minutes)"
                    value={formData.workout_duration}
                    onChange={(e) => setFormData({ ...formData, workout_duration: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="progress-duration-input"
                  />
                  <Input
                    type="number"
                    placeholder="Exercises Completed"
                    value={formData.exercises_completed}
                    onChange={(e) => setFormData({ ...formData, exercises_completed: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="progress-exercises-input"
                  />
                  <Button type="submit" className="primary-btn md:col-span-2" disabled={loading} data-testid="progress-submit-btn">
                    {loading ? 'LOGGING...' : 'LOG PROGRESS'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          <Card className="card-dark" data-testid="calories-chart">
            <CardHeader>
              <CardTitle className="text-2xl">CALORIES BURNED</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                    <XAxis dataKey="date" stroke="#A1A1AA" />
                    <YAxis stroke="#A1A1AA" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181B', border: '1px solid #27272A', borderRadius: '0.5rem' }}
                      labelStyle={{ color: '#FAFAFA' }}
                    />
                    <Bar dataKey="calories" fill="#CCFF00" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-20 text-muted-foreground" data-testid="no-calories-data">No data yet</div>
              )}
            </CardContent>
          </Card>

          <Card className="card-dark" data-testid="weight-chart">
            <CardHeader>
              <CardTitle className="text-2xl">WEIGHT TRACKING</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.filter(d => d.weight).length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData.filter(d => d.weight)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                    <XAxis dataKey="date" stroke="#A1A1AA" />
                    <YAxis stroke="#A1A1AA" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181B', border: '1px solid #27272A', borderRadius: '0.5rem' }}
                      labelStyle={{ color: '#FAFAFA' }}
                    />
                    <Line type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={3} dot={{ fill: '#3B82F6', r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-20 text-muted-foreground" data-testid="no-weight-data">No weight data yet</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Progress;
