'use client';

import React, { useEffect, useRef } from 'react';

const CELL_SIZE = 11;
const FIELD_SIGMA = 148;
const CULL_RADIUS = 355;
const MAX_WAKE_LAG = 180;
const CONTOUR_LEVELS = [0.095, 0.16, 0.23, 0.305, 0.385, 0.47, 0.56, 0.655, 0.75];

const MAX_DIM = 112;
const MAX_FIELD_LEN = MAX_DIM * MAX_DIM;
const MAX_EDGES = MAX_DIM * MAX_DIM * 2 + MAX_DIM * 2;
const MAX_SEGS = 6400;
const MAX_POLY = 6400;

/**
 * Interactive, mouse-following topographic contour field rendered on an HTML5
 * Canvas with Marching Squares isoline extraction and quadratic Bezier smoothing.
 *
 * - Zero permanent background lines: contours emerge smoothly only around the
 *   active pointer/trail envelope and dissolve completely when idle.
 * - Zero React re-renders during cursor movement; runs at 60 FPS via rAF and
 *   pauses automatically once faded out.
 * - Gracefully disabled on touch/coarse pointers and when `prefers-reduced-motion`
 *   is enabled.
 */
export default function SolarContourBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let isPointerCapable = pointerQuery.matches;
    let prefersReducedMotion = motionQuery.matches;
    let isDark = document.documentElement.classList.contains('dark');

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(vw * dpr));
      canvas.height = Math.max(1, Math.floor(vh * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    // Pointer & Inertia State (zero React state updates)
    let hasPointer = false;
    let targetX = vw * 0.5;
    let targetY = vh * 0.5;
    let leadX = targetX;
    let leadY = targetY;
    let trailX = targetX;
    let trailY = targetY;

    let intensity = 0;
    let lastMoveAt = 0;
    let lastFrameAt = 0;
    let phase = 0;
    let rafId: number | null = null;

    // Preallocated Typed Buffers for Zero-GC Marching Squares
    const field = new Float32Array(MAX_FIELD_LEN);
    const edgeSeg0 = new Int32Array(MAX_EDGES);
    const edgeSeg1 = new Int32Array(MAX_EDGES);

    const segEdgeA = new Int32Array(MAX_SEGS);
    const segEdgeB = new Int32Array(MAX_SEGS);
    const segAx = new Float32Array(MAX_SEGS);
    const segAy = new Float32Array(MAX_SEGS);
    const segBx = new Float32Array(MAX_SEGS);
    const segBy = new Float32Array(MAX_SEGS);
    const segVisited = new Uint8Array(MAX_SEGS);

    const fwdX = new Float32Array(MAX_POLY);
    const fwdY = new Float32Array(MAX_POLY);
    const bwdX = new Float32Array(MAX_POLY);
    const bwdY = new Float32Array(MAX_POLY);
    const polyX = new Float32Array(MAX_POLY);
    const polyY = new Float32Array(MAX_POLY);

    const clearCanvas = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      clearCanvas();
    };

    const emitSegment = (
      segCount: number,
      eA: number,
      ax: number,
      ay: number,
      eB: number,
      bx: number,
      by: number
    ): number => {
      if (segCount >= MAX_SEGS) return segCount;
      const idx = segCount;
      segEdgeA[idx] = eA;
      segEdgeB[idx] = eB;
      segAx[idx] = ax;
      segAy[idx] = ay;
      segBx[idx] = bx;
      segBy[idx] = by;
      segVisited[idx] = 0;

      if (edgeSeg0[eA] === -1) edgeSeg0[eA] = idx;
      else if (edgeSeg1[eA] === -1) edgeSeg1[eA] = idx;

      if (edgeSeg0[eB] === -1) edgeSeg0[eB] = idx;
      else if (edgeSeg1[eB] === -1) edgeSeg1[eB] = idx;

      return segCount + 1;
    };

    const drawFrame = (now: number) => {
      rafId = null;

      if (!isPointerCapable || prefersReducedMotion) {
        intensity = 0;
        hasPointer = false;
        clearCanvas();
        return;
      }

      const rawDt = lastFrameAt > 0 ? (now - lastFrameAt) / 1000 : 1 / 60;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      lastFrameAt = now;

      // Smooth trailing inertia toward target cursor coordinates
      const leadFollow = 1 - Math.exp(-11.5 * dt);
      const trailFollow = 1 - Math.exp(-4.6 * dt);
      leadX += (targetX - leadX) * leadFollow;
      leadY += (targetY - leadY) * leadFollow;
      trailX += (leadX - trailX) * trailFollow;
      trailY += (leadY - trailY) * trailFollow;

      // Cap trailing lag distance so rapid whips keep a cohesive wake without clipping
      const rawWakeDx = leadX - trailX;
      const rawWakeDy = leadY - trailY;
      const rawWakeLen = Math.hypot(rawWakeDx, rawWakeDy);
      if (rawWakeLen > MAX_WAKE_LAG) {
        const scale = MAX_WAKE_LAG / rawWakeLen;
        trailX = leadX - rawWakeDx * scale;
        trailY = leadY - rawWakeDy * scale;
      }

      // Smooth fade-in while moving, brief organic settle, then gradual fade-out
      const idleMs = now - lastMoveAt;
      const isActive = hasPointer && idleMs < 240;

      if (isActive) {
        const rise = 1 - Math.exp(-5.4 * dt);
        intensity += (1 - intensity) * rise;
      } else {
        const decayRate = hasPointer ? 1.85 : 3.2;
        const fall = 1 - Math.exp(-decayRate * dt);
        intensity += (0 - intensity) * fall;
      }

      if (intensity < 0.003 && !isActive) {
        intensity = 0;
        clearCanvas();
        return;
      }

      // Advance gentle terrain breathing phase only while visible
      phase += dt * 0.34;

      // Smoothstep opacity envelope for gradual, non-flickering appearance
      const smoothIntensity = intensity * intensity * (3 - 2 * intensity);

      clearCanvas();

      // Local bounding box covering both lead cursor and trailing wake
      const wakeDx = leadX - trailX;
      const wakeDy = leadY - trailY;
      const wakeLen = Math.hypot(wakeDx, wakeDy);
      const padRadius = CULL_RADIUS;

      const minX = Math.max(-CELL_SIZE * 2, Math.min(leadX, trailX) - padRadius);
      const maxX = Math.min(vw + CELL_SIZE * 2, Math.max(leadX, trailX) + padRadius);
      const minY = Math.max(-CELL_SIZE * 2, Math.min(leadY, trailY) - padRadius);
      const maxY = Math.min(vh + CELL_SIZE * 2, Math.max(leadY, trailY) + padRadius);

      // Snap grid indices to stationary world multiples so contours never crawl
      const gxStart = Math.floor(minX / CELL_SIZE);
      const gyStart = Math.floor(minY / CELL_SIZE);
      const cols = Math.min(MAX_DIM - 2, Math.max(2, Math.ceil(maxX / CELL_SIZE) - gxStart));
      const rows = Math.min(MAX_DIM - 2, Math.max(2, Math.ceil(maxY / CELL_SIZE) - gyStart));

      const stride = cols + 1;
      const scrollY = window.scrollY || 0;
      const invTwoSigma2 = 1 / (2 * FIELD_SIGMA * FIELD_SIGMA);

      // Capsule vector for subtle elongated energy wake along direction of travel
      const segLenSq = wakeDx * wakeDx + wakeDy * wakeDy;
      const hasWake = wakeLen > 2;

      // 1. Sample smooth domain-warped topographic heightfield inside local box
      for (let r = 0; r <= rows; r++) {
        const py = (gyStart + r) * CELL_SIZE;
        const wy = py + scrollY * 0.42;
        const rowOffset = r * stride;

        for (let c = 0; c <= cols; c++) {
          const px = (gxStart + c) * CELL_SIZE;

          // Distance to trailing cursor segment (creates natural directional wake)
          let d2: number;
          if (hasWake && segLenSq > 1e-3) {
            const proj = Math.max(
              0,
              Math.min(1, ((px - trailX) * wakeDx + (py - trailY) * wakeDy) / segLenSq)
            );
            const cx = trailX + proj * wakeDx;
            const cy = trailY + proj * wakeDy;
            const dx = px - cx;
            const dy = py - cy;
            d2 = dx * dx + dy * dy;
          } else {
            const dx = px - leadX;
            const dy = py - leadY;
            d2 = dx * dx + dy * dy;
          }

          // Fast cutoff beyond outer fade radius
          if (d2 > CULL_RADIUS * CULL_RADIUS) {
            field[rowOffset + c] = 0;
            continue;
          }

          // Multi-octave tilted & domain-warped organic terrain elevation [0..1]
          const t1 = Math.sin(px * 0.0165 + wy * 0.0115 + phase * 0.65);
          const t2 = Math.cos(px * -0.0125 + wy * 0.0195 - phase * 0.45);
          const t3 = Math.sin(px * 0.027 - wy * 0.0185 + t1 * 0.72 + phase * 0.35);
          const t4 = Math.cos((px + wy) * 0.0092 + t2 * 0.58);
          const terrain = 0.5 + 0.21 * t1 + 0.16 * t2 + 0.08 * t3 + 0.05 * t4;

          // Smooth Gaussian energy dome centered under cursor wake
          const envelope = Math.exp(-d2 * invTwoSigma2);
          field[rowOffset + c] = envelope * (0.42 + 0.58 * terrain);
        }
      }

      const hEdgeCount = (rows + 1) * cols;
      const totalEdges = hEdgeCount + rows * (cols + 1);

      // Prepare SunCell palette radial stroke gradients (champagne / warm beige / soft gold)
      const gradCenterX = leadX - wakeDx * 0.18;
      const gradCenterY = leadY - wakeDy * 0.18;
      const gradRadius = Math.min(CULL_RADIUS, 265 + Math.min(55, wakeLen * 0.4));

      const makeRadialStroke = (peakAlpha: number) => {
        const grad = ctx.createRadialGradient(
          gradCenterX,
          gradCenterY,
          8,
          gradCenterX,
          gradCenterY,
          gradRadius
        );
        const rgb = isDark ? '230, 206, 158' : '174, 144, 96';
        const rgbSoft = isDark ? '218, 194, 148' : '162, 138, 102';
        grad.addColorStop(0, `rgba(${rgb}, ${(peakAlpha * 0.76).toFixed(4)})`);
        grad.addColorStop(0.24, `rgba(${rgb}, ${peakAlpha.toFixed(4)})`);
        grad.addColorStop(0.56, `rgba(${rgbSoft}, ${(peakAlpha * 0.56).toFixed(4)})`);
        grad.addColorStop(0.82, `rgba(${rgbSoft}, ${(peakAlpha * 0.14).toFixed(4)})`);
        grad.addColorStop(1, `rgba(${rgbSoft}, 0)`);
        return grad;
      };

      const indexPeakAlpha = (isDark ? 0.155 : 0.195) * smoothIntensity;
      const minorPeakAlpha = (isDark ? 0.105 : 0.135) * smoothIntensity;
      const indexStroke = makeRadialStroke(indexPeakAlpha);
      const minorStroke = makeRadialStroke(minorPeakAlpha);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 2. Extract, chain, and stroke smooth quadratic Bezier contours per elevation level
      for (let li = 0; li < CONTOUR_LEVELS.length; li++) {
        const level = CONTOUR_LEVELS[li];
        const isIndexContour = li === 2 || li === 5 || li === 7;

        edgeSeg0.fill(-1, 0, totalEdges);
        edgeSeg1.fill(-1, 0, totalEdges);
        let segCount = 0;

        for (let r = 0; r < rows; r++) {
          const y0 = (gyStart + r) * CELL_SIZE;
          const rowA = r * stride;
          const rowB = (r + 1) * stride;

          for (let c = 0; c < cols; c++) {
            const v0 = field[rowA + c];
            const v1 = field[rowA + c + 1];
            const v2 = field[rowB + c + 1];
            const v3 = field[rowB + c];

            const mask =
              (v0 >= level ? 1 : 0) |
              (v1 >= level ? 2 : 0) |
              (v2 >= level ? 4 : 0) |
              (v3 >= level ? 8 : 0);

            if (mask === 0 || mask === 15) continue;

            const x0 = (gxStart + c) * CELL_SIZE;

            const eTop = r * cols + c;
            const eRight = hEdgeCount + r * (cols + 1) + (c + 1);
            const eBottom = (r + 1) * cols + c;
            const eLeft = hEdgeCount + r * (cols + 1) + c;

            // Interpolate crossings lazily per needed edge
            const interp = (a: number, b: number) => {
              const d = b - a;
              if (Math.abs(d) < 1e-6) return 0.5;
              return Math.min(0.998, Math.max(0.002, (level - a) / d));
            };

            const topX = x0 + interp(v0, v1) * CELL_SIZE;
            const rightY = y0 + interp(v1, v2) * CELL_SIZE;
            const bottomX = x0 + interp(v3, v2) * CELL_SIZE;
            const leftY = y0 + interp(v0, v3) * CELL_SIZE;

            switch (mask) {
              case 1:
              case 14:
                segCount = emitSegment(segCount, eLeft, x0, leftY, eTop, topX, y0);
                break;
              case 2:
              case 13:
                segCount = emitSegment(segCount, eTop, topX, y0, eRight, x0 + CELL_SIZE, rightY);
                break;
              case 3:
              case 12:
                segCount = emitSegment(segCount, eLeft, x0, leftY, eRight, x0 + CELL_SIZE, rightY);
                break;
              case 4:
              case 11:
                segCount = emitSegment(
                  segCount,
                  eRight,
                  x0 + CELL_SIZE,
                  rightY,
                  eBottom,
                  bottomX,
                  y0 + CELL_SIZE
                );
                break;
              case 5: {
                const vc = 0.25 * (v0 + v1 + v2 + v3);
                if (vc >= level) {
                  segCount = emitSegment(segCount, eLeft, x0, leftY, eBottom, bottomX, y0 + CELL_SIZE);
                  segCount = emitSegment(segCount, eTop, topX, y0, eRight, x0 + CELL_SIZE, rightY);
                } else {
                  segCount = emitSegment(segCount, eLeft, x0, leftY, eTop, topX, y0);
                  segCount = emitSegment(
                    segCount,
                    eRight,
                    x0 + CELL_SIZE,
                    rightY,
                    eBottom,
                    bottomX,
                    y0 + CELL_SIZE
                  );
                }
                break;
              }
              case 6:
              case 9:
                segCount = emitSegment(segCount, eTop, topX, y0, eBottom, bottomX, y0 + CELL_SIZE);
                break;
              case 7:
              case 8:
                segCount = emitSegment(segCount, eLeft, x0, leftY, eBottom, bottomX, y0 + CELL_SIZE);
                break;
              case 10: {
                const vc = 0.25 * (v0 + v1 + v2 + v3);
                if (vc >= level) {
                  segCount = emitSegment(segCount, eLeft, x0, leftY, eTop, topX, y0);
                  segCount = emitSegment(
                    segCount,
                    eRight,
                    x0 + CELL_SIZE,
                    rightY,
                    eBottom,
                    bottomX,
                    y0 + CELL_SIZE
                  );
                } else {
                  segCount = emitSegment(segCount, eLeft, x0, leftY, eBottom, bottomX, y0 + CELL_SIZE);
                  segCount = emitSegment(segCount, eTop, topX, y0, eRight, x0 + CELL_SIZE, rightY);
                }
                break;
              }
            }
          }
        }

        if (segCount === 0) continue;

        ctx.strokeStyle = isIndexContour ? indexStroke : minorStroke;
        ctx.lineWidth = isIndexContour ? 1.05 : 0.78;
        ctx.beginPath();

        // Chain segments into continuous polylines & emit quadratic Bezier curves
        for (let s = 0; s < segCount; s++) {
          if (segVisited[s]) continue;
          segVisited[s] = 1;

          let fwdLen = 2;
          fwdX[0] = segAx[s];
          fwdY[0] = segAy[s];
          fwdX[1] = segBx[s];
          fwdY[1] = segBy[s];

          let currEdge = segEdgeB[s];
          let currSeg = s;
          let closed = false;
          let guard = 0;

          while (guard++ < segCount && fwdLen < MAX_POLY - 1) {
            const s0 = edgeSeg0[currEdge];
            const s1 = edgeSeg1[currEdge];
            const nextSeg = s0 === currSeg ? s1 : s0;
            if (nextSeg === -1) break;
            if (nextSeg === s) {
              closed = true;
              fwdLen--;
              break;
            }
            if (segVisited[nextSeg]) break;
            segVisited[nextSeg] = 1;

            if (segEdgeA[nextSeg] === currEdge) {
              fwdX[fwdLen] = segBx[nextSeg];
              fwdY[fwdLen] = segBy[nextSeg];
              currEdge = segEdgeB[nextSeg];
            } else {
              fwdX[fwdLen] = segAx[nextSeg];
              fwdY[fwdLen] = segAy[nextSeg];
              currEdge = segEdgeA[nextSeg];
            }
            fwdLen++;
            currSeg = nextSeg;
          }

          let bwdLen = 0;
          if (!closed) {
            currEdge = segEdgeA[s];
            currSeg = s;
            guard = 0;
            while (guard++ < segCount && bwdLen < MAX_POLY - 1) {
              const s0 = edgeSeg0[currEdge];
              const s1 = edgeSeg1[currEdge];
              const nextSeg = s0 === currSeg ? s1 : s0;
              if (nextSeg === -1 || nextSeg === s || segVisited[nextSeg]) break;
              segVisited[nextSeg] = 1;

              if (segEdgeA[nextSeg] === currEdge) {
                bwdX[bwdLen] = segBx[nextSeg];
                bwdY[bwdLen] = segBy[nextSeg];
                currEdge = segEdgeB[nextSeg];
              } else {
                bwdX[bwdLen] = segAx[nextSeg];
                bwdY[bwdLen] = segAy[nextSeg];
                currEdge = segEdgeA[nextSeg];
              }
              bwdLen++;
              currSeg = nextSeg;
            }
          }

          const totalPts = Math.min(MAX_POLY, bwdLen + fwdLen);
          if (totalPts < 2) continue;

          let pIdx = 0;
          for (let i = bwdLen - 1; i >= 0 && pIdx < totalPts; i--) {
            polyX[pIdx] = bwdX[i];
            polyY[pIdx] = bwdY[i];
            pIdx++;
          }
          for (let i = 0; i < fwdLen && pIdx < totalPts; i++) {
            polyX[pIdx] = fwdX[i];
            polyY[pIdx] = fwdY[i];
            pIdx++;
          }

          if (closed && totalPts >= 3) {
            const last = totalPts - 1;
            ctx.moveTo((polyX[last] + polyX[0]) * 0.5, (polyY[last] + polyY[0]) * 0.5);
            for (let i = 0; i < totalPts; i++) {
              const next = i + 1 === totalPts ? 0 : i + 1;
              ctx.quadraticCurveTo(
                polyX[i],
                polyY[i],
                (polyX[i] + polyX[next]) * 0.5,
                (polyY[i] + polyY[next]) * 0.5
              );
            }
            ctx.closePath();
          } else {
            ctx.moveTo(polyX[0], polyY[0]);
            if (totalPts === 2) {
              ctx.lineTo(polyX[1], polyY[1]);
            } else {
              ctx.lineTo((polyX[0] + polyX[1]) * 0.5, (polyY[0] + polyY[1]) * 0.5);
              for (let i = 1; i < totalPts - 1; i++) {
                ctx.quadraticCurveTo(
                  polyX[i],
                  polyY[i],
                  (polyX[i] + polyX[i + 1]) * 0.5,
                  (polyY[i] + polyY[i + 1]) * 0.5
                );
              }
              ctx.lineTo(polyX[totalPts - 1], polyY[totalPts - 1]);
            }
          }
        }

        ctx.stroke();
      }

      // Schedule next frame while active or still fading out
      rafId = requestAnimationFrame(drawFrame);
    };

    const ensureRunning = () => {
      if (!isPointerCapable || prefersReducedMotion) return;
      if (rafId === null) {
        lastFrameAt = performance.now();
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerCapable || prefersReducedMotion) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        hasPointer = false;
        return;
      }

      // If re-entering from fully idle state, align anchors cleanly to prevent jump streaks
      if (!hasPointer && intensity < 0.02) {
        leadX = e.clientX;
        leadY = e.clientY;
        trailX = e.clientX;
        trailY = e.clientY;
      }

      targetX = e.clientX;
      targetY = e.clientY;
      hasPointer = true;
      lastMoveAt = performance.now();
      ensureRunning();
    };

    const onPointerLeave = () => {
      hasPointer = false;
    };

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        hasPointer = false;
      }
    };

    const onPointerCapabilityChange = (ev: MediaQueryListEvent) => {
      isPointerCapable = ev.matches;
      if (!isPointerCapable) {
        hasPointer = false;
        intensity = 0;
        stopLoop();
      }
    };

    const onMotionChange = (ev: MediaQueryListEvent) => {
      prefersReducedMotion = ev.matches;
      if (prefersReducedMotion) {
        hasPointer = false;
        intensity = 0;
        stopLoop();
      }
    };

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mouseout', onMouseOut);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    pointerQuery.addEventListener('change', onPointerCapabilityChange);
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      stopLoop();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('resize', resizeCanvas);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      pointerQuery.removeEventListener('change', onPointerCapabilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
