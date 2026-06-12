'use client';

import { useMemo } from 'react';
import RoomSegment from './RoomSegment';
import { MemoryRoom } from '../lib/memories';
import { useSketchTexture } from '../lib/useSketchTexture';

interface HallwayProps {
  rooms: MemoryRoom[];
  roomDepth: number;
  onItemClicked: (data: {
    title: string;
    subtitle: string;
    caption: string;
    easterEgg: string;
    isSpecialPhotoBooth?: boolean;
  }) => void;
  onItemFocused: (worldPosition: [number, number, number], roomIndex: number) => void;
  onLetterOpen: () => void;
  onLetterFocused: (worldPosition: [number, number, number]) => void;
  isLetterInteracted: boolean;
}

export default function Hallway({
  rooms,
  roomDepth,
  onItemClicked,
  onItemFocused,
  onLetterOpen,
  onLetterFocused,
  isLetterInteracted,
}: HallwayProps) {
  const sketchManager = useSketchTexture();
  const wallsTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return sketchManager.createPaperTexture('#FFFBEF');
  }, [sketchManager]);
  return (
    <group>
      {/* Soft warm sketchbook glow lighting */}
      <ambientLight intensity={1.5} />
      <pointLight position={[0, 1.8, 4]} intensity={1.4} distance={15} />

      {/* Decorative Warm point lights along the hallway to simulate fairy lights */}
      {rooms.map((_, idx) => (
        <pointLight
          key={`light-${idx}`}
          position={[0, 1.4, -idx * roomDepth - roomDepth / 2]}
          intensity={0.5}
          distance={10}
          color="#FFF2DF"
        />
      ))}

      {/* Dynamic 3D Fog attached to scene so elements fade elegantly into the notebook parchment at a distance */}
      <fog attach="fog" args={['#FFF8F0', 3, 16]} />

      {/* Map and assemble room segments sequentially along the negative Z axis */}
      {rooms.map((room, idx) => (
        <RoomSegment
          key={room.room_id}
          roomIndex={idx}
          roomId={room.room_id}
          roomTitle={room.room_title}
          roomSubtitle={room.room_subtitle}
          memoryCaption={room.memory_caption}
          easterEggMessage={room.easter_egg_message}
          guideSpeech={room.guide_speech}
          roomDepth={roomDepth}
          onItemClicked={onItemClicked}
          onItemFocused={onItemFocused}
          onLetterOpen={onLetterOpen}
          onLetterFocused={onLetterFocused}
          isLetterInteracted={isLetterInteracted}
          wallsTexture={wallsTexture}
        />
      ))}
    </group>
  );
}
