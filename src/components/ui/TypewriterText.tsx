"use client";

import { useEffect, useState, useRef } from "react";

interface TypewriterTextProps {
  /** The text to type out */
  text: string;
  /** Alternate text to morph into on hover */
  hoverText?: string;
  /** Milliseconds per character */
  speed?: number;
  /** Delay before starting (ms) */
  delay?: number;
  /** Color of the text */
  color?: string;
  /** CSS class for the text */
  className?: string;
  /** Show blinking cursor at the end */
  showCursor?: boolean;
}

/**
 * TypewriterText — Reveals text character by character.
 * If hoverText is provided, morphs between text and hoverText on hover.
 */
export function TypewriterText({
  text,
  hoverText,
  speed = 45,
  delay = 0,
  color,
  className = "",
  showCursor = true,
}: TypewriterTextProps): React.ReactElement {
  const [displayed, setDisplayed] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const targetText = isHovered && hoverText ? hoverText : text;

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    setIsTyping(true);
    let charIndex = 0;

    const startTyping = (): void => {
      intervalRef.current = setInterval(() => {
        charIndex++;
        if (charIndex > targetText.length) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setIsTyping(false);
          return;
        }
        setDisplayed(targetText.slice(0, charIndex));
      }, speed);
    };

    if (delay > 0 && !isHovered) {
      setTimeout(startTyping, delay);
    } else {
      startTyping();
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [targetText, speed, delay, isHovered]);

  return (
    <span
      className={className}
      style={{ color }}
      onMouseEnter={() => hoverText && setIsHovered(true)}
      onMouseLeave={() => hoverText && setIsHovered(false)}
    >
      {displayed}
      {(isTyping || showCursor) && (
        <span
          className="animate-pulse"
          style={{ color: "var(--void-color-accent)" }}
        >
          _
        </span>
      )}
    </span>
  );
}
