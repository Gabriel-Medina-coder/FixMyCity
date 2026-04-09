import { useCallback, useMemo } from 'react';
import { toast } from 'sonner';

/**
 * Hook centralizado para mostrar notificaciones
 * Proporciona métodos para éxito, error, advertencia e información
 */
export function useToast() {
  const success = useCallback((message, options = {}) => toast.success(message, {
      duration: 4000,
      ...options,
    }), []);

  const error = useCallback((message, options = {}) => toast.error(message, {
      duration: 5000,
      ...options,
    }), []);

  const warning = useCallback((message, options = {}) => toast.warning(message, {
      duration: 4000,
      ...options,
    }), []);

  const info = useCallback((message, options = {}) => toast.info(message, {
      duration: 4000,
      ...options,
    }), []);

  const loading = useCallback((message, options = {}) => toast.loading(message, {
      duration: 0,
      ...options,
    }), []);

  const promise = useCallback((promiseRef, messages, options = {}) => toast.promise(promiseRef, messages, {
      duration: 5000,
      ...options,
    }), []);

  const dismiss = useCallback(() => toast.dismiss(), []);

  return useMemo(() => ({
    success,
    error,
    warning,
    info,
    loading,
    promise,
    dismiss,
  }), [success, error, warning, info, loading, promise, dismiss]);
}

