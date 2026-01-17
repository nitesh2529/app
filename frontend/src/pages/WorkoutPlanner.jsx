import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Plus, Check } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import Sidebar from '@/components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WorkoutPlanner = () => {
  const [workouts, setWorkouts] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    scheduled_date: '',
    selected_exercises: []
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWorkouts();
    fetchExercises();
  }, []);

  const fetchWorkouts = async () => {
    try {
      const token = localStorage.getItem('gym_token');
      const response = await axios.get(`${API}/workouts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWorkouts(response.data);
    } catch (error) {
      toast.error('Failed to load workouts');
    }
  };

  const fetchExercises = async () => {
    try {
      const token = localStorage.getItem('gym_token');
      const response = await axios.get(`${API}/exercises`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setExercises(response.data);
    } catch (error) {
      console.error('Failed to load exercises');
    }
  };

  const handleAddWorkout = async (e) => {
    e.preventDefault();
    if (formData.selected_exercises.length === 0) {
      toast.error('Please select at least one exercise');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('gym_token');
      await axios.post(
        `${API}/workouts`,
        {
          title: formData.title,
          exercises: formData.selected_exercises,
          scheduled_date: new Date(formData.scheduled_date).toISOString()
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Workout scheduled!');
      setShowAddForm(false);
      setFormData({ title: '', scheduled_date: '', selected_exercises: [] });
      fetchWorkouts();
    } catch (error) {
      toast.error('Failed to schedule workout');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteWorkout = async (workoutId) => {
    try {
      const token = localStorage.getItem('gym_token');
      await axios.put(
        `${API}/workouts/${workoutId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Workout completed!');
      fetchWorkouts();
    } catch (error) {
      toast.error('Failed to mark workout as complete');
    }
  };

  const toggleExercise = (exerciseId) => {
    setFormData(prev => ({
      ...prev,
      selected_exercises: prev.selected_exercises.includes(exerciseId)
        ? prev.selected_exercises.filter(id => id !== exerciseId)
        : [...prev.selected_exercises, exerciseId]
    }));
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-10 noise-bg" data-testid="workout-planner-page">
        <div className="flex justify-between items-center mb-10">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl"
            data-testid="workout-planner-title"
          >
            WORKOUT PLANNER
          </motion.h1>
          <Button 
            onClick={() => setShowAddForm(!showAddForm)} 
            className="primary-btn"
            data-testid="schedule-workout-btn"
          >
            <Plus className="w-5 h-5 mr-2" />
            SCHEDULE WORKOUT
          </Button>
        </div>

        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-10"
          >
            <Card className="card-dark" data-testid="workout-form">
              <CardHeader>
                <CardTitle className="text-2xl">SCHEDULE NEW WORKOUT</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddWorkout} className="space-y-6">
                  <Input
                    placeholder="Workout Title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="workout-title-input"
                  />
                  <Input
                    type="datetime-local"
                    value={formData.scheduled_date}
                    onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="workout-date-input"
                  />
                  <div>
                    <label className="block text-sm text-muted-foreground mb-4 uppercase tracking-wider">Select Exercises</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto" data-testid="exercise-select-list">
                      {exercises.map(exercise => (
                        <div
                          key={exercise.id}
                          onClick={() => toggleExercise(exercise.id)}
                          className={`p-4 rounded-md border cursor-pointer transition-all ${
                            formData.selected_exercises.includes(exercise.id)
                              ? 'bg-primary/10 border-primary'
                              : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                          }`}
                          data-testid={`exercise-option-${exercise.id}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{exercise.title}</span>
                            {formData.selected_exercises.includes(exercise.id) && (
                              <Check className="w-5 h-5 text-primary" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Button type="submit" className="w-full primary-btn" disabled={loading} data-testid="workout-submit-btn">
                    {loading ? 'SCHEDULING...' : 'SCHEDULE WORKOUT'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="workouts-grid">
          {workouts.map((workout, idx) => (
            <motion.div
              key={workout.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className={`card-dark hover-lift ${workout.completed ? 'opacity-60' : ''}`} data-testid={`workout-card-${idx}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <CalendarIcon className="w-10 h-10 text-primary" />
                    {workout.completed && (
                      <span className="text-xs uppercase px-3 py-1 bg-primary/20 text-primary rounded-full">COMPLETED</span>
                    )}
                  </div>
                  <h3 className="text-2xl mb-3">{workout.title}</h3>
                  <p className="text-muted-foreground mb-2">
                    {new Date(workout.scheduled_date).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {workout.exercises.length} exercise{workout.exercises.length !== 1 ? 's' : ''}
                  </p>
                  {!workout.completed && (
                    <Button 
                      onClick={() => handleCompleteWorkout(workout.id)} 
                      className="w-full secondary-btn"
                      data-testid={`complete-workout-btn-${idx}`}
                    >
                      MARK COMPLETE
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {workouts.length === 0 && (
          <div className="text-center py-20 text-muted-foreground" data-testid="no-workouts">
            No workouts scheduled. Create your first workout plan!
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkoutPlanner;
