import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { toast } from '@/components/ui/sonner';
import api from '../../lib/api';

// Form schema
const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address' }),
});

type FormData = z.infer<typeof formSchema>;

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/forgot-password', {
        email: data.email
      });

      if (response.data.success) {
        setUserEmail(data.email);
        setIsEmailSent(true);
        toast.success('Password reset email sent successfully!');
      }
    } catch (error: any) {
      console.error('Forgot password error:', error);
      const message = error.response?.data?.message || 'Failed to send reset email. Please try again.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const resendEmail = async () => {
    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', {
        email: userEmail
      });
      toast.success('Reset email sent again!');
    } catch (error: any) {
      toast.error('Failed to resend email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isEmailSent) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 via-white to-blue-50">
        <Navbar />
        
        <section className="flex-grow flex items-center justify-center py-12 px-4">
          <div className="max-w-md w-full">
            {/* Success Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl mb-6">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="font-poppins font-bold text-3xl mb-2 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Check Your Email
              </h2>
              <p className="text-gray-600">We've sent a password reset link to your email</p>
            </div>

            {/* Success Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-8 text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Mail className="w-10 h-10 text-green-600" />
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Email Sent Successfully!
                </h3>
                
                <p className="text-gray-600 mb-6">
                  We've sent a password reset link to <strong>{userEmail}</strong>
                </p>
                
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-xl p-4 text-left">
                    <h4 className="font-medium text-blue-900 mb-2">What to do next:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Check your email inbox</li>
                      <li>• Look for an email from TaTa LMS</li>
                      <li>• Click the reset link in the email</li>
                      <li>• Create a new password</li>
                    </ul>
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={resendEmail}
                      disabled={isLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                          Sending...
                        </>
                      ) : (
                        'Resend Email'
                      )}
                    </button>
                    
                    <Link 
                      to="/login" 
                      className="w-full flex items-center justify-center gap-2 text-blue-600 hover:text-blue-700 font-medium py-3 rounded-xl border border-blue-200 hover:bg-blue-50 transition-all duration-300"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Login
                    </Link>
                  </div>
                </div>
                
                <p className="text-sm text-gray-500 mt-6">
                  Didn't receive the email? Check your spam folder or{' '}
                  <button
                    onClick={resendEmail}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    try again
                  </button>
                </p>
              </div>
            </div>
          </div>
        </section>
        
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar />
      
      <section className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl mb-6">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-poppins font-bold text-3xl mb-2 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Forgot Password?
            </h2>
            <p className="text-gray-600">No worries! Enter your email and we'll send you a reset link</p>
          </div>

          {/* Forgot Password Form Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Email Address</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="Enter your email address"
                            {...field}
                            disabled={isLoading}
                            className="py-3"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending Reset Link...
                      </>
                    ) : (
                      "Send Reset Link"
                    )}
                  </Button>
                  
                  <div className="text-center">
                    <Link 
                      to="/login" 
                      className="text-blue-600 hover:text-blue-700 font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Login
                    </Link>
                  </div>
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

export default ForgotPassword;
