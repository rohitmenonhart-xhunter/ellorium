import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, Mail, Lock, Zap, ArrowRight, Users, BarChart3, Target, Sparkles } from 'lucide-react';

interface LoginFormData {
  email: string;
  password: string;
}

const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

// Typewriter Effect Component
const TypewriterText: React.FC<{ texts: string[]; speed?: number }> = ({ texts, speed = 100 }) => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const fullText = texts[currentTextIndex];
      
      if (isDeleting) {
        setCurrentText(fullText.substring(0, currentText.length - 1));
      } else {
        setCurrentText(fullText.substring(0, currentText.length + 1));
      }

      if (!isDeleting && currentText === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && currentText === '') {
        setIsDeleting(false);
        setCurrentTextIndex((prev) => (prev + 1) % texts.length);
      }
    }, isDeleting ? speed / 2 : speed);

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, currentTextIndex, texts, speed]);

  return (
    <span className="text-gray-400">
      {currentText}
      <span className="animate-pulse text-[#D40448] ml-1">|</span>
    </span>
  );
};

// Floating Particles Component
const FloatingParticles: React.FC = () => {
  const particles = Array.from({ length: 6 }, (_, i) => (
    <div
      key={i}
      className="absolute w-2 h-2 bg-[#D40448]/20 rounded-full"
      style={{
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animation: `float 6s ease-in-out infinite`,
        animationDelay: `${Math.random() * 5}s`,
      }}
    />
  ));

  return <div className="absolute inset-0 overflow-hidden pointer-events-none">{particles}</div>;
};

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError('');
      await login(data.email, data.password);
      navigate('/dashboard');
    } catch (error: any) {
      setError(error.message);
    }
  };

  const typewriterTexts = [
    "AI-powered marketing platform for modern businesses",
    "Transform your marketing with intelligent automation",
    "Data-driven insights for exponential growth",
    "The future of marketing is here"
  ];

  return (
    <>
      {/* CSS for animations */}
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.4; }
            50% { transform: translateY(-20px) rotate(180deg); opacity: 0.8; }
          }
          .gradient-text {
            background: linear-gradient(135deg, #ffffff 0%, #e5e5e5 50%, #cccccc 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          .premium-glow {
            box-shadow: 0 0 30px rgba(212, 4, 72, 0.3), 0 0 60px rgba(212, 4, 72, 0.1);
          }
          .animate-fade-in {
            animation: fadeIn 0.3s ease-in-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
      
      <div className="min-h-screen bg-black text-white flex">
        {/* Left side - Premium Branding */}
        <div className="hidden lg:flex lg:w-1/2 relative min-h-screen">
          {/* Enhanced Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
            {/* Subtle grid pattern */}
            <div className="absolute inset-0 opacity-5" style={{
              backgroundImage: 'linear-gradient(rgba(212,4,72,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(212,4,72,0.3) 1px, transparent 1px)',
              backgroundSize: '50px 50px'
            }}></div>
            
            {/* Enhanced gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#D40448]/10 via-transparent to-[#FF1744]/10"></div>
            
            {/* Radial gradient for depth */}
            <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/50"></div>
          </div>

          {/* Floating Particles */}
          <FloatingParticles />

          {/* Content - Fixed centering */}
          <div className="relative z-10 flex flex-col justify-center items-center p-12 text-center w-full h-full">
            {/* Premium Logo */}
            <div className="mb-8 relative group">
              <div className="w-24 h-24 bg-gradient-to-br from-[#D40448] to-[#FF1744] rounded-2xl flex items-center justify-center premium-glow transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
                <Zap className="w-12 h-12 text-white" />
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
              {/* Floating sparkles */}
              <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-[#D40448] animate-pulse" />
              <Sparkles className="absolute -bottom-2 -left-2 w-4 h-4 text-[#FF1744] animate-pulse" style={{ animationDelay: '1000ms' }} />
            </div>

            {/* Main Title with premium gradient */}
            <h1 className="text-6xl font-bold mb-6 gradient-text leading-tight">
              Welcome to Ellorium
            </h1>
            
            {/* Animated Subtitle with typewriter */}
            <div className="text-xl mb-12 max-w-lg h-16 flex items-center justify-center">
              <TypewriterText texts={typewriterTexts} speed={80} />
            </div>

            {/* Enhanced Feature highlights */}
            <div className="grid grid-cols-1 gap-8 max-w-sm w-full">
              {[
                { icon: BarChart3, title: "Smart Analytics", desc: "Data-driven insights" },
                { icon: Target, title: "Targeted Campaigns", desc: "Precision marketing" },
                { icon: Users, title: "Audience Growth", desc: "Expand your reach" }
              ].map((feature, index) => (
                <div 
                  key={index}
                  className="flex items-center space-x-4 text-left p-4 rounded-xl bg-gradient-to-r from-gray-900/50 to-gray-800/30 border border-gray-700/50 backdrop-blur-sm transform transition-all duration-500 hover:scale-105 hover:bg-gradient-to-r hover:from-[#D40448]/10 hover:to-[#FF1744]/5 hover:border-[#D40448]/30"
                  style={{ 
                    animation: `fadeIn 0.6s ease-out ${index * 0.2}s both`
                  }}
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl flex items-center justify-center border border-gray-600 group-hover:border-[#D40448]/50 transition-all duration-300">
                    <feature.icon className="w-7 h-7 text-[#D40448]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-lg">{feature.title}</h3>
                    <p className="text-sm text-gray-400">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Premium badge */}
            <div className="mt-12 px-6 py-3 bg-gradient-to-r from-[#D40448]/20 to-[#FF1744]/20 rounded-full border border-[#D40448]/30 backdrop-blur-sm">
              <p className="text-sm text-gray-300 flex items-center">
                <Sparkles className="w-4 h-4 text-[#D40448] mr-2" />
                Trusted by 10,000+ businesses worldwide
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Enhanced Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative min-h-screen">
          {/* Mobile background */}
          <div className="lg:hidden absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
            <div className="absolute inset-0 bg-gradient-to-br from-[#D40448]/5 via-transparent to-[#FF1744]/5"></div>
            <FloatingParticles />
          </div>

          <div className="w-full max-w-md relative z-10">
            <div className="text-center mb-8">
              {/* Enhanced Mobile logo */}
              <div className="lg:hidden flex items-center justify-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-[#D40448] to-[#FF1744] rounded-xl flex items-center justify-center premium-glow">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold ml-3 gradient-text">
                  Ellorium
                </h1>
              </div>
              
              <h2 className="text-4xl font-bold gradient-text mb-3">
                Sign In
              </h2>
              <p className="text-gray-400 text-lg">Access your marketing dashboard</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 backdrop-blur-sm animate-fade-in">
                  <p className="text-red-400 text-sm font-semibold">{error}</p>
                </div>
              )}

              {/* Enhanced Email Field */}
              <div className="group">
                <label className="block text-gray-300 font-semibold mb-3 transition-colors group-focus-within:text-[#D40448]">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-[#D40448]" />
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="Enter your email"
                    className={`w-full pl-12 pr-4 py-4 bg-gray-900/80 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all backdrop-blur-sm ${
                      errors.email 
                        ? 'border-red-500 focus:border-red-400 focus:shadow-lg focus:shadow-red-500/20' 
                        : 'border-gray-700 focus:border-[#D40448] focus:shadow-lg focus:shadow-[#D40448]/20 focus:bg-gray-900'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-400 text-sm mt-2 animate-fade-in">{errors.email.message}</p>
                )}
              </div>

              {/* Enhanced Password Field */}
              <div className="group">
                <label className="block text-gray-300 font-semibold mb-3 transition-colors group-focus-within:text-[#D40448]">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-[#D40448]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="Enter your password"
                    className={`w-full pl-12 pr-12 py-4 bg-gray-900/80 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all backdrop-blur-sm ${
                      errors.password 
                        ? 'border-red-500 focus:border-red-400 focus:shadow-lg focus:shadow-red-500/20' 
                        : 'border-gray-700 focus:border-[#D40448] focus:shadow-lg focus:shadow-[#D40448]/20 focus:bg-gray-900'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-400 text-sm mt-2 animate-fade-in">{errors.password.message}</p>
                )}
              </div>

              {/* Enhanced Forgot Password */}
              <div className="text-right">
                <Link 
                  to="#" 
                  className="text-[#D40448] hover:text-[#FF1744] transition-colors text-sm font-medium hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Premium Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="w-full bg-gradient-to-r from-[#D40448] to-[#FF1744] text-white py-4 rounded-xl font-semibold hover:shadow-xl hover:shadow-[#D40448]/30 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                {isSubmitting || isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            {/* Enhanced Sign Up Link */}
            <div className="mt-8 text-center">
              <p className="text-gray-400">
                Don't have an account?{' '}
                <Link 
                  to="/register" 
                  className="text-[#D40448] hover:text-[#FF1744] font-semibold transition-colors hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </div>

            {/* Enhanced Demo Account */}
            <div className="mt-6 p-4 bg-gradient-to-r from-gray-900/50 to-gray-800/30 rounded-xl border border-gray-700/50 backdrop-blur-sm">
              <p className="text-gray-400 text-sm text-center">
                <span className="text-[#D40448] font-bold">Demo Account:</span><br />
                <span className="text-green-400 font-mono">demo@ellorium.com</span> | <span className="text-green-400 font-mono">demo123</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login; 