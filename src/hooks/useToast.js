import { toast } from 'sonner';

/**
 * Hook centralizado para mostrar notificaciones
 * Proporciona métodos para éxito, error, advertencia e información
 */
export function useToast() {
  return {
    success: (message, options = {}) => toast.success(message, {
      duration: 4000,
      ...options,
    }),
    error: (message, options = {}) => toast.error(message, {
      duration: 5000,
      ...options,
    }),
    warning: (message, options = {}) => toast.warning(message, {
      duration: 4000,
      ...options,
    }),
    info: (message, options = {}) => toast.info(message, {
      duration: 4000,
      ...options,
    }),
    loading: (message, options = {}) => toast.loading(message, {
      duration: 0,
      ...options,
    }),
    promise: (promise, messages, options = {}) => toast.promise(promise, messages, {
      duration: 5000,
      ...options,
    }),
    dismiss: () => toast.dismiss(),
  };
}

