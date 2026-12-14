import React from 'react';

interface MinimalistAppIconProps {
  size?: number;
  className?: string;
}

export const MinimalistAppIcon: React.FC<MinimalistAppIconProps> = ({
  size = 40,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 108 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 rounded-[24%] shadow-md border border-zinc-800/80 ${className}`}
      aria-label="Ícone Minimalista Calculadora Xiaomi"
    >
      <rect width="108" height="108" rx="24" fill="#181818" />
      {/* Círculo Superior Esquerdo (+) */}
      <circle cx="37" cy="37" r="13.5" fill="#262626" />
      <path d="M36 31.5H38V42.5H36V31.5ZM31.5 36H42.5V38H31.5V36Z" fill="#FFFFFF" />

      {/* Círculo Superior Direito (-) */}
      <circle cx="71" cy="37" r="13.5" fill="#262626" />
      <path d="M65.5 36H76.5V38H65.5V36Z" fill="#FFFFFF" />

      {/* Círculo Inferior Esquerdo (×) */}
      <circle cx="37" cy="71" r="13.5" fill="#262626" />
      <path
        d="M33.2 65.8L42.2 74.8L40.8 76.2L31.8 67.2L33.2 65.8ZM40.8 65.8L42.2 67.2L33.2 76.2L31.8 74.8L40.8 65.8Z"
        fill="#FFFFFF"
      />

      {/* Círculo Inferior Direito Laranja Xiaomi (=) */}
      <circle cx="71" cy="71" r="13.5" fill="#FF7425" />
      <path d="M65.5 67.8H76.5V69.8H65.5V67.8ZM65.5 72.2H76.5V74.2H65.5V72.2Z" fill="#FFFFFF" />
    </svg>
  );
};
