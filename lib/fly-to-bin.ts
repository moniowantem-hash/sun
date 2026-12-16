export interface FlyOrderToBinOptions {
  sourceEl: HTMLElement | null;
  targetEl: HTMLElement | null;
  orderId: string;
  subtitle: string;
  totalUsd: number;
  isDark?: boolean;
  onArrive?: () => void;
}

function getOrCreateBinFlyLayer(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  let layer = document.getElementById('suncell-fly-to-bin-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'suncell-fly-to-bin-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.position = 'fixed';
    layer.style.inset = '0';
    layer.style.zIndex = '9996';
    layer.style.pointerEvents = 'none';
    layer.style.overflow = 'hidden';
    document.body.appendChild(layer);
  }
  return layer;
}

/**
 * Animates a physical purchase-order card ghost along a smooth quadratic
 * Bezier arc into the red Trash Bin button, shrinking and tilting subtly
 * as it drops into the open container.
 */
export function launchOrderFlyToBin({
  sourceEl,
  targetEl,
  orderId,
  subtitle,
  totalUsd,
  isDark = false,
  onArrive,
}: FlyOrderToBinOptions): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      onArrive?.();
      resolve();
      return;
    }

    const prefersReduced = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    if (prefersReduced || !sourceEl || !targetEl) {
      onArrive?.();
      resolve();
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
      resolve();
      return;
    }

    const layer = getOrCreateBinFlyLayer();
    if (!layer) {
      onArrive?.();
      resolve();
      return;
    }

    const sx = srcRect.left + srcRect.width / 2;
    const sy = srcRect.top + srcRect.height / 2;
    const tx = dstRect.left + dstRect.width / 2;
    const ty = dstRect.top + dstRect.height / 2;

    const cardWidth = Math.round(Math.min(420, srcRect.width));
    const cardHeight = Math.round(Math.max(64, Math.min(112, srcRect.height)));

    const ghost = document.createElement('div');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.position = 'fixed';
    ghost.style.left = '0px';
    ghost.style.top = '0px';
    ghost.style.width = `${cardWidth}px`;
    ghost.style.height = `${cardHeight}px`;
    ghost.style.marginLeft = `${-cardWidth / 2}px`;
    ghost.style.marginTop = `${-cardHeight / 2}px`;
    ghost.style.borderRadius = '24px';
    ghost.style.padding = '14px 18px';
    ghost.style.display = 'flex';
    ghost.style.alignItems = 'center';
    ghost.style.justifyContent = 'space-between';
    ghost.style.gap = '12px';
    ghost.style.pointerEvents = 'none';
    ghost.style.willChange = 'transform, opacity';
    ghost.style.transformOrigin = 'center center';
    ghost.style.background = isDark
      ? 'rgba(13, 34, 64, 0.96)'
      : 'rgba(255, 253, 247, 0.98)';
    ghost.style.border = isDark
      ? '1px solid rgba(255, 34, 76, 0.45)'
      : '1px solid rgba(255, 34, 76, 0.35)';
    ghost.style.boxShadow =
      '0 22px 46px -14px rgba(8, 19, 38, 0.36), 0 0 0 1px rgba(255, 34, 76, 0.14)';

    const leftCol = document.createElement('div');
    leftCol.style.minWidth = '0';
    leftCol.style.flex = '1';

    const titleEl = document.createElement('p');
    titleEl.textContent = orderId;
    titleEl.style.margin = '0';
    titleEl.style.fontSize = '12px';
    titleEl.style.fontWeight = '700';
    titleEl.style.color = isDark ? '#FFFFFF' : '#071E3D';
    titleEl.style.whiteSpace = 'nowrap';
    titleEl.style.overflow = 'hidden';
    titleEl.style.textOverflow = 'ellipsis';

    const subEl = document.createElement('p');
    subEl.textContent = subtitle;
    subEl.style.margin = '3px 0 0';
    subEl.style.fontSize = '11px';
    subEl.style.color = isDark
      ? 'rgba(226, 232, 240, 0.78)'
      : 'rgba(7, 30, 61, 0.72)';
    subEl.style.whiteSpace = 'nowrap';
    subEl.style.overflow = 'hidden';
    subEl.style.textOverflow = 'ellipsis';

    leftCol.appendChild(titleEl);
    leftCol.appendChild(subEl);

    const priceEl = document.createElement('span');
    priceEl.textContent = `$${totalUsd.toLocaleString()}`;
    priceEl.style.fontSize = '13px';
    priceEl.style.fontWeight = '700';
    priceEl.style.color = '#FF9A00';
    priceEl.style.flexShrink = '0';

    ghost.appendChild(leftCol);
    ghost.appendChild(priceEl);
    layer.appendChild(ghost);

    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy);

    // Subtle lift above source/target to emulate a physical toss into the open bin
    const arcLift = Math.max(46, Math.min(130, dist * 0.24 + 28));
    const cx = sx + dx * 0.42;
    const cy = Math.max(24, Math.min(sy, ty) - arcLift);

    const duration = Math.round(Math.max(560, Math.min(760, 480 + dist * 0.22)));
    const dirSign = dx >= 0 ? 1 : -1;
    const steps = 24;
    const keyframes: Keyframe[] = [];

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      // Smooth acceleration off the list, graceful deceleration as it drops into the bin
      const easeInOut = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const decel = 1 - Math.pow(1 - t, 2.2);
      const u = 0.45 * easeInOut + 0.55 * decel;

      const inv = 1 - u;
      const x = inv * inv * sx + 2 * inv * u * cx + u * u * tx;
      const y = inv * inv * sy + 2 * inv * u * cy + u * u * ty;

      // Progressive shrink into the bin opening
      const scale = Math.max(0.14, 1 - 0.86 * Math.pow(u, 0.92));
      const rot = dirSign * (-5.5 * Math.sin(Math.PI * u) + 7.5 * u);
      const opacity = t < 0.78 ? 1 : Math.max(0, 1 - (t - 0.78) / 0.22);

      keyframes.push({
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`,
        opacity: Number(opacity.toFixed(3)),
        offset: t,
      });
    }

    let arrivalFired = false;
    const arrivalTimer = window.setTimeout(
      () => {
        if (!arrivalFired) {
          arrivalFired = true;
          onArrive?.();
        }
      },
      Math.max(0, duration - 90)
    );

    const finish = () => {
      window.clearTimeout(arrivalTimer);
      if (!arrivalFired) {
        arrivalFired = true;
        onArrive?.();
      }
      if (ghost.parentNode) {
        ghost.parentNode.removeChild(ghost);
      }
      resolve();
    };

    if (typeof ghost.animate === 'function') {
      const anim = ghost.animate(keyframes, {
        duration,
        easing: 'linear',
        fill: 'forwards',
      });
      anim.onfinish = finish;
      anim.oncancel = finish;
    } else {
      finish();
    }
  });
}
