import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User as UserIcon, LogOut } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    weight: '',
    height: '',
    fitness_goal: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('gym_token');
      const response = await axios.get(`${API}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
      setFormData({
        name: response.data.name || '',
        age: response.data.age || '',
        weight: response.data.weight || '',
        height: response.data.height || '',
        fitness_goal: response.data.fitness_goal || 'general_fitness'
      });
    } catch (error) {
      toast.error('Failed to load profile');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('gym_token');
      const updateData = {
        name: formData.name,
        age: formData.age ? parseInt(formData.age) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        fitness_goal: formData.fitness_goal
      };
      await axios.put(`${API}/user/profile`, updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Profile updated!');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('gym_token');
    localStorage.removeItem('gym_user');
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-10 noise-bg" data-testid="profile-page">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl mb-10"
          data-testid="profile-title"
        >
          PROFILE
        </motion.h1>

        <div className="max-w-3xl">
          <Card className="card-dark mb-8" data-testid="profile-info-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl flex items-center gap-3">
                  <UserIcon className="w-8 h-8 text-primary" />
                  PERSONAL INFORMATION
                </CardTitle>
                <Button onClick={handleLogout} className="secondary-btn" data-testid="logout-btn">
                  <LogOut className="w-5 h-5 mr-2" />
                  LOGOUT
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdate} className="space-y-6">
                <div>
                  <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Full Name</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="profile-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Email</label>
                  <Input
                    value={profile?.email || ''}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    disabled
                    data-testid="profile-email-display"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Age</label>
                    <Input
                      type="number"
                      placeholder="Age"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="bg-zinc-950 border-zinc-800 h-12"
                      data-testid="profile-age-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Weight (kg)</label>
                    <Input
                      type="number"
                      placeholder="Weight"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="bg-zinc-950 border-zinc-800 h-12"
                      data-testid="profile-weight-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Height (cm)</label>
                    <Input
                      type="number"
                      placeholder="Height"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="bg-zinc-950 border-zinc-800 h-12"
                      data-testid="profile-height-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Fitness Goal</label>
                  <Select value={formData.fitness_goal} onValueChange={(v) => setFormData({ ...formData, fitness_goal: v })}>
                    <SelectTrigger className="bg-zinc-950 border-zinc-800 h-12" data-testid="profile-goal-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weight_loss">Weight Loss</SelectItem>
                      <SelectItem value="muscle_gain">Muscle Gain</SelectItem>
                      <SelectItem value="endurance">Endurance</SelectItem>
                      <SelectItem value="general_fitness">General Fitness</SelectItem>
                      <SelectItem value="flexibility">Flexibility</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full primary-btn" disabled={loading} data-testid="profile-update-btn">
                  {loading ? 'UPDATING...' : 'UPDATE PROFILE'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
