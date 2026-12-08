import React from 'react';

export const Logo = ({ size = 36, className = '', showText = false, animated = true }) => {
  return (
    <div className={`ey-brand-logo ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={animated ? 'ey-logo-svg animated' : 'ey-logo-svg'}
        style={{ flexShrink: 0, overflow: 'visible' }}
      >
        <defs>
          {/* Deep Navy Glass Background */}
          <radialGradient id="ey-bg-grad" cx="50%" cy="25%" r="85%">
            <stop offset="0%" stopColor="#121742" />
            <stop offset="60%" stopColor="#0A0E2E" />
            <stop offset="100%" stopColor="#070A20" />
          </radialGradient>

          {/* Cobalt Primary Brand Gradient */}
          <linearGradient id="ey-primary-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4D5FFF" />
            <stop offset="50%" stopColor="#2438F5" />
            <stop offset="100%" stopColor="#1B2BD0" />
          </linearGradient>

          {/* Sun Yellow Secondary Gradient */}
          <linearGradient id="ey-secondary-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF285" />
            <stop offset="50%" stopColor="#FFE14D" />
            <stop offset="100%" stopColor="#E6C429" />
          </linearGradient>

          {/* Border Gradient (Cobalt -> Yellow -> Navy) */}
          <linearGradient id="ey-border-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2438F5" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FFE14D" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0A0E2E" stopOpacity="0.8" />
          </linearGradient>

          {/* Precision Neon Glow Filter */}
          <filter id="ey-neon-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur1" />
            <feGaussianBlur stdDeviation="6" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Drop Shadow */}
          <filter id="ey-drop-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2438F5" floodOpacity="0.30" />
          </filter>
        </defs>

        {/* Squircle Badge Container */}
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="24"
          fill="url(#ey-bg-grad)"
          stroke="url(#ey-border-grad)"
          strokeWidth="1.8"
          filter="url(#ey-drop-shadow)"
        />

        {/* Ambient Core Lighting */}
        <circle cx="50" cy="50" r="30" fill="#2438F5" opacity="0.16" filter="url(#ey-neon-glow)" />

        {/* Monogram Graphic Layer — Creative IS7 / ISS7 */}
        <g filter="url(#ey-neon-glow)">
          {/* Creative 'I' pillar + glowing spark dot */}
          <circle cx="21" cy="24" r="3.6" fill="url(#ey-secondary-grad)" />
          <path
            d="M 21 34 V 72"
            stroke="url(#ey-primary-grad)"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />

          {/* Flowing Geometric 'S' */}
          <path
            d="M 52 33 C 51 28.5 46.5 27.5 41.5 27.5 C 35.5 27.5 31.5 30.8 31.5 36.2 C 31.5 42.2 36.5 44.8 42.5 47.6 C 48.5 50.4 53 53.5 53 60.5 C 53 67.5 47.5 72 40.5 72 C 35 72 31.5 69.5 30.5 65.5"
            stroke="url(#ey-primary-grad)"
            strokeWidth="6.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Sharp Dynamic '7' in Sun Gold */}
          <path
            d="M 59 28 H 81 L 64 72"
            stroke="url(#ey-secondary-grad)"
            strokeWidth="7.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Terminal Accent Dot */}
          <circle cx="80" cy="71" r="3.2" fill="#FFE14D" />

          {/* Subtle Star Spark at Top Right */}
          <path
            d="M 85 16 L 86.4 20.2 L 90.6 21.6 L 86.4 23 L 85 27.2 L 83.6 23 L 79.4 21.6 L 83.6 20.2 Z"
            fill="#FFE14D"
            opacity="0.95"
          />
        </g>
      </svg>

      {showText && (
        <div className="ey-logo-text" style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          <span style={{
            fontSize: `${Math.round(size * 0.44)}px`,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            background: 'linear-gradient(135deg, #F6F4EF 40%, #FFE14D 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontFamily: 'inherit'
          }}>
            Islam El-Shahat
          </span>
          <span style={{
            fontSize: `${Math.round(size * 0.22)}px`,
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--mut, #A5A8C4)',
            marginTop: '2px'
          }}>
            Full-Stack Dev
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
