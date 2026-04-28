import React from 'react';
import { X } from 'lucide-react';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  required?: boolean;
  prefix?: string;
  size?: 'sm' | 'md';
  onClear?: () => void;
  as?: 'input' | 'textarea';
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input({
  label,
  error,
  required = false,
  prefix,
  size = 'md',
  onClear,
  as = 'input',
  className = '',
  value,
  onChange,
  ...props
}, ref) {
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-3 py-2 text-sm',
  };

  const baseInput = `w-full rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent ${sizes[size]}`;
  const requiredStyle = required
    ? 'bg-amber-400/20 border-amber-400/40 text-gray-800 dark:text-white placeholder:text-amber-600/50 dark:placeholder:text-amber-200/50'
    : 'bg-gray-100 border-gray-300 text-gray-800 placeholder:text-gray-400 dark:bg-slate-700 dark:border-slate-600 dark:text-white dark:placeholder:text-slate-400';
  const errorStyle = error ? 'border-red-500 focus:ring-red-500' : '';

  if (as === 'textarea') {
    return (
      <div className={`space-y-1 ${className}`}>
        {label && (
          <label className="block text-sm font-medium text-gray-600 dark:text-slate-300">
            {label}
            {required && <span className="text-amber-500 dark:text-amber-400 ml-1">*</span>}
          </label>
        )}
        <textarea
          className={`${baseInput} ${requiredStyle} ${errorStyle} resize-none`}
          rows={3}
          value={value as string}
          onChange={onChange as any}
        />
        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
      </div>
    );
  }

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300">
          {label}
          {required && <span className="text-amber-500 dark:text-amber-400 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 dark:text-slate-400 font-medium">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          className={`${baseInput} ${requiredStyle} ${errorStyle} ${prefix ? 'pl-12' : ''} ${onClear ? 'pr-8' : ''}`}
          value={value}
          onChange={onChange}
          {...props}
        />
        {onClear && value && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-600 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
});

export default Input;

// Textarea variant (standalone export for backward compat)
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300">{label}</label>
      )}
      <textarea
        className="w-full px-3 py-2 text-sm rounded-lg bg-gray-100 border border-gray-300 text-gray-800 placeholder:text-gray-400 dark:bg-slate-700 dark:border-slate-600 dark:text-white dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent resize-none"
        rows={3}
        {...props}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}
