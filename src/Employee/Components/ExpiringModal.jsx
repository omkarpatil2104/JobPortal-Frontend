import React from 'react';

const ExpiringModal = ({ onClose, onRenew, daysRemaining, paymentExpiryDate }) => {
  const handleRenew = () => {
    // Redirect to payment gateway for renewal
    window.location.href = "https://rzp.io/rzp/07GbAAva";
  };

  const handleContinue = () => {
    // Close modal and continue using the service
    onClose();
  };

  // Check if user came back from successful payment
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentSuccess = urlParams.get('payment_success');
    
    if (paymentSuccess === 'true') {
      // Update localStorage and call success callback
      localStorage.setItem('paymentDone', 'true');
      localStorage.setItem('expired', 'false');
      localStorage.setItem('expiringSoon', 'false');
      if (onRenew) {
        onRenew();
      }
    }
  }, [onRenew]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getUrgencyColor = () => {
    if (daysRemaining === 1) return 'text-red-600';
    if (daysRemaining <= 3) return 'text-orange-600';
    return 'text-yellow-600';
  };

  const getUrgencyBg = () => {
    if (daysRemaining === 1) return 'bg-red-100';
    if (daysRemaining <= 3) return 'bg-orange-100';
    return 'bg-yellow-100';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl animate-scale-in">
        <div className="text-center">
          {/* Icon */}
          <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${getUrgencyBg()} mb-4`}>
            <svg className={`h-6 w-6 ${getUrgencyColor()}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          {/* Title */}
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {daysRemaining === 1 ? 'Subscription Expires Tomorrow!' : 'Subscription Expiring Soon!'}
          </h3>

          {/* Message */}
          <div className="mt-2 text-sm text-gray-600">
            <p className={`font-semibold ${getUrgencyColor()}`}>
              {daysRemaining === 1 
                ? `Only 1 day remaining!` 
                : `Only ${daysRemaining} days remaining!`
              }
            </p>
            <p className="mt-2">
              Your subscription expires on {formatDate(paymentExpiryDate)}.
            </p>
            <p className="mt-1">
              Renew now to avoid any interruption in your job search.
            </p>
          </div>

          {/* Benefits Reminder */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Don't lose access to:</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>✓ Unlimited job searches</li>
              <li>✓ Your saved jobs</li>
              <li>✓ Direct apply features</li>
              <li>✓ Premium job listings</li>
            </ul>
          </div>

          {/* Urgency Message */}
          {daysRemaining === 1 && (
            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-700 font-medium">
                ⚠️ Your access will be suspended after tomorrow!
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            className={`flex-1 rounded-md border border-transparent shadow-sm px-4 py-2 ${
              daysRemaining === 1 
                ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' 
                : 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500'
            } text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:text-sm transition-colors duration-200`}
            onClick={handleRenew}
          >
            Renew Now (₹99/month)
          </button>
          
          <button
            type="button"
            className="flex-1 rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm transition-colors duration-200"
            onClick={handleContinue}
          >
            Continue for Now
          </button>
        </div>

        {/* Discount offer for urgent cases */}
        {daysRemaining <= 2 && (
          <div className="mt-4 text-center">
            <p className="text-xs text-green-600 font-medium">
              🎉 Special Offer: Renew now and get your first month at ₹79!
            </p>
          </div>
        )}

        {/* Auto-renewal info */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Renew now for uninterrupted access. You can manage your subscription anytime.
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

export default ExpiringModal;