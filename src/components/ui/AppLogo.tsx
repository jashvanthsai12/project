import React from "react";

interface AppLogoProps {
  className?: string;
  size?: number;
}

export function AppLogo({ className = "h-8 w-8", size = 32 }: AppLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
    >
      <defs>
        <linearGradient id="goldGradientComp" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBF5B7" />
          <stop offset="30%" stopColor="#E5B842" />
          <stop offset="70%" stopColor="#C7922B" />
          <stop offset="100%" stopColor="#9A6B1F" />
        </linearGradient>
      </defs>

      <g transform="translate(0, 4)">
        {/* Top Head Circle */}
        <circle
          cx="60"
          cy="36"
          r="11"
          fill="none"
          stroke="url(#goldGradientComp)"
          strokeWidth="6"
        />

        {/* Continuous Soaring Wing-Person Body Line Art */}
        <path
          d="M 22 45 
             C 32 30, 48 35, 60 54 
             C 72 35, 88 30, 98 45 
             C 88 58, 74 72, 60 72 
             C 46 72, 32 58, 22 45 Z"
          fill="none"
          stroke="url(#goldGradientComp)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export default AppLogo;
