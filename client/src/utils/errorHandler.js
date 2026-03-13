import toast from 'react-hot-toast';

// Intelligent error handling utility
export class ErrorHandler {
  static handle(error, customMessage = null) {
    console.error('Error:', error);

    // Network errors
    if (!error.response) {
      toast.error(customMessage || 'Network error. Please check your connection.');
      return;
    }

    const status = error.response.status;
    const message = error.response.data?.message;

    switch (status) {
      case 400:
        toast.error(message || customMessage || 'Invalid request. Please check your input.');
        break;
      case 401:
        toast.error('Please log in to continue.');
        // Redirect handled by axios interceptor
        break;
      case 403:
        toast.error('You don\'t have permission to perform this action.');
        break;
      case 404:
        toast.error(message || 'Resource not found.');
        break;
      case 409:
        toast.error(message || 'This action conflicts with existing data.');
        break;
      case 422:
        // Validation errors
        if (error.response.data?.errors) {
          const errors = error.response.data.errors;
          Object.values(errors).forEach(err => {
            toast.error(err);
          });
        } else {
          toast.error(message || 'Validation failed.');
        }
        break;
      case 429:
        toast.error('Too many requests. Please slow down.');
        break;
      case 500:
        toast.error('Server error. Please try again later.');
        break;
      case 503:
        toast.error('Service temporarily unavailable. Please try again later.');
        break;
      default:
        toast.error(message || customMessage || 'Something went wrong. Please try again.');
    }
  }

  static success(message) {
    toast.success(message);
  }

  static info(message) {
    toast(message, {
      icon: 'ℹ️',
    });
  }

  static warning(message) {
    toast(message, {
      icon: '⚠️',
      style: {
        background: '#f59e0b',
        color: '#fff',
      },
    });
  }
}

export default ErrorHandler;
