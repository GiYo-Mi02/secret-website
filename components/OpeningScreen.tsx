'use client';

import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { Heart } from 'lucide-react';

interface OpeningScreenProps {
  onStart: () => void;
  anniversaryLabel: string;
  openingDedication: string;
}

export default function OpeningScreen({
  onStart,
  anniversaryLabel,
  openingDedication,
}: OpeningScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPageRef = useRef<HTMLDivElement>(null);
  const rightPageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial romantic fade-in entrance
    const tl = gsap.timeline();
    tl.fromTo(
      contentRef.current,
      { scale: 0.9, opacity: 0, y: 15 },
      { scale: 1, opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }
    );
  }, []);

  const handleOpenBook = () => {
    const tl = gsap.timeline({
      onComplete: () => {
        onStart();
      },
    });

    // Fade out main card content
    tl.to(contentRef.current, {
      opacity: 0,
      scale: 0.95,
      y: -20,
      duration: 0.5,
      ease: 'power2.in',
    });

    // Animate pages parting like opening a real handbook
    tl.to(
      leftPageRef.current,
      {
        xPercent: -100,
        duration: 1.0,
        ease: 'power3.inOut',
      },
      '-=0.2'
    );

    tl.to(
      rightPageRef.current,
      {
        xPercent: 100,
        duration: 1.0,
        ease: 'power3.inOut',
      },
      '-=1.0'
    );

    // Fade out main background container completely
    tl.to(
      containerRef.current,
      {
        opacity: 0,
        duration: 0.4,
      },
      '-=0.4'
    );
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-transparent"
      id="intro-gate-screen"
    >
      {/* Split Pages matching the physical organic sketchbook vibe */}
      <div
        ref={leftPageRef}
        className="absolute top-0 left-0 w-1/2 h-full bg-[#FFFBEF] border-r border-[#1A1A2E]/20 flex items-center justify-end"
      >
        <div className="paper-grain-overlay" />
      </div>

      <div
        ref={rightPageRef}
        className="absolute top-0 right-0 w-1/2 h-full bg-[#FFFBEF] border-l border-[#1A1A2E]/20 flex items-center justify-start"
      >
        <div className="paper-grain-overlay" />
      </div>

      {/* Sketchbook Content (floating in center over the split pages) */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-lg w-full mx-4 flex flex-col items-center text-center p-8 bg-[#FFFBEF] rounded-[40px_20px_40px_10px] border-2 border-[#1A1A2E] shadow-[8px_8px_0px_#D4C5E2] transform rotate-[-0.5deg]"
      >
        {/* Handsketched rose icon */}
        <div className="mb-4 text-5xl animate-bounce letter-stagger">🌹</div>

        <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#E8A0A0] mb-2 font-mono">
          {anniversaryLabel}
        </span>

        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1A1A2E] mb-3 leading-tight">
          {"Gio & Bri's Memory Sketchbook"}
        </h1>

        <p className="font-sans text-sm text-[#1A1A2E]/70 max-w-xs mb-8 leading-relaxed">
          {openingDedication}
        </p>

        {/* Start button with hand-drawn click accent */}
        <button
          onClick={handleOpenBook}
          className="group relative px-8 py-3.5 bg-[#FFFBEF] text-[#1A1A2E] text-sm font-bold border-2 border-[#1A1A2E] rounded-full shadow-[4px_4px_0px_#1A1A2E] hover:shadow-[1px_1px_0px_#1A1A2E] hover:translate-x-[3px] hover:translate-y-[3px] transition-all duration-150 flex items-center gap-2 cursor-pointer"
        >
          <span>Open Our Book</span>
          <Heart className="w-4 h-4 text-[#E8A0A0] fill-[#FFFBEF] group-hover:scale-125 transition-transform" />
        </button>

        <div className="text-[10px] text-[#1A1A2E]/40 font-mono mt-8 uppercase tracking-wider">
          {"4 MONTHS IN, FOREVER TO GO • EST. FEB 2026"}
        </div>
      </div>
    </div>
  );
}
