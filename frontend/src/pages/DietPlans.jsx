import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Apple } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import Sidebar from '@/components/Sidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DietPlans = () => {
  const [dietPlan, setDietPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateDietPlan = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('gym_token');
      const response = await axios.post(
        `${API}/diet/generate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDietPlan(response.data.meal_plan);
      toast.success('Diet plan generated!');
    } catch (error) {
      toast.error('Failed to generate diet plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 p-10 noise-bg" data-testid="diet-plans-page">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl mb-10"
          data-testid="diet-plans-title"
        >
          DIET PLANS
        </motion.h1>

        <div className="max-w-4xl">
          <Card className="card-dark mb-8" data-testid="diet-intro-card">
            <CardContent className="p-8">
              <div className="flex items-start gap-6">
                <Apple className="w-16 h-16 text-primary flex-shrink-0" />
                <div>
                  <h3 className="text-2xl mb-4">PERSONALIZED NUTRITION</h3>
                  <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                    Get AI-generated meal plans tailored to your fitness goals, body stats, and preferences.
                    Our nutrition expert will create a balanced daily meal plan just for you.
                  </p>
                  <Button 
                    onClick={generateDietPlan} 
                    className="primary-btn" 
                    disabled={loading}
                    data-testid="generate-diet-btn"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        GENERATING...
                      </>
                    ) : (
                      'GENERATE DIET PLAN'
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {dietPlan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="card-dark" data-testid="diet-plan-display">
                <CardHeader>
                  <CardTitle className="text-2xl">YOUR MEAL PLAN</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-invert max-w-none">
                    <div className="whitespace-pre-wrap text-foreground text-lg leading-relaxed">
                      {dietPlan}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DietPlans;
