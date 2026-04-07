import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

type ApiErrorShape = {
  response?: {
    data?: {
      error?: string;
      details?: Record<string, string[]>;
    };
  };
};

export function applyApiFieldErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>
) {
  const apiError = error as ApiErrorShape;
  const details = apiError.response?.data?.details;

  if (!details) {
    return;
  }

  Object.entries(details).forEach(([field, messages]) => {
    const message = Array.isArray(messages) ? messages[0] : 'Campo inválido';

    setError(field as Path<TFieldValues>, {
      type: 'server',
      message,
    });
  });
}

export function getApiErrorMessage(error: unknown) {
  const apiError = error as ApiErrorShape;
  return apiError.response?.data?.error || 'Não foi possível continuar';
}