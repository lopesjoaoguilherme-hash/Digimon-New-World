import React, { useEffect, useState, useRef } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number; // duration in ms, default 500ms
  className?: string;
  format?: (n: number) => React.ReactNode;
  highlightDelta?: boolean;
}

/**
 * AnimatedNumber smoothly interpolates (tweens) from the previous number
 * to the new number over a configurable duration using requestAnimationFrame.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  duration = 500,
  className = '',
  format,
  highlightDelta = true,
}) => {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const [trend, setTrend] = useState<'heal' | 'damage' | null>(null);
  const startValueRef = useRef<number>(value);
  const targetValueRef = useRef<number>(value);
  const startTimeRef = useRef<number | null>(null);
  const frameIdRef = useRef<number | null>(null);
  const trendTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (value === displayValue && targetValueRef.current === value) {
      return;
    }

    if (highlightDelta) {
      if (value > displayValue) {
        setTrend('heal');
      } else if (value < displayValue) {
        setTrend('damage');
      }

      if (trendTimeoutRef.current) {
        clearTimeout(trendTimeoutRef.current);
      }
      trendTimeoutRef.current = setTimeout(() => {
        setTrend(null);
      }, duration + 200);
    }

    startValueRef.current = displayValue;
    targetValueRef.current = value;
    startTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(1, elapsed / duration);

      // Ease-out cubic formula: 1 - (1 - t)^3
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(
        startValueRef.current + (targetValueRef.current - startValueRef.current) * easeProgress
      );

      setDisplayValue(currentVal);

      if (progress < 1) {
        frameIdRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(targetValueRef.current);
      }
    };

    frameIdRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameIdRef.current !== null) {
        cancelAnimationFrame(frameIdRef.current);
      }
    };
  }, [value, duration, highlightDelta]);

  const trendClass =
    trend === 'heal'
      ? 'text-emerald-600 transition-colors duration-200'
      : trend === 'damage'
      ? 'text-red-600 transition-colors duration-200'
      : '';

  return (
    <span className={`inline-block tabular-nums transition-transform ${trend ? 'scale-105 font-extrabold' : ''} ${trendClass} ${className}`}>
      {format ? format(displayValue) : displayValue}
    </span>
  );
};
