import React from 'react';
import { useNavigate } from 'react-router-dom';

const SubscriptionModal = ({ onClose, onSuccess, isRenewal = false, subscriptionData }) => {
  const navigate = useNavigate();

  const handlePayment = () => {
    // Redirect to payment gateway
    window.location.href = "https://rzp.io/rzp/07GbAAva";
  };

  // Check if user came back from successful payment
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentSuccess = urlParams.get('payment_success');
    
    if (paymentSuccess === 'true') {
      // Update localStorage and call success callback
      localStorage.setItem('paymentDone', 'true');
      localStorage.setItem('expired', 'false');
      if (onSuccess) {
        onSuccess();
      }
    }
  }, [onSuccess]);

  const getModalContent = () => {
    if (isRenewal && subscriptionData?.expired) {
      return {
        icon: (
          <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        ),
        bgColor: 'bg-red-100',
        title: 'Subscription Expired',
        message: (
          <div>
            <p>Your subscription has expired on {new Date(subscriptionData.paymentExpiryDate).toLocaleDateString()}.</p>
            <p className="mt-2">Renew now to continue accessing the job portal!</p>
          </div>
        ),
        buttonText: 'Renew Now (₹99/month)',
        buttonColor: 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
      };
    } else {
      return {
        icon: (
          <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        bgColor: 'bg-yellow-100',
        title: 'Subscription Required',
        message: (
          <div>
            <p>You need an active subscription to access the job portal.</p>
            <p className="mt-2">Subscribe now to unlock all features!</p>
          </div>
        ),
        buttonText: 'Pay Now (₹99/month)',
        buttonColor: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
      };
    }
  };

  const content = getModalContent();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl animate-scale-in">
        <div className="text-center">
          <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${content.bgColor} mb-4`}>
            {content.icon}
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">{content.title}</h3>
          <div className="mt-2 text-sm text-gray-500">
            {content.message}
          </div>
          
          {/* Subscription Benefits */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">What you get:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>✓ Unlimited job searches</li>
              <li>✓ Save unlimited jobs</li>
              <li>✓ Direct apply links</li>
              <li>✓ 24/7 access to job portal</li>
              <li>✓ Latest job notifications</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            className={`rounded-md border border-transparent shadow-sm px-6 py-2 ${content.buttonColor} text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm transition-colors duration-200`}
            onClick={handlePayment}
          >
            {content.buttonText}
          </button>
        </div>

        {/* Terms and conditions */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            By subscribing, you agree to our terms and conditions. 
            Subscription will auto-renew monthly.
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default SubscriptionModal;