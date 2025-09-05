import { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Eye, EyeOff, Github, Apple, UserPlus, GraduationCap, Users } from "lucide-react";
import { toast } from '@/components/ui/sonner';
import { oauthService } from '../../lib/services/oauth';

// Form schema
const formSchema = z.object({
  firstName: z.string().min(2, { message: 'First name must be at least 2 characters' }),
  lastName: z.string().min(2, { message: 'Last name must be at least 2 characters' }),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
  confirmPassword: z.string(),
  role: z.enum(['student', 'instructor']),
  agreeTerms: z.boolean().refine(val => val === true, {
    message: 'You must agree to the terms and privacy policy',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type FormData = z.infer<typeof formSchema>;

const Signup = () => {
  const { user, register, loading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState(false);
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'student',
      agreeTerms: false,
    },
  });
  
  const onSubmit = async (data: FormData) => {
    try {
      console.log('Submitting registration data:', data);
      const result = await register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        role: data.role
      });
      console.log('Registration result:', result);
      toast.success('Registration successful! Please log in.');
      navigate('/login');
    } catch (err: any) {
      console.error('Registration error:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'github' | 'apple') => {
    setIsSocialLoading(true);
    try {
      switch (provider) {
        case 'google':
          await oauthService.loginWithGoogle();
          break;
        case 'github':
          await oauthService.loginWithGitHub();
          break;
        case 'apple':
          await oauthService.loginWithApple();
          break;
      }
    } catch (error) {
      console.error(`${provider} signup error:`, error);
      toast.error(`${provider} signup failed. Please try again.`);
    } finally {
      setIsSocialLoading(false);
    }
  };
  
  // If user is already authenticated, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <Navbar />
      
      <section className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="max-w-lg w-full">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl mb-6">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-poppins font-bold text-3xl mb-2 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Create Your Account
            </h2>
            <p className="text-gray-600">Join TaTa LMS and start your learning journey</p>
          </div>

          {/* Signup Form Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-8">
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your first name"
                          {...field}
                          disabled={loading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your last name"
                          {...field}
                          disabled={loading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your email address"
                          {...field}
                          disabled={loading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Create a password"
                            {...field}
                            disabled={loading}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">Confirm Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm your password"
                            {...field}
                            disabled={loading}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">I am a...</FormLabel>
                      <div className="grid grid-cols-2 gap-4">
                        <div 
                          className={`border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                            field.value === 'student' 
                              ? 'border-blue-500 bg-blue-50 shadow-lg' 
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                          onClick={() => field.onChange('student')}
                        >
                          <div className="flex items-center justify-center mb-3">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              field.value === 'student' ? 'bg-blue-100' : 'bg-gray-100'
                            }`}>
                              <GraduationCap className={`w-6 h-6 ${
                                field.value === 'student' ? 'text-blue-600' : 'text-gray-500'
                              }`} />
                            </div>
                          </div>
                          <h3 className={`text-center font-semibold ${
                            field.value === 'student' ? 'text-blue-700' : 'text-gray-700'
                          }`}>Student</h3>
                          <p className="text-xs text-gray-500 text-center mt-1">Learn new skills</p>
                        </div>
                        <div 
                          className={`border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                            field.value === 'instructor' 
                              ? 'border-purple-500 bg-purple-50 shadow-lg' 
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                          onClick={() => field.onChange('instructor')}
                        >
                          <div className="flex items-center justify-center mb-3">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              field.value === 'instructor' ? 'bg-purple-100' : 'bg-gray-100'
                            }`}>
                              <Users className={`w-6 h-6 ${
                                field.value === 'instructor' ? 'text-purple-600' : 'text-gray-500'
                              }`} />
                            </div>
                          </div>
                          <h3 className={`text-center font-semibold ${
                            field.value === 'instructor' ? 'text-purple-700' : 'text-gray-700'
                          }`}>Instructor</h3>
                          <p className="text-xs text-gray-500 text-center mt-1">Teach others</p>
                        </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="agreeTerms"
                  render={({ field }) => (
                    <FormItem className="flex items-start space-x-2 space-y-0">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="h-4 w-4 mt-1 text-tata-orange border-gray-300 rounded focus:ring-tata-orange"
                        />
                      </FormControl>
                      <div className="leading-none">
                        <FormLabel className="text-sm">
                          I agree to TaTa LearnVerse's{" "}
                          <a href="#" className="text-tata-orange hover:text-tata-orange/80 transition-colors">Terms of Service</a> and{" "}
                          <a href="#" className="text-tata-orange hover:text-tata-orange/80 transition-colors">Privacy Policy</a>
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
                
                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]" 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
                
                <div className="flex items-center my-6">
                  <div className="flex-grow h-px bg-gray-300"></div>
                  <span className="px-4 text-gray-500 text-sm font-medium">OR</span>
                  <div className="flex-grow h-px bg-gray-300"></div>
                </div>
                
                <div className="space-y-3">
                  <button 
                    type="button" 
                    onClick={() => handleSocialLogin('google')}
                    disabled={isSocialLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span className="text-gray-700 font-medium">Continue with Google</span>
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={() => handleSocialLogin('github')}
                    disabled={isSocialLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50"
                  >
                    <Github className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-700 font-medium">Continue with GitHub</span>
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={() => handleSocialLogin('apple')}
                    disabled={isSocialLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50"
                  >
                    <Apple className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-700 font-medium">Continue with Apple</span>
                  </button>
                </div>
                
                <p className="text-center text-gray-600 mt-6">
                  Already have an account? 
                  <Link to="/login" className="text-blue-600 ml-1 hover:text-blue-700 font-medium transition-colors">
                    Sign In
                  </Link>
                </p>
              </form>
            </Form>
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Signup;
