'use client';

import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { X, Camera, Heart, Sparkles } from 'lucide-react';
import { staticPhotos, MemoryPhoto } from '../lib/memories';

interface MemoryOverlayProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  caption: string;
  easterEgg: string;
  isSpecialPhotoBooth?: boolean;
  onClose: () => void;
  onPhotoboothTriggered?: () => void;
}

export default function MemoryOverlay({
  isOpen,
  title,
  subtitle,
  caption,
  easterEgg,
  isSpecialPhotoBooth = false,
  onClose,
  onPhotoboothTriggered,
}: MemoryOverlayProps) {
  const [showSecret, setShowSecret] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashOn, setFlashOn] = useState(false);
  const [photoRevealed, setPhotoRevealed] = useState(false);
  const [burstCoins, setBurstCoins] = useState<{ id: number; x: number; y: number; scale: number; emoji: string }[]>([]);

  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const polaroidRef = useRef<HTMLDivElement>(null);

  // Find a matching photo for this room title or fallback
  const matchedPhoto = staticPhotos.find(p => 
    title.toLowerCase().includes(p.title.toLowerCase().split(' ')[0]) ||
    (title.includes("Eat") && p.id === "photo_1") || // Room 1
    (title.includes("Chat") && p.id === "photo_10") ||     // Room 2
    (title.includes("Heart") && p.id === "photo_12") ||    // Room 3
    (title.includes("Home") && p.id === "photo_14")        // Room 4
  ) || staticPhotos[0];

  const triggerBurst = () => {
    const emojis = ['💖', '✨', '🌸', '❤️', '💝', '🎉'];
    const particles = Array.from({ length: 14 }).map((_, i) => ({
      id: Date.now() + i + Math.random(),
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 200 - 40,
      scale: 0.6 + Math.random() * 0.8,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
    }));
    setBurstCoins(particles);
    setTimeout(() => {
      setBurstCoins([]);
    }, 1500);
  };

  useEffect(() => {
    if (isOpen) {
      // Backdrop fade in
      gsap.to(backdropRef.current, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
      });
      // Slide up and mild tilt panel
      gsap.fromTo(
        panelRef.current,
        { y: 100, opacity: 0, rotate: -2 },
        { y: 0, opacity: 1, rotate: 0, duration: 0.5, ease: 'back.out(1.4)' }
      );

      // Drop and swing animation for the Polaroid Card!
      gsap.fromTo(
        polaroidRef.current,
        { 
          y: -180, 
          scale: 0.2, 
          rotate: -20, 
          opacity: 0,
        },
        { 
          y: 0, 
          scale: 1, 
          rotate: matchedPhoto.rotation || 3, 
          opacity: 1, 
          duration: 0.8, 
          ease: 'back.out(1.5)',
          onComplete: () => {
            // Explode sparkles!
            triggerBurst();
            // Dampening elastic swing back and forth!
            gsap.to(polaroidRef.current, {
              rotate: -matchedPhoto.rotation * 0.7,
              duration: 1.5,
              ease: 'elastic.out(2, 0.45)',
            });
          }
        }
      );
    }
  }, [isOpen, matchedPhoto]);

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        setShowSecret(false);
        setCountdown(null);
        setFlashOn(false);
        setPhotoRevealed(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleClose = () => {
    gsap.to(backdropRef.current, {
      opacity: 0,
      duration: 0.3,
      onComplete: onClose,
    });
  };

  const triggerPhotobooth = () => {
    // Initiate camera countdown
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          // Trigger mock shutter flash
          setFlashOn(true);
          setTimeout(() => setFlashOn(false), 200);
          setPhotoRevealed(true);
          if (onPhotoboothTriggered) onPhotoboothTriggered();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 opacity-0"
      id="memory-modal-backdrop"
    >
      {/* Absolute flash overlay to mimic camera shutter */}
      {flashOn && <div className="absolute inset-0 bg-white z-50 animate-ping duration-150" />}

      {/* Main Slide-Up Sketchbook panel */}
      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-lg bg-[#FFFBEF] border-2 border-[#1A1A2E] rounded-[40px_20px_40px_10px] shadow-[8px_8px_0px_#D4C5E2] p-8 max-h-[85vh] overflow-y-auto"
        style={{ scrollbarWidth: 'none' }}
      >
        {/* Ribbon decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#F7C5C5] text-[#1A1A2E] text-[10px] uppercase tracking-widest font-bold px-6 py-1 border-2 border-[#1A1A2E] rounded-md rotate-[1.5deg]" id="modal-top-ribbon">
          {"Memorabilias • Joy"}
        </div>

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 bg-white border border-[#1A1A2E] rounded-full p-1.5 shadow-[2px_2px_0px_#1A1A2E] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-[#1A1A2E] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Subtitle / Index */}
        <span className="text-xs uppercase tracking-widest text-[#E8A0A0] font-bold mb-1 block">
          {subtitle}
        </span>

        {/* Main Title */}
        <h2 className="text-2xl font-serif font-bold text-[#1A1A2E] mb-4 text-center">
          {title}
        </h2>

        {/* Dynamic Sparkles and Swinging Polaroid Card */}
        <style>{`
          @keyframes burst-fade {
            0% { opacity: 1; transform: translate(0, 0) scale(1); }
            100% { opacity: 0; transform: translate(var(--mx, 0px), var(--my, 0px)) scale(0.3); }
          }
          .animate-burst-fade {
            animation: burst-fade 1.2s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
          }
        `}</style>

        <div className="relative flex justify-center items-center my-6 h-64 overflow-visible">
          {/* Burst Particle Canvas / Emojis */}
          <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
            {burstCoins.map((coin) => (
              <span
                key={coin.id}
                className="absolute text-2xl animate-burst-fade pointer-events-none select-none"
                style={{
                  '--mx': `${coin.x}px`,
                  '--my': `${coin.y}px`,
                } as React.CSSProperties}
              >
                {coin.emoji}
              </span>
            ))}
          </div>

          <div
            ref={polaroidRef}
            className="relative p-3 pb-7 bg-white border-2 border-[#1A1A2E] shadow-[5px_5px_0px_#1A1A2E] rounded-md max-w-[190px] select-none text-center"
            style={{ transformOrigin: 'top center' }}
          >
            {/* Colorful transparent washi tape at the top of Polaroid */}
            <div 
              className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-14 h-4.5 opacity-80 border border-[#1A1A2E]/20 rotate-[-4deg] z-10"
              style={{ backgroundColor: matchedPhoto.tapeColor }}
            />

            {/* Photo Box container */}
            <div className="w-40 h-40 bg-[#D4C5E2]/20 border border-[#1A1A2E]/10 relative flex items-center justify-center overflow-hidden rounded-xs">
              <img
                src={matchedPhoto.src}
                alt={matchedPhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Handwritten style caption under the photo */}
            <div className="mt-2 text-[13px] font-writing text-[#E8A0A0] leading-none whitespace-nowrap overflow-hidden text-ellipsis px-1.5">
              {matchedPhoto.caption}
            </div>
          </div>
        </div>

        {/* Description body */}
        <p className="text-sm font-sans text-[#1A1A2E]/80 leading-relaxed mb-6 text-center">
          {caption}
        </p>

        {/* Special interactive PhotoBooth or typical Easter Egg notes */}
        {isSpecialPhotoBooth ? (
          <div className="bg-[#FFF8F0] border-2 border-dashed border-[#1A1A2E]/40 rounded-xl p-5 mb-6 text-center">
            {countdown !== null ? (
              <div className="h-40 flex flex-col items-center justify-center">
                <span className="text-6xl font-serif text-[#E8A0A0] font-extrabold animate-ping">
                  {countdown}
                </span>
                <span className="text-xs font-mono text-[#1A1A2E]/50 mt-4 uppercase">SMILE BRI! 📸</span>
              </div>
            ) : photoRevealed ? (
              <div className="flex flex-col items-center">
                <div className="p-3 pb-8 bg-white border-2 border-[#1A1A2E] shadow-md rotate-[2deg] max-w-[200px]">
                  <div className="w-36 h-36 bg-[#D4C5E2]/40 border border-[#1A1A2E]/20 relative flex items-center justify-center overflow-hidden">
                    {/* SVG Line Drawn Avatar mockup of Gio & Bri */}
                    <div className="absolute inset-0 flex items-center justify-center text-5xl">💑</div>
                    <div className="absolute bottom-1 left-2 w-10 h-10 rounded-full border-2 border-[#1A1A2E]/40" />
                    <div className="absolute bottom-1 right-2 w-10 h-10 rounded-full border-2 border-[#E8A0A0]/40" />
                    {/* Procedural sketch drawing of Gio & Bri posing happily */}
                    <span className="font-writing text-lg font-bold text-[#E8A0A0] text-center px-4 leading-relaxed">
                      💍 Gio & Bri 💍<br/>
                      <span className="text-[#1A1A2E]/50 text-xs">{"\"four months in, forever to go\""}</span>
                    </span>
                  </div>
                  <div className="mt-3 font-writing text-xl text-[#E8A0A0]">First date memory 🎞</div>
                </div>
                <button
                  onClick={triggerPhotobooth}
                  className="mt-4 text-xs font-mono text-[#1A1A2E]/40 hover:text-[#E8A0A0] transition-colors underline"
                >
                  Retake Photo 📸
                </button>
              </div>
            ) : (
              <div className="h-40 flex flex-col items-center justify-center gap-4">
                <span className="text-lg font-writing text-gray-500 leading-tight">
                  {"The Photobooth is waiting. Tap below to capture their first romantic snapshots!"}
                </span>
                <button
                  onClick={triggerPhotobooth}
                  className="px-5 py-2.5 bg-[#FFFBEF] text-[#1A1A2E] border-2 border-[#1A1A2E] rounded-full shadow-[3px_3px_0px_#1A1A2E] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_#1A1A2E] text-xs font-bold font-sans flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Camera className="w-4 h-4 text-[#E8A0A0]" />
                  <span>SNAP MEMORY</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mb-6">
            <button
              onClick={() => setShowSecret(!showSecret)}
              className="text-xs font-mono font-bold tracking-wider uppercase text-[#E8A0A0] flex items-center gap-1.5 focus:outline-hidden"
            >
              <Heart className={`w-3.5 h-3.5 fill-[#FFFBEF] transition-all ${showSecret ? 'scale-125 text-[#E8A0A0]' : 'text-[#E8A0A0]/40'}`} />
              <span>{showSecret ? 'HIDE GIO\'S SECRET NOTE' : 'SHOW GIO\'S SECRET NOTE 👀'}</span>
            </button>

            {showSecret && (
              <div className="mt-3 p-4 bg-[#FFF8E6] border border-[#EAC5A8] rounded-xl font-writing text-md italic text-[#1A1A2E] leading-relaxed shadow-xs relative overflow-hidden rotate-[0.5deg]">
                <div className="absolute top-0 right-0 p-1 opacity-10 text-xl font-sans text-[#E8A0A0]">💖</div>
                <div className="relative z-10">
                  {easterEgg}
                </div>
                <div className="text-[10px] text-[#1A1A2E]/40 font-mono mt-2 tracking-wider">
                  {"🌸 GIO'S HEART NOTES"}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer info in elegant mono font */}
        <div className="border-t border-[#1A1A2E]/10 pt-4 flex items-center justify-between text-[11px] font-mono text-[#1A1A2E]/40">
          <span>COSMIC SKETCHBOOK v1.0</span>
          <span>Gio ❤ Bri (2026)</span>
        </div>
      </div>
    </div>
  );
}
