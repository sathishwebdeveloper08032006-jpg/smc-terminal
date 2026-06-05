import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  loading?: boolean;
  className?: string;
  disabled?: boolean;
  onClick?: (e?: React.MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
}

const variantClass = {
  primary: `
    bg-gradient-to-b
    from-emerald-400/20
    to-emerald-500/10
    border border-emerald-400/20
    text-emerald-300
    shadow-[0_0_30px_rgba(16,185,129,0.12),0_2px_8px_rgba(0,0,0,0.3)]
    hover:border-emerald-400/40
    hover:bg-emerald-500/10
    hover:text-emerald-200
    hover:shadow-[0_0_40px_rgba(16,185,129,0.2),0_4px_16px_rgba(0,0,0,0.4)]
  `,

  secondary: `
    bg-white/[0.03]
    border border-white/[0.06]
    text-gray-300
    shadow-[0_2px_8px_rgba(0,0,0,0.2)]
    hover:bg-white/[0.05]
    hover:border-white/[0.12]
    hover:text-white
    hover:shadow-[0_0_24px_rgba(255,255,255,0.04),0_4px_16px_rgba(0,0,0,0.3)]
  `,

  danger: `
    bg-gradient-to-b
    from-rose-400/15
    to-rose-500/10
    border border-rose-400/20
    text-rose-300
    shadow-[0_0_25px_rgba(244,63,94,0.08),0_2px_8px_rgba(0,0,0,0.3)]
    hover:border-rose-400/40
    hover:bg-rose-500/10
    hover:text-rose-200
    hover:shadow-[0_0_40px_rgba(244,63,94,0.18),0_4px_16px_rgba(0,0,0,0.4)]
  `,

  ghost: `
    bg-transparent
    border border-transparent
    text-gray-400
    hover:bg-white/[0.04]
    hover:text-white
  `,
};

const sizes = {
  sm: `
    h-9
    px-3
    text-xs
    rounded-lg
  `,

  md: `
    h-11
    px-4
    text-sm
    rounded-2xl
  `,

  lg: `
    h-14
    px-6
    text-[15px]
    rounded-2xl
  `,
};

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  loading,
  className = '',
  disabled,
  onClick,
  type,
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{
        scale: disabled ? 1 : 1.02,
      }}
      whileTap={{
        scale: disabled ? 1 : 0.97,
      }}
      transition={{
        type: 'spring',
        damping: 20,
        stiffness: 350,
      }}
      className={`
        relative
        overflow-hidden
        inline-flex
        items-center
        justify-center
        gap-2
        font-medium
        tracking-[0.01em]
        backdrop-blur-xl
        transition-all duration-300
        select-none
        whitespace-nowrap
        outline-none

        before:absolute
        before:inset-0
        before:opacity-0
        before:transition-opacity
        before:duration-300
        before:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_60%)]

        hover:before:opacity-100

        disabled:pointer-events-none
        disabled:opacity-40
        disabled:grayscale

        ${variantClass[variant]}
        ${sizes[size]}
        ${className}
      `}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
    >
      {/* content */}
      <span
        className="
          relative z-10
          inline-flex
          items-center
          justify-center
          gap-2
        "
      >
        {loading ? (
          <>
            <svg
              className="
                animate-spin
                h-4 w-4
                shrink-0
              "
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-20"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />

              <path
                className="opacity-90"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>

            <span>Loading</span>
          </>
        ) : (
          children
        )}
      </span>
    </motion.button>
  );
}
