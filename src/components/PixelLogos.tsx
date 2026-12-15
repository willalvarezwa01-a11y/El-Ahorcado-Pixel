import React from 'react';

interface LogoProps {
  className?: string;
}

export const AppCrestLogo: React.FC<LogoProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect width="32" height="32" fill="#0f1526" />
    <rect x="1" y="1" width="30" height="30" fill="#111626" />
    <rect width="32" height="2" fill="#2e354d" />
    <rect y="30" width="32" height="2" fill="#2e354d" />
    <rect width="2" height="32" fill="#2e354d" />
    <rect x="30" width="2" height="32" fill="#2e354d" />
    {/* Gold corner rivets */}
    <rect x="1" y="1" width="2" height="2" fill="#f59e0b" />
    <rect x="29" y="1" width="2" height="2" fill="#f59e0b" />
    <rect x="1" y="29" width="2" height="2" fill="#f59e0b" />
    <rect x="29" y="29" width="2" height="2" fill="#f59e0b" />

    {/* Stars */}
    <rect x="5" y="4" width="1" height="1" fill="#fef08a" />
    <rect x="25" y="6" width="1" height="1" fill="#fef08a" />
    <rect x="22" y="4" width="1" height="1" fill="#94a3b8" />

    {/* Cobblestone base */}
    <rect x="2" y="26" width="28" height="4" fill="#1f2538" />
    <rect x="2" y="26" width="28" height="1" fill="#333d59" />

    {/* Gallows */}
    <rect x="7" y="23" width="18" height="2" fill="#5c3a21" />
    <rect x="7" y="23" width="18" height="1" fill="#855331" />
    <rect x="9" y="7" width="2" height="16" fill="#6b4226" />
    <rect x="9" y="7" width="1" height="16" fill="#8c5835" />
    <rect x="8" y="6" width="14" height="2" fill="#6b4226" />
    <rect x="8" y="6" width="14" height="1" fill="#8c5835" />
    <rect x="11" y="9" width="2" height="1" fill="#5c3a21" />
    <rect x="12" y="8" width="2" height="1" fill="#5c3a21" />
    <rect x="10" y="7" width="1" height="1" fill="#cbd5e1" />

    {/* Rope */}
    <rect x="19" y="8" width="1" height="4" fill="#f59e0b" />
    <rect x="18" y="12" width="3" height="1" fill="#d97706" />

    {/* Knight Hero */}
    <rect x="18" y="11" width="2" height="2" fill="#ef4444" />
    <rect x="17" y="12" width="2" height="1" fill="#dc2626" />
    <rect x="16" y="13" width="7" height="4" fill="#94a3b8" />
    <rect x="17" y="12" width="5" height="1" fill="#cbd5e1" />
    <rect x="16" y="15" width="7" height="1" fill="#334155" />
    <rect x="17" y="15" width="2" height="1" fill="#fbbf24" />
    <rect x="20" y="15" width="2" height="1" fill="#fbbf24" />
    <rect x="17" y="17" width="5" height="1" fill="#64748b" />
    <rect x="16" y="18" width="7" height="5" fill="#475569" />
    <rect x="16" y="18" width="2" height="5" fill="#64748b" />
    <rect x="17" y="18" width="5" height="1" fill="#f59e0b" />
    <rect x="18" y="21" width="3" height="1" fill="#f59e0b" />

    {/* Torch */}
    <rect x="6" y="17" width="1" height="6" fill="#5c3a21" />
    <rect x="5" y="15" width="3" height="2" fill="#ea580c" />
    <rect x="6" y="13" width="1" height="3" fill="#fbbf24" />
    <rect x="6" y="15" width="1" height="1" fill="#ffffff" />
  </svg>
);

export const CodeMasterLogo: React.FC<LogoProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect width="16" height="16" fill="#191d2b" />
    <rect width="16" height="1" fill="#f59e0b" />
    <rect y="15" width="16" height="1" fill="#f59e0b" />
    <rect width="1" height="16" fill="#f59e0b" />
    <rect x="15" width="1" height="16" fill="#f59e0b" />
    {/* Pixel < / > code emblem */}
    <rect x="4" y="6" width="1" height="1" fill="#38bdf8" />
    <rect x="3" y="7" width="1" height="2" fill="#38bdf8" />
    <rect x="4" y="9" width="1" height="1" fill="#38bdf8" />

    <rect x="8" y="5" width="1" height="2" fill="#fbbf24" />
    <rect x="7" y="7" width="1" height="2" fill="#fbbf24" />
    <rect x="6" y="9" width="1" height="2" fill="#fbbf24" />

    <rect x="11" y="6" width="1" height="1" fill="#10b981" />
    <rect x="12" y="7" width="1" height="2" fill="#10b981" />
    <rect x="11" y="9" width="1" height="1" fill="#10b981" />
  </svg>
);
