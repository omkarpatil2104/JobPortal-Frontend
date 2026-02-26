import React from "react";

const ExpiringReminderModal = ({ daysRemaining, onClose }) => {
  const handleRenew = () => {
    window.location.href = "https://rzp.io/rzp/07GbAAva";
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl animate-scale-in">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
            <svg
              className="h-6 w-6 text-yellow-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Subscription Expiring Soon
          </h3>
          <div className="mt-2 text-sm text-gray-600">
            <p>
              Your subscription will expire in{" "}
              <span className="font-semibold">{daysRemaining} days</span>.
            </p>
            <p className="mt-2">
              Renew now to avoid interruption in accessing the job portal.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            className="rounded-md border border-transparent shadow-sm px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            onClick={handleRenew}
          >
            Renew Now (₹99/month)
          </button>
          <button
            type="button"
            className="rounded-md border border-gray-300 shadow-sm px-6 py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
            onClick={onClose}
          >
            Remind Me Later
          </button>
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
        }p
      `}</style>
    </div>
  );
};

export default ExpiringReminderModal;