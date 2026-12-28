import type { ReactNode } from 'react';

type StateBoxVariant = 'loading' | 'error' | 'empty';

interface StateBoxProps {
  variant: StateBoxVariant;
  message: string;
  children?: ReactNode;
}

export function StateBox({ variant, message, children }: StateBoxProps) {
  const isError = variant === 'error';

  return (
    <div
      className={isError ? 'state-box state-box--error' : 'state-box'}
      role={isError ? 'alert' : 'status'}
    >
      <p>{message}</p>
      {children}
    </div>
  );
}