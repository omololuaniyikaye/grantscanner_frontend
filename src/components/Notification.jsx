// Notification Component
const Notification = ({ notification }) => {
  if (!notification) return null;

  return (
    <div className={`fixed top-5 right-5 p-3 rounded-lg text-white font-semibold z-50 transform transition-transform duration-300 max-w-sm ${
      notification.type === 'success' ? 'bg-green-500' : 
      notification.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    }`}>
      {notification.message}
    </div>
  );
};

export default Notification;