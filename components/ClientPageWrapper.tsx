'use client';

import { useState, useEffect, useRef } from 'react';
import OpeningScreen from './OpeningScreen';
import MemoryWorld from './MemoryWorld';
import { MemoryRoom, LoveLetterData, SiteConfig } from '../lib/memories';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ClientPageWrapperProps {
  rooms: MemoryRoom[];
  letter: LoveLetterData;
  config: SiteConfig;
}

export default function ClientPageWrapper({
  rooms,
  letter,
  config,
}: ClientPageWrapperProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showCover, setShowCover] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  // Disable native body / html scrolls completely to guarantee no mobile address bar jumping or layout jitter
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.height = '100%';
    document.body.style.height = '100%';
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

  // direct smooth lerped scroll engine capturing wheel, touch, and arrows
  useEffect(() => {
    if (!isUnlocked) return;

    const handleWheel = (e: WheelEvent) => {
      // Small tick changes target progress
      const speedFactor = 0.0006; 
      targetProgressRef.current += e.deltaY * speedFactor;
      targetProgressRef.current = Math.max(0, Math.min(1, targetProgressRef.current));
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touchY = e.touches[0].clientY;
      const deltaY = touchStartY - touchY;
      touchStartY = touchY;

      const speedFactor = 0.002;
      targetProgressRef.current += deltaY * speedFactor;
      targetProgressRef.current = Math.max(0, Math.min(1, targetProgressRef.current));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 0.04;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        targetProgressRef.current += step;
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        targetProgressRef.current -= step;
      } else {
        return;
      }
      targetProgressRef.current = Math.max(0, Math.min(1, targetProgressRef.current));
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    // High performance animation loop
    let animFrameId: number;
    const updateLoop = () => {
      const easeFactor = 0.075; // Buttery smooth deceleration
      const diff = targetProgressRef.current - currentProgressRef.current;
      
      if (Math.abs(diff) < 0.0001) {
        currentProgressRef.current = targetProgressRef.current;
      } else {
        currentProgressRef.current += diff * easeFactor;
      }

      setScrollProgress(currentProgressRef.current);
      animFrameId = requestAnimationFrame(updateLoop);
    };

    animFrameId = requestAnimationFrame(updateLoop);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(animFrameId);
    };
  }, [isUnlocked]);

  const handleStartJourney = () => {
    setIsUnlocked(true);
    // Unmount cover screen after fadeout to free memory
    setTimeout(() => {
      setShowCover(false);
    }, 1500);
  };

  return (
    <div 
      className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#FFF8F0]" 
      id="main-applet-fixed-container"
    >
      {/* 1. Procedural Sketchbook Paper Grain Overlay filter */}
      <div className="paper-grain-overlay font-serif" />

      {/* 2. Interactive Fading Cover Gate */}
      {showCover && (
        <OpeningScreen
          onStart={handleStartJourney}
          anniversaryLabel={config.anniversary_label}
          openingDedication={config.opening_dedication}
        />
      )}

      {/* 3. Main canvas container situated behind overlays, filling the viewport with absolute positioning */}
      <div 
        ref={viewportRef} 
        className="absolute inset-0 w-full h-full overflow-hidden z-0 pointer-events-auto"
        id="canvas-absolute-viewport"
      >
        <MemoryWorld
          rooms={rooms}
          letter={letter}
          anniversaryLabel={config.anniversary_label}
          isUnlocked={isUnlocked}
          scrollProgress={scrollProgress}
          onProgressChange={(p) => {
            targetProgressRef.current = p;
          }}
        />
      </div>
    </div>
  );
}
