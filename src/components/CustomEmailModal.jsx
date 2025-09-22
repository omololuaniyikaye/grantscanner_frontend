import { useState } from "react";
import { API_BASE } from "../services/api";

const CustomEmailModal = ({ isOpen, onClose, grants, showNotification }) => {
  const [emailInput, setEmailInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setEmailInput('');
    setEmailSubject('');
    setEmailMessage('');
    onClose();
  };

  const handleSendCustomEmail = async () => {
    if (!emailInput.trim()) {
      showNotification('Please enter at least one email address', 'error');
      return;
    }

    if (!grants || grants.length === 0) {
      showNotification('No grants available to send', 'error');
      return;
    }

    // Parse emails from comma-separated input
    const emails = emailInput
      .split(',')
      .map(email => email.trim())
      .filter(email => email.length > 0);

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = emails.filter(email => !emailRegex.test(email));
    
    if (invalidEmails.length > 0) {
      showNotification(`Invalid email format: ${invalidEmails.join(', ')}`, 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/send-custom-grant-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emails: emails,
          grant_ids: grants.map(g => g.unique_id),
          custom_subject: emailSubject.trim() || undefined,
          custom_message: emailMessage.trim() || undefined
        })
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`Successfully sent ${grants.length} grant opportunities to ${emails.length} recipient(s)`, 'success');
        handleClose();
      } else {
        const errorData = await response.json();
        showNotification(errorData.error || 'Failed to send email', 'error');
      }
    } catch (error) {
      console.error('Error sending custom email:', error);
      showNotification('An error occurred while sending email', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">📧 Send Custom Grant Email</h3>
          <button 
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
          >
            ×
          </button>
        </div>
        
        <div className="mb-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800 font-semibold mb-2">
            📊 Sending {grants?.length || 0} grant opportunities
          </p>
          <div className="text-xs text-blue-600 max-h-20 overflow-y-auto">
            {grants?.slice(0, 5).map((grant, index) => (
              <div key={index}>• {grant.title}</div>
            ))}
            {grants?.length > 5 && (
              <div className="font-semibold">+ {grants.length - 5} more grants...</div>
            )}
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="recipient-emails" className="block text-sm font-semibold text-gray-700 mb-2">
            Recipient Email(s) *:
          </label>
          <textarea
            id="recipient-emails"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Enter email addresses separated by commas e.g., user1@example.com, user2@example.com, user3@example.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
            rows="3"
            disabled={isSubmitting}
          />
        </div>

        <div className="mb-4">
          <label htmlFor="email-subject" className="block text-sm font-semibold text-gray-700 mb-2">
            Custom Subject (optional):
          </label>
          <input
            id="email-subject"
            type="text"
            value={emailSubject}
            onChange={(e) => setEmailSubject(e.target.value)}
            placeholder="Leave blank for default subject"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            disabled={isSubmitting}
          />
        </div>

        <div className="mb-6">
          <label htmlFor="email-message" className="block text-sm font-semibold text-gray-700 mb-2">
            Custom Message (optional):
          </label>
          <textarea
            id="email-message"
            value={emailMessage}
            onChange={(e) => setEmailMessage(e.target.value)}
            placeholder="Add a personal message that will appear at the top of the email..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
            rows="3"
            disabled={isSubmitting}
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            onClick={handleSendCustomEmail}
            className="flex-1 px-4 py-3 bg-pink-500 text-white rounded-lg font-semibold hover:bg-pink-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Sending...' : `Send to ${emailInput.split(',').filter(e => e.trim()).length || 0} Recipients`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomEmailModal;