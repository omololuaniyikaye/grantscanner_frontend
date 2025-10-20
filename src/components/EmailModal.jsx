import { useEffect, useState } from "react";
import { API_BASE } from "../services/api";

const EmailModal = ({ grant, isOpen, onClose, showNotification }) => {
  const [emailInput, setEmailInput] = useState("");
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);

  const handleClose = () => {
    setEmailInput("");
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden"; // add this line
    } else {
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleSendCustomEmail = async () => {
    if (!emailInput.trim()) {
      showNotification("Please enter at least one email address", "error");
      return;
    }

    // Parse emails from comma-separated input
    const emails = emailInput
      .split(",")
      .map((email) => email.trim())
      .filter((email) => email.length > 0);

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = emails.filter((email) => !emailRegex.test(email));

    if (invalidEmails.length > 0) {
      showNotification(
        `Invalid email format: ${invalidEmails.join(", ")}`,
        "error"
      );
      return;
    }

    setIsSubmittingEmail(true);

    try {
      const response = await fetch(
        `${API_BASE}/opportunities/${grant.unique_id}/send-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ emails: emails }),
        }
      );

      if (response.ok) {
        showNotification(
          `Grant details sent successfully to ${emails.length} recipient(s)`,
          "success"
        );
        handleClose();
      } else {
        const errorData = await response.json();
        showNotification(errorData.error || "Failed to send email", "error");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      showNotification("An error occurred while sending email", "error");
    } finally {
      setIsSubmittingEmail(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 rounded-2xl bg-black bg-opacity-10 backdrop-blur-lg flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            📧 Send Grant Details
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">
            Sending: <strong>{grant.title}</strong>
          </p>
        </div>

        <div className="mb-4">
          <label
            htmlFor="email-input"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Recipient Email(s):
          </label>
          <textarea
            id="email-input"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Enter email addresses separated by commas e.g., user1@example.com, user2@example.com, user3@example.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            rows="3"
            disabled={isSubmittingEmail}
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            disabled={isSubmittingEmail}
          >
            Cancel
          </button>
          <button
            onClick={handleSendCustomEmail}
            className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            disabled={isSubmittingEmail}
          >
            {isSubmittingEmail ? "Sending..." : "Send Email"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailModal;
