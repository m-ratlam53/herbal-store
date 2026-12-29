import toast from 'react-hot-toast';

export const useToast = () => ({
  success: (m) => toast.success(m),
  error: (m) => toast.error(m),
});
