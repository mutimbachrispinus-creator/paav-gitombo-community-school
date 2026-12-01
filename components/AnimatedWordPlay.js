'use client';
import { useState, useEffect } from 'react';

/**
 * AnimatedWordPlay
 * Editorial high-contrast rotating word pill for institutional headlines.
 */
export default function AnimatedWordPlay({
  words = ['Leaders', 'Innovators', 'Scholars', 'Champions', 'Visionaries'],
  interval = 2800,
  className = ''
}) {
  const [index, setIndex] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!words || words.length <= 1) return;

    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setIndex(prev => (prev + 1) % words.length);
        setAnimating(false);
      }, 240);
    }, interval);

    return () => clearInterval(timer);
  }, [words, interval]);

  const currentWord = words[index] || words[0];

  return (
    <span
      className={`word-play-badge ${className}`}
      aria-label={currentWord}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        verticalAlign: 'baseline',
        position: 'relative',
        overflow: 'hidden',
        minWidth: '132px',
        textAlign: 'center',
        padding: '2px 18px 4px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, var(--primary-red, #801020) 0%, var(--dark-red, #520813) 100%)',
        border: '1px solid rgba(223, 155, 40, 0.55)',
        boxShadow: '0 6px 18px rgba(128, 16, 32, 0.22)',
        margin: '0 4px'
      }}
    >
      <span
        style={{
          display: 'inline-block',
          fontFamily: 'var(--font-display, Georgia, serif)',
          fontStyle: 'italic',
          fontWeight: 700,
          letterSpacing: '0.2px',
          color: '#FFFFFF',
          transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.24s ease',
          transform: animating ? 'translateY(-10px) scale(0.97)' : 'translateY(0) scale(1)',
          opacity: animating ? 0.15 : 1,
          whiteSpace: 'nowrap'
        }}
      >
        {currentWord}
      </span>
    </span>
  );
}
