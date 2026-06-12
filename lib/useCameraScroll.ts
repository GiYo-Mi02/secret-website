'use client';

import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraScrollProps {
  totalRooms: number;
  roomDepth: number;
  scrollProgress: number;
  isUnlocked: boolean;
  focusTarget: { position: [number, number, number]; roomIndex: number } | null;
}

export function useCameraScroll({
  totalRooms,
  roomDepth,
  scrollProgress,
  isUnlocked,
  focusTarget,
}: CameraScrollProps) {
  const { camera, size } = useThree();
  const currentScrollRef = useRef(0);
  const targetScrollRef = useRef(0);

  // Smooth camera position vectors for focus mode transitions
  const currentPosRef = useRef(new THREE.Vector3(0, 0, 6));
  const currentLookRef = useRef(new THREE.Vector3(0, 0, 1));
  const isFocusingRef = useRef(false);

  useEffect(() => {
    if (!isUnlocked) return;
    targetScrollRef.current = scrollProgress;
  }, [isUnlocked, scrollProgress]);

  // Track whether we're transitioning into or out of focus
  useEffect(() => {
    isFocusingRef.current = focusTarget !== null;
  }, [focusTarget]);

  // Smoothly lerp camera position along the Z axis (moving forward from 6 to inside the hallway negative depth)
  useFrame(() => {
    // Adjust camera FOV for portrait screen viewports
    const aspect = size.width / size.height;
    let targetFov = 65;
    if (aspect < 1) {
      // Scale from 65 (aspect = 1.0) up to 80 (aspect = 0.5 or below)
      const t = Math.max(0, Math.min(1, (1 - aspect) / 0.5));
      targetFov = 65 + t * 15;
    }
    if ('fov' in camera && camera.fov !== targetFov) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }

    if (!isUnlocked) {
      // Gentle floating animation on intro screen
      const time = Date.now() * 0.001;
      camera.position.x = Math.sin(time) * 0.15;
      camera.position.y = Math.cos(time * 0.8) * 0.15;
      camera.position.z = 6;
      camera.lookAt(0, 0, -2);
      return;
    }

    // Smooth scroll interpolation
    currentScrollRef.current += (targetScrollRef.current - currentScrollRef.current) * 0.08;

    // Total hallway physical depth is (totalRooms * roomDepth) units
    // The camera starts at Z = 5 and scrolls forward to negative Z as we go deeper
    const maxZ = 6;
    const finalZ = -((totalRooms - 1) * roomDepth) + 1.5; // End right in front of the last door/letter
    const hallwayZ = maxZ + (finalZ - maxZ) * currentScrollRef.current;

    // Gentle look ahead wobble
    const wobbleTime = Date.now() * 0.0012;

    if (focusTarget) {
      // ===== FOCUS MODE: orbit toward the clicked item =====
      const [tx, ty, tz] = focusTarget.position;
      
      // Camera viewpoint: offset slightly to the side and in front of the target
      // The wall items are on the right wall (x ≈ 2.45) so we position camera center-left
      const viewX = tx > 0 ? tx - 1.8 : tx + 1.8; // offset away from the wall
      const viewY = ty + 0.1;
      const viewZ = tz + 1.2; // slightly in front

      const targetPos = new THREE.Vector3(viewX, viewY, viewZ);
      const targetLook = new THREE.Vector3(tx, ty, tz);

      // Add very subtle sway to keep the scene alive
      const sway = Math.sin(wobbleTime * 0.8) * 0.02;
      targetPos.x += sway;
      targetPos.y += Math.cos(wobbleTime * 0.6) * 0.015;

      // Smoothly lerp camera position and look target
      const lerpSpeed = 0.06;
      currentPosRef.current.lerp(targetPos, lerpSpeed);
      currentLookRef.current.lerp(targetLook, lerpSpeed);

      camera.position.copy(currentPosRef.current);
      camera.lookAt(currentLookRef.current);
    } else {
      // ===== NORMAL HALLWAY MODE =====
      const normalX = Math.sin(wobbleTime) * 0.05;
      const normalY = Math.cos(wobbleTime * 0.7) * 0.05;
      const normalLook = new THREE.Vector3(0, 0, hallwayZ - 5);

      // If we were just focused, smoothly transition back
      if (isFocusingRef.current) {
        // Still transitioning back — keep lerping
        const targetPos = new THREE.Vector3(normalX, normalY, hallwayZ);
        const lerpSpeed = 0.06;
        currentPosRef.current.lerp(targetPos, lerpSpeed);
        currentLookRef.current.lerp(normalLook, lerpSpeed);

        camera.position.copy(currentPosRef.current);
        camera.lookAt(currentLookRef.current);

        // Check if we've arrived back (close enough)
        if (currentPosRef.current.distanceTo(targetPos) < 0.05) {
          isFocusingRef.current = false;
        }
      } else {
        // Normal non-focused camera behavior
        camera.position.z = hallwayZ;
        camera.position.x = normalX;
        camera.position.y = normalY;

        // Set focal point ahead of camera
        camera.lookAt(normalLook);

        // Keep the refs synced so focus transitions start from current pos
        currentPosRef.current.copy(camera.position);
        currentLookRef.current.copy(normalLook);
      }
    }
  });

  return null;
}
