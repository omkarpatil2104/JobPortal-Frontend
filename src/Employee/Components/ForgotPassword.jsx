import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import httpClient from '../../Api/axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']); // 4 digit OTP
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [showOtpSection, setShowOtpSection] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Email is required');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);

    try {
      // API call to send OTP
      const response = await httpClient.post('/api/auth/forgot-password', {
        email: email
      });

      // If API call is successful
      if (response.status === 200 || response.status === 201) {
        setShowOtpSection(true);
        toast.success(`OTP sent successfully to ${email}`, {
          position: "top-right",
          autoClose: 5000,
          theme: "colored",
        });
      }

    } catch (error) {
      console.error('OTP sending error:', error);
      
      // Handle different error scenarios
      if (error.response) {
        // Server responded with error status
        const errorMessage = error.response.data?.message || 'Failed to send OTP. Please try again.';
        setError(errorMessage);
        toast.error(errorMessage, {
          position: "top-right",
          autoClose: 5000,
          theme: "colored",
        });
      } else if (error.request) {
        // Network error
        setError('Network error. Please check your connection and try again.');
        toast.error('Network error. Please check your connection and try again.', {
          position: "top-right",
          autoClose: 5000,
          theme: "colored",
        });
      } else {
        // Other errors
        setError('Failed to send OTP. Please try again.');
        toast.error('Failed to send OTP. Please try again.', {
          position: "top-right",
          autoClose: 5000,
          theme: "colored",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);
    setOtpError('');

    if (element.nextSibling && element.value !== '') {
      element.nextSibling.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (otp[index] === '' && e.target.previousSibling) {
        e.target.previousSibling.focus();
      }
    }
  };

  const handleVerifyOtp = async (e) => {
  e.preventDefault();
  const enteredOtp = otp.join('');

  if (enteredOtp.length !== 4) {
    setOtpError('Please enter complete OTP');
    return;
  }

  setIsVerifying(true);

  try {
    // API call to verify OTP
    const response = await httpClient.post('/api/auth/verify-otp', {
      email: email,
      otp: enteredOtp
    });

    console.log("OTP Verify Response:", response);

    // ✅ Simplified success detection
    if (response.status === 200 || response.status === 201) {
      toast.success('OTP verified successfully!', {
        position: "top-right",
        autoClose: 3000,
        theme: "colored",
      });

      // Navigate after success
      setTimeout(() => {
        navigate('/reset-password', {
          state: {
            email: email,
            verified: true,
            token: response.data?.token || response.data?.accessToken,
            userData: response.data?.user,
            otpVerified: true
          }
        });
      }, 1500);

    } else {
      // If API gives 200 but custom flag indicates failure
      throw new Error(response.data?.message || 'OTP verification failed');
    }

  } catch (error) {
    console.error('OTP verification error:', error);

    let errorMessage = 'Invalid OTP. Please try again.';

    if (error.response) {
      errorMessage = error.response.data?.message || errorMessage;
      console.log('Error response details:', {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error.request) {
      errorMessage = 'Network error. Please check your connection and try again.';
    } else {
      errorMessage = error.message;
    }

    setOtpError(errorMessage);
    toast.error(errorMessage, {
      position: "top-right",
      autoClose: 5000,
      theme: "colored",
    });
  } finally {
    setIsVerifying(false);
  }
};


  const handleResendOtp = async () => {
    try {
      // API call to resend OTP
      const response = await httpClient.post('/api/auth/forgot-password', {
        email: email
      });

      if (response.status === 200 || response.status === 201) {
        // Reset OTP fields
        setOtp(['', '', '', '']);
        setOtpError('');

        toast.success('New OTP sent successfully!', {
          position: "top-right",
          autoClose: 3000,
          theme: "colored",
        });
      }

    } catch (error) {
      console.error('Resend OTP error:', error);
      
      let errorMessage = 'Failed to resend OTP. Please try again.';
      
      if (error.response) {
        errorMessage = error.response.data?.message || 'Failed to resend OTP. Please try again.';
      }
      
      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 5000,
        theme: "colored",
      });
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  const handleUseDifferentEmail = () => {
    setShowOtpSection(false);
    setEmail('');
    setOtp(['', '', '', '']);
    setOtpError('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex flex-col justify-center py-8 sm:px-6 lg:px-8 px-4">
      <ToastContainer />
      
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 opacity-10 rounded-full animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-400 opacity-10 rounded-full animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-400 opacity-5 rounded-full animate-spin" style={{ animationDuration: '20s' }}></div>
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center animate-fade-in-down">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">Forgot Password</h2>
          <p className="text-blue-100 text-lg">
            {showOtpSection ? 'Enter OTP sent to your email' : 'Enter your email to receive OTP'}
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white/95 py-8 px-6 shadow-2xl rounded-2xl border border-gray-200 animate-slide-up">
          {!showOtpSection ? (
            // Email Input Form
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-4 py-3 bg-gray-50 border-2 ${error ? 'border-red-400' : 'border-gray-300'} rounded-xl focus:outline-none focus:border-blue-500 transition-colors`}
                  placeholder="Enter your email address"
                  disabled={isSubmitting}
                />
                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting} 
                className={`w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-semibold transition-all ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:from-blue-700 hover:to-emerald-700'}`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending OTP...
                  </span>
                ) : 'Send OTP'}
              </button>

              <div className="text-center pt-4 border-t border-gray-200">
                <button 
                  type="button" 
                  onClick={handleBackToLogin} 
                  className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
                  disabled={isSubmitting}
                >
                  Back to Login
                </button>
              </div>
            </form>
          ) : (
            // OTP Verification Form
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center mb-6">
                <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded">
                  <p className="font-semibold">OTP Sent Successfully!</p>
                  <p className="text-sm">We've sent a 4-digit OTP to:</p>
                  <p className="text-sm font-bold mt-1">{email}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-4 text-center">Enter OTP Code</label>
                <div className="flex justify-center space-x-3 mb-4">
                  {otp.map((data, index) => (
                    <input
                      key={index}
                      type="text"
                      maxLength="1"
                      value={data}
                      onChange={(e) => handleOtpChange(e.target, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      onFocus={(e) => e.target.select()}
                      className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                      disabled={isVerifying}
                    />
                  ))}
                </div>
                {otpError && <p className="mt-2 text-sm text-red-600 text-center">{otpError}</p>}
              </div>

              <button 
                type="submit" 
                disabled={isVerifying} 
                className={`w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-semibold transition-all ${isVerifying ? 'opacity-70 cursor-not-allowed' : 'hover:from-blue-700 hover:to-emerald-700'}`}
              >
                {isVerifying ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </span>
                ) : 'Verify OTP'}
              </button>

              <div className="text-center">
                <button 
                  type="button" 
                  onClick={handleResendOtp} 
                  className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
                  disabled={isVerifying}
                >
                  Didn't receive OTP? Resend
                </button>
              </div>

              <div className="text-center pt-4 border-t border-gray-200">
                <button 
                  type="button" 
                  onClick={handleUseDifferentEmail} 
                  className="text-sm text-gray-600 hover:text-gray-500 transition-colors"
                  disabled={isVerifying}
                >
                  Use different email
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;