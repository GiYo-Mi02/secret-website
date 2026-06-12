'use client';

import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { X, Heart, Sparkles, Camera, ZoomIn } from 'lucide-react';
import { staticPhotos, MemoryPhoto } from '../lib/memories';

interface MemoryCollageProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function MemoryCollage({ isVisible, onClose }: MemoryCollageProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // GSAP animation to slide the collage in from the bottom
  useEffect(() => {
    if (isVisible) {
      // Put the element in sight first
      gsap.to(containerRef.current, {
        display: 'flex',
        opacity: 1,
        duration: 0.1,
      });

      // Bouncy spring slide up
      gsap.fromTo(
        containerRef.current,
        { y: '100%' },
        {
          y: '0%',
          duration: 1.1,
          ease: 'back.out(1.15)',
        }
      );

      // Staggered baby bounce for the polaroids inside the grid
      if (gridRef.current) {
        const polaroids = gridRef.current.children;
        gsap.fromTo(
          polaroids,
          { scale: 0.8, opacity: 0, y: 40 },
          {
            scale: 1,
            opacity: 1,
            y: 0,
            stagger: 0.04,
            duration: 0.85,
            ease: 'elastic.out(1.2, 0.75)',
            delay: 0.2,
          }
        );
      }
    } else {
      // Slide back down
      gsap.to(containerRef.current, {
        y: '100%',
        duration: 0.8,
        ease: 'power3.inOut',
        onComplete: () => {
          gsap.to(containerRef.current, { display: 'none', opacity: 0 });
        },
      });
    }
  }, [isVisible]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-x-0 bottom-0 z-40 w-full h-[88vh] bg-[#FFFDF9] border-t-4 border-[#1A1A2E] shadow-[0_-10px_35px_rgba(26,26,46,0.15)] flex flex-col rounded-t-[40px] overflow-hidden"
      style={{ display: 'none', opacity: 0 }}
      id="retro-scrapbook-collage"
    >
      {/* Hand-drawn paper texture overlay */}
      <div className="absolute inset-0 paper-grain-overlay pointer-events-none" />

      {/* Header Panel with cute tape and drawings */}
      <div className="relative flex flex-col items-center pt-8 pb-4 px-6 border-b-2 border-dashed border-[#1A1A2E]/15 shrink-0">
        
        {/* Colorful double tape decoration */}
        <div className="absolute -top-3 left-12 w-20 h-6 bg-[#F7C5C5]/80 rotate-[-4deg] border-x border-[#1A1A2E]/10" />
        <div className="absolute -top-3 right-12 w-16 h-6 bg-[#D4C5E2]/80 rotate-[3deg] border-x border-[#1A1A2E]/10" />

        <div className="flex items-center gap-1.5 bg-[#FFF2DF] border border-[#1A1A2E] px-3.5 py-1 rounded-full text-[11px] font-mono font-bold text-[#E8A0A0] uppercase tracking-widest shadow-[2px_2px_0px_#1A1A2E] mb-3">
          <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
          <span>BRI & GIO MEMORY ARCHIVE</span>
          <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400 animate-pulse" />
        </div>

        <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-black text-[#1A1A2E] tracking-tight text-center relative pr-8 sm:pr-0">
          Our Hand-Drawn Memory Collage 🎨
          <span className="absolute -right-2 sm:-right-6 top-0 text-lg sm:text-xl font-writing leading-none rotate-12 text-[#E8A0A0]">4mos</span>
        </h3>
        
        <p className="text-[11px] md:text-sm font-sans text-[#1A1A2E]/70 max-w-xl text-center mt-2 leading-relaxed px-2">
          The scrapbook of our hearts. Relive the sweet descriptions of our 14 beautiful chapters!
        </p>

        {/* Floating close action */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 bg-white border-2 border-[#1A1A2E] rounded-full p-1.5 sm:p-2 hover:bg-[#FFF2DF] active:scale-90 transition-all shadow-[2px_2px_0px_#1A1A2E] sm:shadow-[3px_3px_0px_#1A1A2E] text-[#1A1A2E] cursor-pointer"
          title="Go back to walk"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
        </button>
      </div>

      {/* Grid Scrolling viewport */}
      <div 
        className="flex-1 overflow-y-auto px-6 py-8 select-none"
        style={{ scrollbarWidth: 'thin' }}
      >
        <div 
          ref={gridRef}
          className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 gap-y-10 px-2 pb-16"
          id="collage-photo-grid"
        >
          {staticPhotos.map((photo) => {
            const isHovered = hoveredId === photo.id;
            return (
              <div
                key={photo.id}
                onMouseEnter={() => setHoveredId(photo.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setSelectedPhoto(photo)}
                className="group relative bg-white border-2 border-[#1A1A2E] p-3 pb-6 rounded-md shadow-[4px_4px_0px_#1A1A2E] hover:shadow-[8px_8px_0px_#1A1A2E] cursor-zoom-in transition-all duration-300 flex flex-col items-center justify-between overflow-visible"
                style={{ 
                  transform: isHovered 
                    ? `scale(1.08) rotate(${photo.rotation / 2}deg) translateY(-8px)` 
                    : `rotate(${photo.rotation}deg)`,
                  zIndex: isHovered ? 20 : 10
                }}
              >
                {/* Hand Drawn Scotch Washi Tape */}
                <div 
                  className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-16 h-4.5 opacity-85 border-x border-[#1A1A2E]/10 rotate-[-2deg] flex items-center justify-center"
                  style={{ backgroundColor: photo.tapeColor }}
                >
                  <span className="text-[7px] text-black/30 font-mono tracking-widest scale-75 select-none">LOVE</span>
                </div>

                {/* Hand-drawn wobbly inner framing border inside photo box */}
                <div className="w-full aspect-square bg-[#D4C5E2]/15 border border-[#1A1A2E]/15 overflow-hidden rounded-[8px] relative flex items-center justify-center">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {isHovered && (
                    <div className="absolute inset-0 bg-black/10 flex items-center justify-center gap-1.5 transition-opacity">
                      <div className="bg-white/95 border border-[#1A1A2E] p-1.5 rounded-full shadow-xs">
                        <ZoomIn className="w-4 h-4 text-[#1A1A2E]" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Caption / Metadata under Polaroid frame */}
                <div className="mt-3 text-center w-full px-1">
                  <span className="text-[8px] uppercase tracking-wider text-[#E8A0A0] font-sans font-black block">
                    Chapter #{photo.id.split('_')[1]}
                  </span>
                  <div className="text-[12px] font-writing font-bold text-[#1A1A2E] leading-tight truncate mt-0.5">
                    {photo.caption}
                  </div>
                </div>

                {/* Scribbled hearts pop up on hover */}
                {isHovered && (
                  <div className="absolute -top-1 -right-2 text-xl animate-bounce pointer-events-none select-none text-red-400">
                    💖
                  </div>
                )}
                {isHovered && (
                  <div className="absolute -bottom-1 -left-2 text-md animate-pulse pointer-events-none select-none text-[#E8A0A0]">
                    ✨
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox / Zoom Dialog */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 cursor-zoom-out select-none"
          onClick={() => setSelectedPhoto(null)}
        >
          {/* Polaroid display card */}
          <div
            className="p-5 pb-12 bg-[#FFFDF5] border-3 border-[#1A1A2E] shadow-[12px_12px_0px_#1a1a2e] rounded-3xl max-w-[350px] w-full relative cursor-default animate-in zoom-in-95 duration-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
            style={{ transform: 'rotate(2deg)' }}
          >
            {/* Scrapbook Tape label */}
            <div 
              className="absolute -top-4 left-1/2 -translate-x-1/2 w-28 h-6 opacity-90 border-x border-[#1A1A2E]/20 rotate-[-1.5deg] text-center flex items-center justify-center text-[10px] font-mono tracking-widest text-[#1A1A2E]/40"
              style={{ backgroundColor: selectedPhoto.tapeColor }}
            >
              MEMORIES
            </div>

            {/* Inner close button inside card */}
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-3.5 right-3.5 bg-white border border-[#1A1A2E] rounded-full p-1.5 shadow-[2px_2px_0px_#1A1A2E] hover:translate-x-0.5 hover:translate-y-0.5 text-[#1A1A2E] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Photo Box container */}
            <div className="w-full aspect-square bg-[#D4C5E2]/10 border-2 border-[#1A1A2E] overflow-hidden rounded-2xl relative flex items-center justify-center mt-3">
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Description Info pane */}
            <div className="mt-5 text-left flex-1 px-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono tracking-widest text-[#E8A0A0] uppercase font-heavy">
                  Chapter #{selectedPhoto.id.split('_')[1]}
                </span>
                <Camera className="w-3 h-3 text-[#E8A0A0]" />
              </div>
              <h5 className="text-xl font-serif font-black text-[#1A1A2E] leading-tight mt-1">
                {selectedPhoto.title}
              </h5>
              
              {/* Notebook Handdrawn Dividers */}
              <div className="border-t border-dashed border-[#1A1A2E]/15 my-3" />
              
              <p className="text-xs text-[#1A1A2E]/80 font-sans leading-relaxed">
                {selectedPhoto.description}
              </p>
              
              <div className="mt-5 font-writing text-lg text-[#E8A0A0] text-center border-t-2 border-dashed border-[#1A1A2E]/10 pt-3 flex items-center justify-center gap-1.5">
                <Heart className="w-4 h-4 fill-[#F7C5C5] stroke-[#E8A0A0]" />
                <span>{selectedPhoto.caption}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
