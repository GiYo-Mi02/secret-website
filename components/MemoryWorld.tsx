'use client';

import { useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import Hallway from './Hallway';
import GuideCharacter from './GuideCharacter';
import { useCameraScroll } from '../lib/useCameraScroll';
import MemoryOverlay from './MemoryOverlay';
import LoveLetter from './LoveLetter';
import MemoryCollage from './MemoryCollage';
import { MemoryRoom, LoveLetterData } from '../lib/memories';
import gsap from 'gsap';
import { Navigation2, Heart, Sparkles, Move, Camera, Volume2, VolumeX, ArrowLeft, Eye } from 'lucide-react';

interface MemoryWorldProps {
  rooms: MemoryRoom[];
  letter: LoveLetterData;
  anniversaryLabel: string;
  isUnlocked: boolean;
  scrollProgress: number;
  onProgressChange?: (progress: number) => void;
}

// Inner CameraRig controller to utilize R3F useThree hook correctly inside the Canvas context
function CameraRig({
  totalRooms,
  roomDepth,
  scrollProgress,
  isUnlocked,
  focusTarget,
}: {
  totalRooms: number;
  roomDepth: number;
  scrollProgress: number;
  isUnlocked: boolean;
  focusTarget: { position: [number, number, number]; roomIndex: number } | null;
}) {
  useCameraScroll({
    totalRooms,
    roomDepth,
    scrollProgress,
    isUnlocked,
    focusTarget,
  });
  return null;
}

export default function MemoryWorld({
  rooms,
  letter,
  anniversaryLabel,
  isUnlocked,
  scrollProgress,
  onProgressChange,
}: MemoryWorldProps) {
  const roomDepth = 12; // units of depth per room
  const [currentRoomIndex, setCurrentRoomIndex] = useState(0);

  // Overlay state
  const [activeOverlayData, setActiveOverlayData] = useState<{
    isOpen: boolean;
    title: string;
    subtitle: string;
    caption: string;
    easterEgg: string;
    isSpecialPhotoBooth?: boolean;
  } | null>(null);

  // Letter Open state
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [isLetterInteracted, setIsLetterInteracted] = useState(false);
  const [isCollageOpen, setIsCollageOpen] = useState(false);

  // Camera Focus (look-around) state
  const [cameraFocusTarget, setCameraFocusTarget] = useState<{
    position: [number, number, number];
    roomIndex: number;
  } | null>(null);
  // Store data about the focused item so we can open overlay after "back"
  const [focusedItemData, setFocusedItemData] = useState<{
    title: string;
    subtitle: string;
    caption: string;
    easterEgg: string;
    isSpecialPhotoBooth?: boolean;
  } | null>(null);
  const [focusType, setFocusType] = useState<'item' | 'letter' | null>(null);
  const backBtnRef = useRef<HTMLButtonElement>(null);
  const viewBtnRef = useRef<HTMLButtonElement>(null);

  // Idle Paper Plane state
  const [showPaperPlane, setShowPaperPlane] = useState(false);
  const paperPlaneRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate current room based on progress
  useEffect(() => {
    const index = Math.min(
      rooms.length - 1,
      Math.floor(scrollProgress * rooms.length)
    );
    setCurrentRoomIndex(index);
  }, [scrollProgress, rooms.length]);

  // Ambient Music & Sound Effects State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  // Initialize background lofi audio track on mount
  useEffect(() => {
    const savedMute = localStorage.getItem('ambientMuted');
    const startMuted = savedMute === null ? true : savedMute === 'true';
    setIsMuted(startMuted);

    const audio = new Audio("/music/One Direction - They Don't Know About Us (Audio) [unTus4ukPB0].mp3");
    audio.loop = true;
    audio.volume = 0.45; // Soft volume
    audio.muted = startMuted;
    audio.onerror = () => {
      // Gracefully swallow load failures so the browser doesn't emit
      // a raw Event to console.error (shows as "[object Event]" in Next.js overlay)
      console.log('Ambient audio failed to load — continuing without music.');
    };
    audioRef.current = audio;

    if (isUnlocked && !startMuted) {
      audio.play().catch((err) => console.log('Audio autoplay blocked until interaction:', err));
    }

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [isUnlocked]);

  // Audio Toggle
  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    localStorage.setItem('ambientMuted', String(newMuted));
    if (audioRef.current) {
      audioRef.current.muted = newMuted;
      if (!newMuted) {
        audioRef.current.play().catch((err) => console.log('Audio play failed:', err));
      }
    }
  };

  // Sound effects helper
  const playPageTurnSound = () => {
    if (localStorage.getItem('ambientMuted') === 'true') return;
    const sfx = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
    sfx.volume = 0.25;
    sfx.onerror = () => {
      console.log('Page-turn SFX failed to load — skipping sound effect.');
    };
    sfx.play().catch((err) => console.log('SFX play blocked:', err));
  };

  // Play page turn SFX on room index transitions
  const prevRoomIndexRef = useRef(0);
  useEffect(() => {
    if (isUnlocked && currentRoomIndex !== prevRoomIndexRef.current) {
      playPageTurnSound();
      prevRoomIndexRef.current = currentRoomIndex;
    }
  }, [currentRoomIndex, isUnlocked]);

  const triggerPaperPlane = () => {
    if (showPaperPlane) return;
    setShowPaperPlane(true);

    // GSAP Paper Plane wind draft flight animation across the screen
    setTimeout(() => {
      if (!paperPlaneRef.current) return;
      
      const tl = gsap.timeline({
        onComplete: () => {
          setShowPaperPlane(false);
        },
      });

      // Fly elegantly in wave path
      tl.fromTo(
        paperPlaneRef.current,
        { x: '-10vw', y: '30vh', rotate: 15, scale: 0.8, opacity: 0 },
        {
          x: '110vw',
          y: '45vh',
          rotate: -5,
          scale: 1.1,
          opacity: 1,
          duration: 4.5,
          ease: 'power1.inOut',
        }
      );
    }, 50);
  };

  // 10-second Idle Watcher
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (!isUnlocked || isLetterOpen || activeOverlayData?.isOpen || cameraFocusTarget) return;

    idleTimerRef.current = setTimeout(() => {
      triggerPaperPlane();
    }, 10000); // 10 seconds idle
  };

  useEffect(() => {
    // Set 10-second idle trigger initially
    if (isUnlocked && !isLetterOpen && !activeOverlayData?.isOpen && !cameraFocusTarget) {
      idleTimerRef.current = setTimeout(() => {
        triggerPaperPlane();
      }, 10000);
    }

    const events = ['mousemove', 'scroll', 'keydown', 'touchstart', 'touchmove', 'wheel'];
    events.forEach((event) => window.addEventListener(event, resetIdleTimer, { passive: true }));

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      events.forEach((event) => window.removeEventListener(event, resetIdleTimer));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUnlocked, isLetterOpen, activeOverlayData, showPaperPlane, cameraFocusTarget]);

  // Animate back/view buttons in when focus mode activates
  useEffect(() => {
    if (cameraFocusTarget) {
      // Delay slightly so DOM renders first
      setTimeout(() => {
        if (backBtnRef.current) {
          gsap.fromTo(backBtnRef.current,
            { y: 30, opacity: 0, scale: 0.8 },
            { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)', delay: 0.3 }
          );
        }
        if (viewBtnRef.current) {
          gsap.fromTo(viewBtnRef.current,
            { y: 30, opacity: 0, scale: 0.8 },
            { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)', delay: 0.45 }
          );
        }
      }, 50);
    }
  }, [cameraFocusTarget]);

  // Handle wall item focus — camera orbits toward the item
  const handleItemFocused = (worldPosition: [number, number, number], roomIndex: number) => {
    // Store the item data for the overlay (from rooms data)
    const room = rooms[roomIndex];
    if (room) {
      setFocusedItemData({
        title: room.room_title,
        subtitle: room.room_subtitle,
        caption: room.memory_caption,
        easterEgg: room.easter_egg_message,
        isSpecialPhotoBooth: roomIndex === 0,
      });
    }
    setFocusType('item');
    setCameraFocusTarget({ position: worldPosition, roomIndex });
    playPageTurnSound();
  };

  // Handle letter pedestal focus
  const handleLetterFocused = (worldPosition: [number, number, number]) => {
    setFocusType('letter');
    setCameraFocusTarget({ position: worldPosition, roomIndex: rooms.length - 1 });
    playPageTurnSound();
  };

  // Back button — return camera to hallway
  const handleFocusBack = () => {
    setCameraFocusTarget(null);
    setFocusedItemData(null);
    setFocusType(null);
  };

  // View Details button — open the overlay/letter for the focused item
  const handleFocusViewDetails = () => {
    if (focusType === 'letter') {
      // Open the love letter
      setIsLetterOpen(true);
      setIsLetterInteracted(true);
      playPageTurnSound();
    } else if (focusType === 'item' && focusedItemData) {
      // Open the memory overlay
      setActiveOverlayData({
        isOpen: true,
        ...focusedItemData,
      });
    }
    // Clear focus mode
    setCameraFocusTarget(null);
    setFocusedItemData(null);
    setFocusType(null);
  };

  // Legacy handler (kept for compatibility but no longer called from RoomSegment directly)
  const handleItemClicked = (data: {
    title: string;
    subtitle: string;
    caption: string;
    easterEgg: string;
    isSpecialPhotoBooth?: boolean;
  }) => {
    setActiveOverlayData({
      isOpen: true,
      title: data.title,
      subtitle: data.subtitle,
      caption: data.caption,
      easterEgg: data.easterEgg,
      isSpecialPhotoBooth: data.isSpecialPhotoBooth,
    });
  };

  const handleLetterOpenTriggered = () => {
    setIsLetterOpen(true);
    setIsLetterInteracted(true);
    playPageTurnSound();
  };

  const handleSpeechBubbleText = () => {
    if (rooms[currentRoomIndex]) {
      return rooms[currentRoomIndex].guide_speech;
    }
    return "Keep exploring in our sketchbook 🌸";
  };

  const isFocusMode = cameraFocusTarget !== null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#FFF8F0]" id="3d-memory-canvas-wrapper">
      {/* 3D WebGL Canvas Rendering */}
      <Canvas
        className="w-full h-full"
        camera={{ fov: 65, near: 0.1, far: 100, position: [0, 0, 10] }}
      >
        <color attach="background" args={['#FFF8F0']} />

        {/* 3D Hallway segments and geometry */}
        <Hallway
          rooms={rooms}
          roomDepth={roomDepth}
          onItemClicked={handleItemClicked}
          onItemFocused={handleItemFocused}
          onLetterOpen={handleLetterOpenTriggered}
          onLetterFocused={handleLetterFocused}
          isLetterInteracted={isLetterInteracted}
        />

        {/* Guide character floating in front of camera */}
        <GuideCharacter
          currentRoomIndex={currentRoomIndex}
          guideSpeech={handleSpeechBubbleText()}
          roomDepth={roomDepth}
          isUnlocked={isUnlocked}
        />

        {/* Camera Rig taking care of wheel and scroll updates */}
        <CameraRig
          totalRooms={rooms.length}
          roomDepth={roomDepth}
          scrollProgress={scrollProgress}
          isUnlocked={isUnlocked}
          focusTarget={cameraFocusTarget}
        />
      </Canvas>

      {/* ========================================================
                    Heads-Up Sketchbook UI overlays
         ======================================================== */}

      {/* Floaty Background Paper Plane draft overlay */}
      {showPaperPlane && (
        <div
          ref={paperPlaneRef}
          className="absolute z-30 pointer-events-none drop-shadow-md text-[#FFF8F0]"
          style={{ width: '40px', height: '40px' }}
        >
          <div className="flex flex-col items-center">
            <Navigation2 className="w-8 h-8 text-[#E8A0A0] rotate-[80deg] fill-[#FFF5EA]" />
            <span className="text-[10px] font-writing text-[#E8A0A0] mt-1 whitespace-nowrap">drift with the wind...🍃</span>
          </div>
        </div>
      )}

      {/* ===== FOCUS MODE: Back + View Details buttons ===== */}
      {isFocusMode && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3" id="focus-mode-controls">
          {/* Back button */}
          <button
            ref={backBtnRef}
            onClick={handleFocusBack}
            className="bg-[#FFFBEF] border-2 border-[#1A1A2E] rounded-full py-2.5 px-5 sm:py-3 sm:px-6 shadow-[3px_3px_0px_#1A1A2E] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#1A1A2E] active:scale-95 transition-all cursor-pointer flex items-center gap-2 rotate-[-1deg] opacity-0"
            id="focus-back-btn"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-[#1A1A2E]" />
            <span className="text-xs sm:text-sm font-bold font-sans uppercase tracking-wider text-[#1A1A2E]">Back</span>
          </button>

          {/* View Details button */}
          <button
            ref={viewBtnRef}
            onClick={handleFocusViewDetails}
            className="bg-[#F7C5C5] border-2 border-[#1A1A2E] rounded-full py-2.5 px-5 sm:py-3 sm:px-6 shadow-[3px_3px_0px_#1A1A2E] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#1A1A2E] active:scale-95 transition-all cursor-pointer flex items-center gap-2 rotate-[1deg] opacity-0"
            id="focus-view-btn"
          >
            <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-[#1A1A2E]" />
            <span className="text-xs sm:text-sm font-bold font-sans uppercase tracking-wider text-[#1A1A2E]">
              {focusType === 'letter' ? 'Open Letter' : 'View Details'}
            </span>
          </button>
        </div>
      )}

      {/* Small floating music-note button — hidden during focus mode */}
      {isUnlocked && !isFocusMode && (
        <button
          onClick={toggleMute}
          className="absolute top-3 right-15 sm:top-4 sm:right-22 z-30 bg-[#FFFDF5] border-2 border-[#1A1A2E] rounded-full w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center shadow-[2px_2px_0px_#1A1A2E] sm:shadow-[3px_3px_0px_#1A1A2E] hover:bg-[#FFF2DF] active:scale-95 transition-all cursor-pointer text-[#1A1A2E]"
          title={isMuted ? "Play Music" : "Mute Music"}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 sm:w-6 sm:h-6 text-[#1A1A2E]" />
          ) : (
            <Volume2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#E8A0A0] animate-pulse" />
          )}
        </button>
      )}

      {/* Top ribbon detailing current active room milestone — hidden during focus mode */}
      {isUnlocked && !isFocusMode && (
        <div
          className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 bg-[#FFFBEF] border-2 border-[#1A1A2E] rounded-xl py-1.5 px-3 sm:py-2 sm:px-5 shadow-[2px_2px_0px_#1A1A2E] sm:shadow-[4px_4px_0px_#1A1A2E] flex flex-col pointer-events-none max-w-xs rotate-[-1deg]"
          id="current-room-badge"
        >
          <span className="text-[9px] sm:text-[11px] font-sans font-bold tracking-widest text-[#E8A0A0] uppercase">
            {rooms[currentRoomIndex]?.room_subtitle || 'Sketchbook Walk'}
          </span>
          <span className="text-sm sm:text-lg font-serif font-bold text-[#1A1A2E]">
            {rooms[currentRoomIndex]?.room_title || 'Memory Hallway'}
          </span>
        </div>
      )}

      {/* Fixed top right anniversary badge — hidden during focus mode */}
      {isUnlocked && !isFocusMode && (
        <div
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 bg-[#F7C5C5] border-2 border-[#1A1A2E] rounded-full w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center shadow-[2px_2px_0px_#1A1A2E] sm:shadow-[3px_3px_0px_#1A1A2E] rotate-[10deg] cursor-default pointer-events-none"
          id="right-anniversary-badge"
        >
          <div className="text-center font-writing text-[7px] sm:text-[10px] font-extrabold leading-tight text-[#1A1A2E]">
            Gio <br /> ❤ <br /> Bri
          </div>
        </div>
      )}

      {/* Floating Collage toggle badge when letter has been interacted with — hidden during focus mode */}
      {isUnlocked && isLetterInteracted && !isFocusMode && (
        <button
          onClick={() => setIsCollageOpen(true)}
          className="absolute top-15 right-3 sm:top-20 sm:right-4 z-30 bg-[#FFFDF5] border-2 border-[#1A1A2E] hover:bg-[#FFF2DF] active:scale-95 transition-all py-1 px-2.5 sm:py-1.5 sm:px-3.5 rounded-full text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-[#E8A0A0] shadow-[2px_2px_0px_#1A1A2E] sm:shadow-[3px_3px_0px_#1A1A2E] rotate-[-2deg] flex items-center gap-1 cursor-pointer"
          id="reopen-collage-hud-btn"
        >
          <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E8A0A0]" />
          <span>Scrapbook 🎨</span>
        </button>
      )}

      {/* Guide Speech bubble overlay at the bottom left — hidden during focus mode */}
      {isUnlocked && !isFocusMode && (
        <div className="absolute bottom-[148px] left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto z-20 max-w-none sm:max-w-md bg-white border-2 border-[#1A1A2E] p-3 sm:p-4 rounded-2xl rounded-bl-none shadow-[3px_3px_0px_#1A1A2E] sm:shadow-[4px_4px_0px_#1A1A2E] flex flex-col rotate-[-0.5deg]">
          <p className="font-writing text-sm sm:text-md leading-relaxed text-[#1A1A2E]">
            {"\""}{handleSpeechBubbleText()}{"\""}
          </p>
          <span className="text-[9px] uppercase tracking-wider text-[#E8A0A0] font-sans font-extrabold mt-1.5 flex items-center gap-2">
            <img 
              src="/first-meet.jpg" 
              alt="Gio" 
              className="w-5 h-5 rounded-full border border-[#1A1A2E] object-cover"
            />
            <span>Gio is guiding Bri...</span>
          </span>
        </div>
      )}

      {/* Speech bubble for the letter at the end of the hallway */}
      {isUnlocked && !isFocusMode && scrollProgress >= 0.95 && !isLetterOpen && !isCollageOpen && (
        <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-[#FFFDF5] border-2 border-[#1A1A2E] py-2.5 px-5 rounded-2xl shadow-[4px_4px_0px_#E8A0A0] text-center max-w-xs animate-bounce pointer-events-none rotate-[-1deg]">
          <p className="font-writing text-sm sm:text-base font-bold text-[#1A1A2E] leading-relaxed">
            {"Tap the letter on the pedestal to open it... 💌"}
          </p>
          {/* Small Speech bubble arrow pointing down */}
          <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-4 h-4 bg-[#FFFDF5] border-r-2 border-b-2 border-[#1A1A2E] rotate-45" />
        </div>
      )}

      {/* Progress manual slider at the bottom center — hidden during focus mode */}
      {isUnlocked && !isFocusMode && (
        <div
          className="absolute bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-20 w-auto sm:w-80 bg-white border-2 border-[#1A1A2E] rounded-2xl shadow-[3px_3px_0px_#1A1A2E] sm:shadow-[4px_4px_0px_#1A1A2E] py-2 px-4 sm:py-3.5 sm:px-5 flex flex-col rotate-[0.5deg]"
          id="progress-indicator-hud"
        >
          <div className="flex items-center justify-between text-[9px] sm:text-[11px] text-[#1A1A2E]/60 mb-1.5 sm:mb-2 font-mono">
            <span>START 🌸</span>
            <span className="font-writing text-xs sm:text-sm text-[#E8A0A0] font-bold">
              {anniversaryLabel}
            </span>
            <span>END 💌</span>
          </div>

          {/* Interactive clicking slider track */}
          <div 
            className="relative w-full h-2.5 bg-gray-100 rounded-full flex items-center cursor-pointer overflow-visible select-none mb-1.5 sm:mb-2"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const newProgress = Math.max(0, Math.min(1, clickX / rect.width));
              onProgressChange?.(newProgress);
            }}
          >
            {/* Visual track fill */}
            <div 
              className="absolute left-0 top-0 h-full bg-[#F7C5C5] rounded-full pointer-events-none"
              style={{ width: `${scrollProgress * 100}%` }}
            />

            {/* Clickable progress room dots */}
            {rooms.map((room, idx) => {
              const dotProgress = idx / (rooms.length - 1);
              const isActive = idx <= currentRoomIndex;
              return (
                <button
                  key={`dot-${idx}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onProgressChange?.(dotProgress);
                  }}
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border border-[#1A1A2E] transition-all cursor-pointer flex items-center justify-center z-10 ${
                    isActive 
                      ? 'bg-[#F7C5C5] scale-110 shadow-[1px_1px_0px_#1A1A2E]' 
                      : 'bg-white hover:scale-110'
                  }`}
                  style={{ left: `${dotProgress * 95 + 2.5}%` }}
                  title={`Jump to ${room.room_title}`}
                />
              );
            })}

            {/* Sliding heart progress knob */}
            <div
              className="absolute -translate-x-1/2 w-8 h-8 flex items-center justify-center cursor-pointer transition-all pointer-events-none z-20"
              style={{ left: `${scrollProgress * 95 + 2.5}%` }}
            >
              <Heart className="w-5 h-5 text-[#E8A0A0] fill-[#F7C5C5] animate-pulse" />
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-1 text-[9px] sm:text-[10px] text-[#1a1a2e]/50 font-mono tracking-wider">
            <Move className="w-3 h-3" />
            <span>SCROLL OR TAP DOTS TO WALK</span>
          </div>
        </div>
      )}

      {/* Focus mode hint label at the top */}
      {isFocusMode && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-[#FFFBEF] border-2 border-[#1A1A2E] rounded-xl py-1.5 px-4 shadow-[3px_3px_0px_#D4C5E2] pointer-events-none rotate-[-0.5deg]">
          <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-[#E8A0A0] uppercase flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            {focusType === 'letter' ? 'Looking at the Love Letter 💌' : 'Looking closer at this memory ✨'}
          </span>
        </div>
      )}

      {/* 2D Sliding Dialogue Overlay */}
      {activeOverlayData && (
        <MemoryOverlay
          isOpen={activeOverlayData.isOpen}
          title={activeOverlayData.title}
          subtitle={activeOverlayData.subtitle}
          caption={activeOverlayData.caption}
          easterEgg={activeOverlayData.easterEgg}
          isSpecialPhotoBooth={activeOverlayData.isSpecialPhotoBooth}
          onClose={() => setActiveOverlayData(null)}
        />
      )}

      {/* 2D Love letter unfolded Origami */}
      <LoveLetter
        recipient={letter.recipient}
        sender={letter.sender}
        body={letter.letter_body}
        isOpen={isLetterOpen}
        onClose={() => {
          setIsLetterOpen(false);
          // Wait briefly for origami letter close animation before sliding up the scrapbook collage
          setTimeout(() => {
            setIsCollageOpen(true);
          }, 450);
        }}
      />

      {/* 2D Grand Finale Scrapbook Memory Collage */}
      <MemoryCollage
        isVisible={isCollageOpen}
        onClose={() => setIsCollageOpen(false)}
      />
    </div>
  );
}
