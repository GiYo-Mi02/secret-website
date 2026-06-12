'use client';

import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Heart, Sparkles, X, MailOpen } from 'lucide-react';
import { staticPhotos, MemoryPhoto } from '../lib/memories';

interface LoveLetterProps {
  recipient: string;
  sender: string;
  body: string;
  isOpen: boolean;
  onClose: () => void;
}

interface FlowerLeaf {
  id: number;
  x: number;
  y: number;
  scale: number;
  rotate: number;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  alpha: number;
  char: string;
}

export default function LoveLetter({
  recipient,
  sender,
  body,
  isOpen,
  onClose,
}: LoveLetterProps) {
  const [confettiActive, setConfettiActive] = useState(false);
  const [flowerLeaves, setFlowerLeaves] = useState<FlowerLeaf[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);
  
  const [burstParticles, setBurstParticles] = useState<BurstParticle[]>([]);
  const [noteText, setNoteText] = useState('');
  const [savedNote, setSavedNote] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);

  // Load the note from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = localStorage.getItem('briLoveNote');
    if (saved) {
      setSavedNote(saved);
      setNoteText(saved);
    }
  }, [isOpen]);

  const handleSaveNote = (val: string) => {
    setNoteText(val);
    localStorage.setItem('briLoveNote', val);
  };

  useEffect(() => {
    if (isOpen) {
      setConfettiActive(true);
      // Anim in background shade
      gsap.to(containerRef.current, {
        opacity: 1,
        duration: 0.3,
        pointerEvents: 'auto',
      });
      // Pop open letter origami structure
      gsap.fromTo(
        letterRef.current,
        { scale: 0.8, y: 120, rotate: -3 },
        { scale: 1, y: 0, rotate: 0, duration: 0.65, ease: 'back.out(1.5)' }
      );

      // Trigger 1.5s heart/sparkle burst particles
      const particles: BurstParticle[] = Array.from({ length: 35 }).map((_, idx) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 6;
        const chars = ['❤️', '💖', '✨', '🌸', '💕'];
        return {
          id: idx,
          x: 50,
          y: 50,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2, // slightly upward bias
          scale: 0.6 + Math.random() * 0.8,
          alpha: 1,
          char: chars[Math.floor(Math.random() * chars.length)],
        };
      });
      setBurstParticles(particles);

      let animFrame: number;
      const startTime = Date.now();

      const updateBurst = () => {
        const elapsed = Date.now() - startTime;
        if (elapsed > 1500) {
          setBurstParticles([]);
          return;
        }

        const progress = elapsed / 1500;
        const currentAlpha = 1 - progress;

        setBurstParticles((prev) =>
          prev.map((p) => ({
            ...p,
            x: p.x + p.vx * 0.15,
            y: p.y + p.vy * 0.15 + 0.12, // subtle gravity
            alpha: currentAlpha,
          }))
        );

        animFrame = requestAnimationFrame(updateBurst);
      };

      animFrame = requestAnimationFrame(updateBurst);

      return () => {
        cancelAnimationFrame(animFrame);
      };
    } else {
      gsap.to(containerRef.current, {
        opacity: 0,
        pointerEvents: 'none',
        duration: 0.35,
      });
      setConfettiActive(false);
      setBurstParticles([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (confettiActive) {
      // Build 25 randomly positioned falling flower heart leaves
      const leaves = Array.from({ length: 25 }).map((_, idx) => ({
        id: idx,
        x: Math.random() * 95,
        y: -10 - Math.random() * 80,
        scale: 0.5 + Math.random() * 0.8,
        rotate: Math.random() * 360,
      }));
      const timer = setTimeout(() => {
        setFlowerLeaves(leaves);
      }, 0);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setFlowerLeaves([]);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [confettiActive]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 opacity-0 pointer-events-none"
      id="origami-letter-modal-backdrop"
    >
      {/* Falling procedural pink petals */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {flowerLeaves.map((leaf) => (
          <div
            key={leaf.id}
            className="absolute animate-bounce text-pink-300 drop-shadow-xs"
            style={{
              left: `${leaf.x}%`,
              top: `${leaf.y}%`,
              transform: `scale(${leaf.scale}) rotate(${leaf.rotate}deg)`,
              animation: `bounce ${2.5 + Math.random() * 2}s infinite alternate ease-in-out`,
            }}
          >
            🌸
          </div>
        ))}
      </div>

      {/* Burst particles overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
        {burstParticles.map((p) => (
          <div
            key={`burst-${p.id}`}
            className="absolute text-xl select-none"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: `translate(-50%, -50%) scale(${p.scale})`,
              opacity: p.alpha,
            }}
          >
            {p.char}
          </div>
        ))}
      </div>

      {/* Love Letter Frame */}
      <div
        ref={letterRef}
        className="relative z-10 w-full max-w-lg bg-[#FFFBEF] border-2 border-[#1A1A2E] rounded-[30px_15px_30px_8px] sm:rounded-[40px_20px_40px_10px] shadow-[6px_6px_0px_#D4C5E2] sm:shadow-[8px_8px_0px_#D4C5E2] p-4 sm:p-8 md:p-10 max-h-[85vh] overflow-y-auto"
        style={{ scrollbarWidth: 'none' }}
      >
        {/* Ribbon decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#F7C5C5] text-[#1A1A2E] text-[10px] uppercase tracking-widest font-bold px-6 py-1 border-2 border-[#1A1A2E] rounded-md rotate-[-1deg]">
          {"Unfolded Love Letter 💌"}
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white border border-[#1A1A2E] rounded-full p-1.5 shadow-[2px_2px_0px_#1A1A2E] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-[#1A1A2E] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Recipient Letter Envelope Label */}
        <div className="border-b-2 border-dashed border-[#1A1A2E]/20 pb-4 mb-6 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#E8A0A0] font-sans font-extrabold block">
              TO MY FOREVER
            </span>
            <h3 className="text-2xl font-serif font-bold text-[#1A1A2E]">
              {recipient}
            </h3>
          </div>
          <MailOpen className="w-10 h-10 text-[#E8A0A0] stroke-[1.5]" />
        </div>

        {/* Core Letter Text */}
        <div className="font-writing text-lg text-[#1A1A2E] leading-loose whitespace-pre-wrap mb-4" id="loveletter-body-story text-zinc-800">
          {body}
        </div>

        {/* Separator Dash Line */}
        <div className="border-t-2 border-dashed border-[#1A1A2E]/10 my-8" />

        {/* Beautiful Retro Memory Album collage */}
        <div className="mb-8" id="scrappy-memory-collage-container">
          <div className="text-center mb-6">
            <span className="text-[10px] uppercase tracking-widest text-[#E8A0A0] font-sans font-extrabold flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gio & Bri Memory Scrapbook</span>
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <h4 className="text-2xl font-serif font-weight-extrabold text-[#1A1A2E] mt-1">
              Our 14 Beautiful Chapters
            </h4>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-5 p-3.5 bg-[#FFFDF5] border border-[#1A1A2E]/10 rounded-2xl shadow-inner max-h-[480px] overflow-y-auto">
            {staticPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className="group relative p-2 pb-5 bg-white border border-[#1A1A2E] shadow-[2px_2px_0px_#1A1A2E] hover:shadow-[5px_5px_0px_#1A1A2E] hover:scale-105 active:scale-95 transition-all duration-200 cursor-zoom-in text-center flex flex-col justify-between overflow-visible"
                style={{ transform: `rotate(${photo.rotation}deg)` }}
              >
                {/* Washi tape mockup */}
                <div 
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-8 h-2.5 opacity-75 border-x border-[#1A1A2E]/10 rounded-xs"
                  style={{ backgroundColor: photo.tapeColor }}
                />
                
                <div className="w-full aspect-square bg-[#D4C5E2]/15 border border-[#1A1A2E]/10 overflow-hidden rounded-xs">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-300"
                  />
                </div>

                <span className="mt-1.5 text-[9px] font-writing text-[#E8A0A0] block truncate">
                  {photo.caption}
                </span>
              </div>
            ))}
          </div>

          <span className="text-[10px] font-mono text-zinc-400 text-center block mt-3">
            * Tap any memory photo above to zoom details *
          </span>
        </div>

        {/* Leave a note card for Bri */}
        <div className="bg-[#FFFDF5] border-2 border-[#1A1A2E] rounded-2xl p-4 shadow-[4px_4px_0px_#D4C5E2] my-8 rotate-[-0.5deg]">
          <span className="text-[10px] uppercase tracking-widest text-[#E8A0A0] font-sans font-extrabold block mb-1">
            📝 LEAVE A NOTE FOR NEXT TIME
          </span>
          <p className="text-[11px] text-[#1A1A2E]/70 font-sans mb-3 leading-relaxed">
            Bri, leave a little wish or note here for our future self to read on your next visit.
          </p>
          {savedNote && (
            <div className="bg-[#FFF8F0] border border-dashed border-[#E8A0A0] p-2.5 rounded-lg text-xs font-writing text-[#1A1A2E]/80 mb-3 whitespace-pre-wrap leading-relaxed">
              <span className="font-bold text-[#E8A0A0] block text-[8px] font-sans tracking-wide mb-1">LAST TIME YOU WROTE:</span>
              "{savedNote}"
            </div>
          )}
          <textarea
            value={noteText}
            onChange={(e) => handleSaveNote(e.target.value)}
            placeholder="Write a warm note or wish here..."
            className="w-full min-h-[72px] bg-white border border-[#1A1A2E]/30 rounded-lg p-2.5 text-xs text-[#1A1A2E] focus:outline-none focus:border-[#E8A0A0] resize-none font-writing leading-relaxed"
          />
        </div>

        {/* Separator Dash Line before Signature */}
        <div className="border-t-2 border-dashed border-[#1A1A2E]/10 my-8" />

        {/* Sender Signoff */}
        <div className="border-t-2 border-dashed border-[#1A1A2E]/20 pt-5 flex items-center justify-between">
          <div className="text-left flex items-center gap-3">
            <img 
              src="/first-meet.jpg" 
              alt="Gio" 
              className="w-10 h-10 rounded-full border-2 border-[#1A1A2E] object-cover shadow-[2px_2px_0px_#1A1A2E] rotate-[-3deg]"
            />
            <div>
              <span className="text-xs uppercase tracking-widest text-[#E8A0A0] font-sans font-extrabold block">
                SIGNED WITH LOVE
              </span>
              <span className="text-2xl font-serif font-bold text-[#1A1A2E]">
                {sender.replace('🚶‍♂️', '').replace('🚶', '')}
              </span>
            </div>
          </div>

          <div className="flex gap-1.5 items-center bg-[#F7C5C5]/30 border border-[#1A1A2E] px-4 py-2 rounded-lg rotate-[3deg] shadow-[3px_3px_0px_#1A1A2E]">
            <Heart className="w-4 h-4 text-[#E8A0A0] fill-[#FFFBEF] animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase text-[#1A1A2E]">04.2026</span>
          </div>
        </div>
      </div>

      {/* Lightbox zoom dialog with animation */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 cursor-zoom-out select-none"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="p-4 pb-10 bg-white border-2 border-[#1A1A2E] shadow-[8px_8px_0px_#1A1A2E] rounded-2xl max-w-[320px] w-full relative cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-3.5 right-3.5 bg-white border border-[#1A1A2E] rounded-full p-1 shadow-[2px_2px_0px_#1A1A2E] hover:translate-x-0.5 hover:translate-y-0.5 text-[#1A1A2E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-full aspect-square bg-[#D4C5E2]/10 border border-[#1A1A2E]/10 overflow-hidden rounded-lg">
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-4">
              <span className="text-[10px] font-mono tracking-widest text-[#E8A0A0] uppercase font-bold">
                Chapter #{selectedPhoto.id.split('_')[1]}
              </span>
              <h5 className="text-lg font-serif font-bold text-[#1A1A2E] leading-tight mt-0.5">
                {selectedPhoto.title}
              </h5>
              <p className="text-xs text-[#1A1A2E]/70 font-sans mt-2 leading-relaxed">
                {selectedPhoto.description}
              </p>
              <div className="mt-4 font-writing text-md text-[#E8A0A0] text-center border-t border-dashed border-[#1A1A2E]/10 pt-3">
                {selectedPhoto.caption}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
