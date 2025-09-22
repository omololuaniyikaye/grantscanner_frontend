// Loading Spinner Component
const LoadingSpinner = ({ visible, message = "Loading..." }) => {
  if (!visible) return null;

  return (
    <div className="text-center p-5">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3"></div>
      <p className="text-gray-600">{message}</p>
    </div>
  );
};

export default LoadingSpinner;