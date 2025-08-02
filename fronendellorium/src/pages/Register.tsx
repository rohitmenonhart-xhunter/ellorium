import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, Mail, Lock, User, Building, Zap, ArrowRight, CheckCircle, Star, Sparkles, Crown } from 'lucide-react';

interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  companyName: string;
}

const registerSchema = yup.object().shape({
  firstName: yup
    .string()
    .required('First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name cannot exceed 50 characters'),
  lastName: yup
    .string()
    .required('Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name cannot exceed 50 characters'),
  email: yup
    .string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
  companyName: yup
    .string()
    .max(100, 'Company name cannot exceed 100 characters')
    .default(''),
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
  const particles = Array.from({ length: 8 }, (_, i) => (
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

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      companyName: ''
    }
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setError('');
      const { confirmPassword, ...registerData } = data;
      // Convert empty string to undefined for companyName
      const finalData = {
        ...registerData,
        companyName: registerData.companyName || undefined
      };
      await registerUser(finalData);
      navigate('/dashboard');
    } catch (error: any) {
      setError(error.message);
    }
  };

  const typewriterTexts = [
    "Start your AI-powered marketing journey today",
    "Join the future of intelligent business growth",
    "Transform your marketing with cutting-edge AI",
    "Unlock unlimited potential for your business"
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
          .premium-card {
            background: linear-gradient(135deg, rgba(30, 30, 30, 0.8) 0%, rgba(20, 20, 20, 0.9) 100%);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(212, 4, 72, 0.2);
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
              backgroundSize: '60px 60px'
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
              <Crown className="absolute -top-2 -right-2 w-6 h-6 text-[#D40448] animate-pulse" />
              <Sparkles className="absolute -bottom-2 -left-2 w-4 h-4 text-[#FF1744] animate-pulse" style={{ animationDelay: '1000ms' }} />
            </div>

            {/* Main Title with premium gradient */}
            <h1 className="text-6xl font-bold mb-6 gradient-text leading-tight">
              Join Ellorium
            </h1>
            
            {/* Animated Subtitle with typewriter */}
            <div className="text-xl mb-12 max-w-lg h-16 flex items-center justify-center">
              <TypewriterText texts={typewriterTexts} speed={80} />
            </div>

            {/* Premium Features Card */}
            <div className="premium-card rounded-2xl p-8 max-w-sm w-full transform transition-all duration-500 hover:scale-105">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center justify-center">
                <Star className="w-6 h-6 text-[#D40448] mr-3" />
                Premium Features
                <Star className="w-6 h-6 text-[#FF1744] ml-3" />
              </h3>
              <ul className="text-sm text-gray-300 space-y-4">
                {[
                  "Advanced AI content generation",
                  "Real-time analytics dashboard", 
                  "Automated campaign optimization",
                  "24/7 priority support"
                ].map((feature, index) => (
                  <li 
                    key={index}
                    className="flex items-center"
                    style={{ 
                      animation: `fadeIn 0.6s ease-out ${index * 0.2 + 0.5}s both`
                    }}
                  >
                    <CheckCircle className="w-5 h-5 text-green-400 mr-4 flex-shrink-0" />
                    <span className="text-base">{feature}</span>
                  </li>
                ))}
              </ul>
              
              {/* Premium badge */}
              <div className="mt-8 px-4 py-2 bg-gradient-to-r from-[#D40448]/20 to-[#FF1744]/20 rounded-full border border-[#D40448]/30 backdrop-blur-sm">
                <p className="text-xs text-gray-300 text-center flex items-center justify-center">
                  <Crown className="w-3 h-3 text-[#D40448] mr-2" />
                  Enterprise-grade security included
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Enhanced Registration Form */}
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
                Create Account
              </h2>
              <p className="text-gray-400 text-lg">Set up your premium marketing profile</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 backdrop-blur-sm animate-fade-in">
                  <p className="text-red-400 text-sm font-semibold">{error}</p>
                </div>
              )}

              {/* Enhanced Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="group">
                  <label className="block text-gray-300 font-semibold mb-3 transition-colors group-focus-within:text-[#D40448]">First Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-[#D40448]" />
                    <input
                      type="text"
                      {...register('firstName')}
                      placeholder="John"
                      className={`w-full pl-12 pr-4 py-4 bg-gray-900/80 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all backdrop-blur-sm ${
                        errors.firstName 
                          ? 'border-red-500 focus:border-red-400 focus:shadow-lg focus:shadow-red-500/20' 
                          : 'border-gray-700 focus:border-[#D40448] focus:shadow-lg focus:shadow-[#D40448]/20 focus:bg-gray-900'
                      }`}
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-red-400 text-sm mt-1 animate-fade-in">{errors.firstName.message}</p>
                  )}
                </div>

                <div className="group">
                  <label className="block text-gray-300 font-semibold mb-3 transition-colors group-focus-within:text-[#D40448]">Last Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-[#D40448]" />
                    <input
                      type="text"
                      {...register('lastName')}
                      placeholder="Doe"
                      className={`w-full pl-12 pr-4 py-4 bg-gray-900/80 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all backdrop-blur-sm ${
                        errors.lastName 
                          ? 'border-red-500 focus:border-red-400 focus:shadow-lg focus:shadow-red-500/20' 
                          : 'border-gray-700 focus:border-[#D40448] focus:shadow-lg focus:shadow-[#D40448]/20 focus:bg-gray-900'
                      }`}
                    />
                  </div>
                  {errors.lastName && (
                    <p className="text-red-400 text-sm mt-1 animate-fade-in">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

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

              {/* Enhanced Company Field */}
              <div className="group">
                <label className="block text-gray-300 font-semibold mb-3 transition-colors group-focus-within:text-[#D40448]">
                  Company Name 
                  <span className="text-gray-500 text-sm font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-[#D40448]" />
                  <input
                    type="text"
                    {...register('companyName')}
                    placeholder="Your company"
                    className={`w-full pl-12 pr-4 py-4 bg-gray-900/80 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all backdrop-blur-sm ${
                      errors.companyName 
                        ? 'border-red-500 focus:border-red-400 focus:shadow-lg focus:shadow-red-500/20' 
                        : 'border-gray-700 focus:border-[#D40448] focus:shadow-lg focus:shadow-[#D40448]/20 focus:bg-gray-900'
                    }`}
                  />
                </div>
                {errors.companyName && (
                  <p className="text-red-400 text-sm mt-2 animate-fade-in">{errors.companyName.message}</p>
                )}
              </div>

              {/* Enhanced Password Fields */}
              <div className="space-y-4">
                <div className="group">
                  <label className="block text-gray-300 font-semibold mb-3 transition-colors group-focus-within:text-[#D40448]">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-[#D40448]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      {...register('password')}
                      placeholder="Create a password"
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

                <div className="group">
                  <label className="block text-gray-300 font-semibold mb-3 transition-colors group-focus-within:text-[#D40448]">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-[#D40448]" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      {...register('confirmPassword')}
                      placeholder="Confirm your password"
                      className={`w-full pl-12 pr-12 py-4 bg-gray-900/80 border rounded-xl text-white placeholder-gray-500 focus:outline-none transition-all backdrop-blur-sm ${
                        errors.confirmPassword 
                          ? 'border-red-500 focus:border-red-400 focus:shadow-lg focus:shadow-red-500/20' 
                          : 'border-gray-700 focus:border-[#D40448] focus:shadow-lg focus:shadow-[#D40448]/20 focus:bg-gray-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-400 text-sm mt-2 animate-fade-in">{errors.confirmPassword.message}</p>
                  )}
                </div>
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
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <Crown className="w-5 h-5" />
                    <span>Create Premium Account</span>
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            {/* Enhanced Sign In Link */}
            <div className="mt-8 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-[#D40448] hover:text-[#FF1744] font-semibold transition-colors hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </div>

            {/* Enhanced Terms */}
            <div className="mt-6 text-center">
              <p className="text-gray-500 text-xs">
                By creating an account, you agree to our{' '}
                <a href="#" className="text-[#D40448] hover:text-[#FF1744] transition-colors hover:underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-[#D40448] hover:text-[#FF1744] transition-colors hover:underline">
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register; 