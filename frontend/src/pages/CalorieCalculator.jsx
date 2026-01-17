import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator as CalcIcon, Flame } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import Sidebar from '@/components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CalorieCalculator = () => {
  const [formData, setFormData] = useState({
    weight: '',
    duration: '',
    exercise_type: 'running'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/calculator/calories`, formData);
      setResult(response.data);
      toast.success('Calories calculated!');
    } catch (error) {
      toast.error('Failed to calculate calories');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-10 noise-bg" data-testid="calorie-calculator-page">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl mb-10"
          data-testid="calorie-calculator-title"
        >
          CALORIE CALCULATOR
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="card-dark" data-testid="calculator-form">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-3">
                  <CalcIcon className="w-8 h-8 text-primary" />
                  CALCULATE BURN
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCalculate} className="space-y-6">
                  <div>
                    <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Weight (kg)</label>
                    <Input
                      type="number"
                      placeholder="Enter your weight"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="bg-zinc-950 border-zinc-800 h-14 text-lg"
                      required
                      data-testid="weight-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Duration (minutes)</label>
                    <Input
                      type="number"
                      placeholder="Exercise duration"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="bg-zinc-950 border-zinc-800 h-14 text-lg"
                      required
                      data-testid="duration-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-muted-foreground mb-2 uppercase tracking-wider">Exercise Type</label>
                    <Select value={formData.exercise_type} onValueChange={(v) => setFormData({ ...formData, exercise_type: v })}>
                      <SelectTrigger className="bg-zinc-950 border-zinc-800 h-14" data-testid="exercise-type-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="running">Running</SelectItem>
                        <SelectItem value="cycling">Cycling</SelectItem>
                        <SelectItem value="swimming">Swimming</SelectItem>
                        <SelectItem value="walking">Walking</SelectItem>
                        <SelectItem value="yoga">Yoga</SelectItem>
                        <SelectItem value="strength_training">Strength Training</SelectItem>
                        <SelectItem value="hiit">HIIT</SelectItem>
                        <SelectItem value="aerobics">Aerobics</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full primary-btn h-14 text-lg" disabled={loading} data-testid="calculate-btn">
                    {loading ? 'CALCULATING...' : 'CALCULATE CALORIES'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="card-dark" data-testid="result-card">
              <CardHeader>
                <CardTitle className="text-2xl">RESULT</CardTitle>
              </CardHeader>
              <CardContent>
                {result ? (
                  <div className="space-y-6" data-testid="result-display">
                    <div className="flex items-center justify-center p-10 bg-zinc-950 rounded-lg border-2 border-primary">
                      <div className="text-center">
                        <Flame className="w-20 h-20 text-primary mx-auto mb-4" />
                        <div className="text-6xl font-bold text-primary mb-2">{result.calories_burned}</div>
                        <div className="text-xl text-muted-foreground uppercase tracking-wider">CALORIES BURNED</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-zinc-950 rounded-md">
                        <div className="text-sm text-muted-foreground mb-1">Exercise</div>
                        <div className="text-xl font-bold capitalize">{result.exercise_type.replace('_', ' ')}</div>
                      </div>
                      <div className="p-4 bg-zinc-950 rounded-md">
                        <div className="text-sm text-muted-foreground mb-1">Duration</div>
                        <div className="text-xl font-bold">{result.duration} min</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full py-20 text-muted-foreground" data-testid="no-result">
                    <div className="text-center">
                      <CalcIcon className="w-20 h-20 mx-auto mb-4 opacity-20" />
                      <p className="text-lg">Enter your details to calculate calories burned</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CalorieCalculator;
