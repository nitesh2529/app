import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Play, Clock, Flame } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import Sidebar from '@/components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ExerciseLibrary = () => {
  const [exercises, setExercises] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [category, setCategory] = useState('all');
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    category: 'strength',
    duration: '',
    calories_per_minute: '',
    difficulty: 'intermediate'
  });
  const [videoFile, setVideoFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchExercises();
  }, [category]);

  const fetchExercises = async () => {
    try {
      const token = localStorage.getItem('gym_token');
      const url = category === 'all' ? `${API}/exercises` : `${API}/exercises?category=${category}`;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setExercises(response.data);
    } catch (error) {
      toast.error('Failed to load exercises');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!videoFile) {
      toast.error('Please select a video file');
      return;
    }

    setUploading(true);
    try {
      const token = localStorage.getItem('gym_token');
      const formData = new FormData();
      formData.append('title', uploadData.title);
      formData.append('description', uploadData.description);
      formData.append('category', uploadData.category);
      formData.append('duration', uploadData.duration);
      formData.append('calories_per_minute', uploadData.calories_per_minute);
      formData.append('difficulty', uploadData.difficulty);
      formData.append('video', videoFile);

      await axios.post(`${API}/exercises/upload`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Exercise uploaded successfully!');
      setShowUpload(false);
      setUploadData({
        title: '',
        description: '',
        category: 'strength',
        duration: '',
        calories_per_minute: '',
        difficulty: 'intermediate'
      });
      setVideoFile(null);
      fetchExercises();
    } catch (error) {
      toast.error('Failed to upload exercise');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-10 noise-bg" data-testid="exercise-library-page">
        <div className="flex justify-between items-center mb-10">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl"
            data-testid="exercise-library-title"
          >
            EXERCISE LIBRARY
          </motion.h1>
          <Button 
            onClick={() => setShowUpload(!showUpload)} 
            className="primary-btn"
            data-testid="upload-exercise-btn"
          >
            <Upload className="w-5 h-5 mr-2" />
            UPLOAD EXERCISE
          </Button>
        </div>

        {showUpload && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-10"
          >
            <Card className="card-dark" data-testid="upload-form">
              <CardHeader>
                <CardTitle className="text-2xl">UPLOAD NEW EXERCISE</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    placeholder="Exercise Title"
                    value={uploadData.title}
                    onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="upload-title-input"
                  />
                  <Select value={uploadData.category} onValueChange={(v) => setUploadData({ ...uploadData, category: v })}>
                    <SelectTrigger className="bg-zinc-950 border-zinc-800 h-12" data-testid="upload-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="strength">Strength</SelectItem>
                      <SelectItem value="cardio">Cardio</SelectItem>
                      <SelectItem value="flexibility">Flexibility</SelectItem>
                      <SelectItem value="hiit">HIIT</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Duration (minutes)"
                    type="number"
                    value={uploadData.duration}
                    onChange={(e) => setUploadData({ ...uploadData, duration: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="upload-duration-input"
                  />
                  <Input
                    placeholder="Calories per minute"
                    type="number"
                    step="0.1"
                    value={uploadData.calories_per_minute}
                    onChange={(e) => setUploadData({ ...uploadData, calories_per_minute: e.target.value })}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="upload-calories-input"
                  />
                  <Select value={uploadData.difficulty} onValueChange={(v) => setUploadData({ ...uploadData, difficulty: v })}>
                    <SelectTrigger className="bg-zinc-950 border-zinc-800 h-12" data-testid="upload-difficulty-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files[0])}
                    className="bg-zinc-950 border-zinc-800 h-12"
                    required
                    data-testid="upload-video-input"
                  />
                  <textarea
                    placeholder="Description"
                    value={uploadData.description}
                    onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                    className="col-span-2 bg-zinc-950 border border-zinc-800 rounded-md p-4 text-foreground resize-none h-24"
                    required
                    data-testid="upload-description-input"
                  />
                  <Button type="submit" className="primary-btn col-span-2" disabled={uploading} data-testid="upload-submit-btn">
                    {uploading ? 'UPLOADING...' : 'UPLOAD EXERCISE'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="mb-6">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-64 bg-zinc-900 border-zinc-800 h-12" data-testid="filter-category-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="strength">Strength</SelectItem>
              <SelectItem value="cardio">Cardio</SelectItem>
              <SelectItem value="flexibility">Flexibility</SelectItem>
              <SelectItem value="hiit">HIIT</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="exercises-grid">
          {exercises.map((exercise, idx) => (
            <motion.div
              key={exercise.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="card-dark hover-lift" data-testid={`exercise-card-${idx}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <Play className="w-10 h-10 text-primary" />
                    <span className="text-xs uppercase px-3 py-1 bg-zinc-800 rounded-full">{exercise.difficulty}</span>
                  </div>
                  <h3 className="text-2xl mb-3">{exercise.title}</h3>
                  <p className="text-muted-foreground mb-4 line-clamp-2">{exercise.description}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{exercise.duration} min</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Flame className="w-4 h-4" />
                      <span>{exercise.calories_per_minute * exercise.duration} cal</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {exercises.length === 0 && (
          <div className="text-center py-20 text-muted-foreground" data-testid="no-exercises">
            No exercises found. Upload your first exercise!
          </div>
        )}
      </div>
    </div>
  );
};

export default ExerciseLibrary;
