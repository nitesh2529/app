import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Zap, TrendingUp, Brain } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LandingPage = () => {
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup';
      const response = await axios.post(`${API}${endpoint}`, formData);
      localStorage.setItem('gym_token', response.data.token);
      localStorage.setItem('gym_user', JSON.stringify(response.data.user));
      toast.success(isLogin ? 'Welcome back!' : 'Account created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen noise-bg relative overflow-hidden">
      <div className="absolute top-20 right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-20" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl opacity-20" />
      
      <div className="relative z-10">
        <nav className="flex justify-between items-center px-12 py-8">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-extrabold text-primary"
            data-testid="logo"
          >
            GYM.AI
          </motion.h1>
          <Button 
            onClick={() => setShowAuth(true)} 
            className="primary-btn"
            data-testid="get-started-btn"
          >
            GET STARTED
          </Button>
        </nav>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 px-12 py-20 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-6xl lg:text-7xl mb-8 leading-tight" data-testid="hero-heading">
              TRANSFORM YOUR
              <span className="text-primary block">FITNESS JOURNEY</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed max-w-xl">
              AI-powered workout plans, personalized diet recommendations, and real-time progress tracking.
              Your ultimate fitness companion.
            </p>
            <div className="flex gap-4">
              <Button onClick={() => setShowAuth(true)} className="primary-btn text-lg px-8 py-6" data-testid="start-training-btn">
                START TRAINING
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="relative"
          >
            <img 
              src="https://images.unsplash.com/photo-1739430548323-d3a55a714052?q=80&w=2000&auto=format&fit=crop" 
              alt="Fitness" 
              className="rounded-lg w-full h-[600px] object-cover border border-zinc-800"
              data-testid="hero-image"
            />
          </motion.div>
        </section>

        <section className="px-12 py-20">
          <motion.h3 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-5xl mb-16 text-center"
            data-testid="features-heading"
          >
            POWER-PACKED FEATURES
          </motion.h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Brain, title: 'AI ASSISTANT', desc: 'Personal trainer powered by advanced AI', testId: 'feature-ai' },
              { icon: Activity, title: 'VIDEO LIBRARY', desc: 'Upload and access workout videos', testId: 'feature-videos' },
              { icon: TrendingUp, title: 'PROGRESS TRACKING', desc: 'Visual charts and statistics', testId: 'feature-progress' },
              { icon: Zap, title: 'DIET PLANS', desc: 'Personalized nutrition guidance', testId: 'feature-diet' }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="card-dark hover-lift p-8 h-full" data-testid={feature.testId}>
                  <feature.icon className="w-12 h-12 text-primary mb-6" />
                  <h4 className="text-2xl mb-4">{feature.title}</h4>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {showAuth && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" data-testid="auth-modal">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-10 max-w-md w-full"
          >
            <h3 className="text-3xl mb-8" data-testid="auth-modal-title">{isLogin ? 'LOGIN' : 'SIGN UP'}</h3>
            <form onSubmit={handleAuth} className="space-y-6">
              {!isLogin && (
                <Input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-zinc-950 border-zinc-800 h-12 focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                  data-testid="auth-name-input"
                />
              )}
              <Input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-zinc-950 border-zinc-800 h-12 focus:border-primary focus:ring-1 focus:ring-primary"
                required
                data-testid="auth-email-input"
              />
              <Input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="bg-zinc-950 border-zinc-800 h-12 focus:border-primary focus:ring-1 focus:ring-primary"
                required
                data-testid="auth-password-input"
              />
              <Button 
                type="submit" 
                className="w-full primary-btn" 
                disabled={loading}
                data-testid="auth-submit-btn"
              >
                {loading ? 'LOADING...' : (isLogin ? 'LOGIN' : 'CREATE ACCOUNT')}
              </Button>
            </form>
            <div className="mt-6 text-center">
              <button 
                onClick={() => setIsLogin(!isLogin)} 
                className="text-muted-foreground hover:text-primary transition-colors"
                data-testid="auth-toggle-btn"
              >
                {isLogin ? 'Need an account? Sign up' : 'Have an account? Login'}
              </button>
            </div>
            <button 
              onClick={() => setShowAuth(false)} 
              className="mt-6 text-muted-foreground hover:text-foreground text-sm"
              data-testid="auth-close-btn"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
