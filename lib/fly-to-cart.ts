export interface FlyToCartOptions {
  sourceEl: HTMLElement | null;
  targetEl: HTMLElement | null;
  imageSrc: string;
  label: string;
  onArrive?: () => void;
}

function getOrCreateFlyLayer(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  let layer = document.getElementById('suncell-fly-to-cart-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'suncell-fly-to-cart-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.position = 'fixed';
    layer.style.inset = '0';
    layer.style.zIndex = '9995';
    layer.style.pointerEvents = 'none';
    layer.style.overflow = 'hidden';
    document.body.appendChild(layer);
  }
  return layer;
}

/**
 * Launches a GPU-composited parabolic Bezier arc thumbnail from `sourceEl`
 * directly to `targetEl` (e.g. bottom floating dock Cart button). Supports
 * rapid-click stacking, LTR & RTL layouts, scrolled viewports, and
 * `prefers-reduced-motion`.
 */
export function launchFlyToCart({
  sourceEl,
  targetEl,
  imageSrc,
  label,
  onArrive,
}: FlyToCartOptions): void {
  if (typeof window === 'undefined') return;

  const prefersReduced = Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  if (prefersReduced || !sourceEl || !targetEl) {
    onArrive?.();
    return;
  }

  const srcRect = sourceEl.getBoundingClientRect();
  const dstRect = targetEl.getBoundingClientRect();

  if (
    srcRect.width <= 0 ||
    srcRect.height <= 0 ||
    dstRect.width <= 0 ||
    dstRect.height <= 0
  ) {
    onArrive?.();
    return;
  }

  const layer = getOrCreateFlyLayer();
  if (!layer) {
    onArrive?.();
    return;
  }

  const sx = srcRect.left + srcRect.width / 2;
  const sy = srcRect.top + srcRect.height / 2;
  const tx = dstRect.left + dstRect.width / 2;
  const ty = dstRect.top + dstRect.height / 2;

  const thumbSize = Math.round(
    Math.min(62, Math.max(48, Math.min(srcRect.width, srcRect.height) * 0.45))
  );

  // Build compact lightweight product thumbnail ghost
  const ghost = document.createElement('div');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.position = 'fixed';
  ghost.style.left = '0px';
  ghost.style.top = '0px';
  ghost.style.width = `${thumbSize}px`;
  ghost.style.height = `${thumbSize}px`;
  ghost.style.marginLeft = `${-thumbSize / 2}px`;
  ghost.style.marginTop = `${-thumbSize / 2}px`;
  ghost.style.borderRadius = '16px';
  ghost.style.overflow = 'hidden';
  ghost.style.pointerEvents = 'none';
  ghost.style.willChange = 'transform, opacity';
  ghost.style.border = '2px solid #FFFDF7';
  ghost.style.backgroundColor = '#0A192F';
  ghost.style.boxShadow =
    '0 18px 36px -8px rgba(10, 25, 47, 0.38), 0 0 0 1px rgba(255, 34, 76, 0.45)';

  const img = document.createElement('img');
  img.src = imageSrc;
  img.alt = label;
  img.referrerPolicy = 'no-referrer';
  img.style.width = '100%';
  img.style.height = '100%';
  img.style.objectFit = 'cover';
  img.style.display = 'block';
  ghost.appendChild(img);

  layer.appendChild(ghost);

  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy);

  // Quadratic Bezier control point lifted above the higher of source/target
  const arcLift = Math.max(82, Math.min(185, dist * 0.28 + 44));
  const cx = sx + dx * 0.36;
  const cy = Math.max(30, Math.min(sy, ty) - arcLift);

  const duration = Math.round(Math.max(580, Math.min(760, 480 + dist * 0.24)));
  const dirSign = dx >= 0 ? 1 : -1;
  const steps = 22;
  const keyframes: Keyframe[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    // Hybrid brisk lift-off + luxury smooth deceleration on arrival
    const smoothstep = t * t * (3 - 2 * t);
    const decel = 1 - Math.pow(1 - t, 2.15);
    const u = 0.25 * smoothstep + 0.75 * decel;

    const inv = 1 - u;
    const x = inv * inv * sx + 2 * inv * u * cx + u * u * tx;
    const y = inv * inv * sy + 2 * inv * u * cy + u * u * ty;
    const scale = 1 - 0.7 * Math.pow(u, 0.85);
    const rot = dirSign * (-7 * Math.sin(Math.PI * u) + 4 * u);
    const opacity = t < 0.78 ? 1 : Math.max(0, 1 - (t - 0.78) / 0.22);

    keyframes.push({
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`,
      opacity: Number(opacity.toFixed(3)),
      offset: t,
    });
  }

  let arrivalTriggered = false;
  const arrivalTimer = window.setTimeout(
    () => {
      if (!arrivalTriggered) {
        arrivalTriggered = true;
        onArrive?.();
      }
    },
    Math.max(0, duration - 95)
  );

  const cleanup = () => {
    window.clearTimeout(arrivalTimer);
    if (!arrivalTriggered) {
      arrivalTriggered = true;
      onArrive?.();
    }
    if (ghost.parentNode) {
      ghost.parentNode.removeChild(ghost);
    }
  };

  if (typeof ghost.animate === 'function') {
    const anim = ghost.animate(keyframes, {
      duration,
      easing: 'linear',
      fill: 'forwards',
    });
    anim.onfinish = cleanup;
    anim.oncancel = cleanup;
  } else {
    cleanup();
  }
}
