import React, { useState, useEffect } from 'react';
import httpClient from '../../Api/axios';
import { useNavigate } from 'react-router-dom';

const PaymentScreen = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const employeeId = localStorage.getItem('userId');
  const navigate = useNavigate();

  const handleTrueClick = () => {
    setIsCompleted(false);

    // Simulate payment completion after 3 seconds
    // setTimeout(() => {
    //   setIsProcessing(false);
    //   setIsCompleted(true);
    // }, 3000);
    
  };

  const handleFalseClick = () => {
    setIsProcessing(false);
    setIsCompleted(false);
  };

  const PaymentSuccessRequest = async () => {
    if (!employeeId) return;
    setIsProcessing(true);

    try {
      const response = await httpClient.post(
        `/api/payment/success/${employeeId}`
      );

      setTimeout(() => {
        setIsCompleted(true);

        setTimeout(() => {
          navigate('/login');
        }, 1000);
      }, 2000);

      console.log(response.data);
    } catch (error) {
      console.error('Error', error);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    PaymentSuccessRequest();
  }, []);

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4'>
      <div className='bg-white rounded-xl shadow-2xl p-8 w-full max-w-md transform transition-all hover:shadow-2xl hover:-translate-y-1'>
        <div className='text-center mb-6'>
          {/* Animated Loader or Success Icon */}
          <div className='w-20 h-20 mx-auto mb-4 flex items-center justify-center'>
            {isProcessing ? (
              <div className='w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center'>
                <svg
                  className='w-10 h-10 text-blue-600 animate-spin'
                  xmlns='http://www.w3.org/2000/svg'
                  fill='none'
                  viewBox='0 0 24 24'
                >
                  <circle
                    className='opacity-25'
                    cx='12'
                    cy='12'
                    r='10'
                    stroke='currentColor'
                    strokeWidth='4'
                  ></circle>
                  <path
                    className='opacity-75'
                    fill='currentColor'
                    d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                  ></path>
                </svg>
              </div>
            ) : isCompleted ? (
              <div className='w-16 h-16 bg-green-100 rounded-full flex items-center justify-center'>
                <svg
                  className='w-10 h-10 text-green-600'
                  xmlns='http://www.w3.org/2000/svg'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M22 11.08V12a10 10 0 1 1-5.93-9.14'></path>
                  <polyline points='22 4 12 14.01 9 11.01'></polyline>
                </svg>
              </div>
            ) : (
              <div className='w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center'>
                <svg
                  className='w-10 h-10 text-gray-400'
                  xmlns='http://www.w3.org/2000/svg'
                  fill='none'
                  viewBox='0 0 24 24'
                  stroke='currentColor'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth='2'
                    d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                  />
                </svg>
              </div>
            )}
          </div>

          <h1 className='text-3xl font-bold text-gray-800 mb-2'>
            {isCompleted
              ? 'Payment Successful!'
              : 'Payment Processing'}
          </h1>
          <p className='text-gray-600'>
            {isCompleted
              ? 'Your transaction was completed successfully'
              : isProcessing
              ? 'Please wait while we complete your transaction'
              : 'Ready to process payment'}
          </p>
        </div>

        {/* Progress Bar */}
        {isProcessing && (
          <div className='mb-6 flex flex-col items-center'>
            <div className='w-full bg-gray-100 rounded-full h-2.5 mb-4'>
              <div
                className='bg-blue-600 h-2.5 rounded-full transition-all duration-1000'
                style={{ width: isProcessing ? '65%' : '0%' }}
              ></div>
            </div>
            <p className='text-sm text-gray-500'>
              This may take a few moments...
            </p>
          </div>
        )}

        <div className='border-t border-gray-200 my-6'></div>

        {/* Action Buttons */}
        {/* <div className="flex justify-center space-x-4 mt-8">
          <button
            onClick={handleFalseClick}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              isProcessing
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-red-100 text-red-600 hover:bg-red-200"
            }`}
            disabled={isProcessing}
          >
            False (Stop)
          </button>
          <button
            onClick={handleTrueClick}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              isProcessing
                ? "bg-blue-200 text-blue-700 cursor-not-allowed"
                : "bg-blue-100 text-blue-600 hover:bg-blue-200"
            }`}
            disabled={isProcessing}
          >
            True (Start)
          </button>
        </div> */}

        {/* Status Message */}
        {isCompleted && (
          <div className='mt-6 p-3 bg-green-50 text-green-700 rounded-lg text-center'>
            <p>Payment processed successfully!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentScreen;
