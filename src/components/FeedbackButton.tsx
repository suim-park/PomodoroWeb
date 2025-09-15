import React from 'react';
import { MessageCircle } from 'lucide-react';

const FeedbackButton: React.FC = () => {
  const handleFeedbackClick = () => {
    const subject = encodeURIComponent('Pomodoro Timer Feedback');
    const body = encodeURIComponent(
      `Hi there!\n\nI have some feedback about the Pomodoro Timer app:\n\n[Please share your thoughts, suggestions, or bug reports here]\n\nThank you for your feedback!`
    );
    
    const mailtoLink = `mailto:suim.park825@gmail.com?subject=${subject}&body=${body}`;
    window.open(mailtoLink, '_blank');
  };

  return (
    <button
      onClick={handleFeedbackClick}
      className="fixed top-4 left-4 z-50 bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-300"
      title="Send Feedback"
      aria-label="Send Feedback"
    >
      <MessageCircle size={20} />
    </button>
  );
};

export default FeedbackButton;

