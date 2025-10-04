export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'info';

export interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface InputFieldProps {
  id: string;
  label: string;
  type: string;
  name: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  error?: string;
  className?: string;
  autoComplete?: string;
  icon?: React.ReactNode;
}