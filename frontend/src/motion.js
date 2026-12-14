import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis;

export function startSmoothScroll() {
  if (reduced()) return;
  lenis = new Lenis({ anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(tick); lenis.destroy(); lenis = null; };
}

export function scrollTop(hash, smooth) {
  const target = hash && document.getElementById(hash.slice(1));
  if (lenis) { lenis.resize(); lenis.scrollTo(target || 0, { immediate: !smooth, force: true }); }
  else if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

export const curtainIn = (el) => reduced() || !el ? null : new Promise((done) =>
  gsap.fromTo(el, { clipPath: 'polygon(0 0, 0 0, -30% 100%, -30% 100%)', visibility: 'visible' },
    { clipPath: 'polygon(0 0, 130% 0, 100% 100%, -30% 100%)', duration: 0.45, ease: 'power3.inOut', overwrite: true, onComplete: done }));

export function curtainOut(el) {
  if (!el || getComputedStyle(el).visibility === 'hidden') return;
  gsap.to(el, { clipPath: 'polygon(130% 0, 130% 0, 100% 100%, 100% 100%)', duration: 0.5, ease: 'power3.inOut', overwrite: true, onComplete: () => gsap.set(el, { visibility: 'hidden' }) });
}

export function setupMotion(root) {
  if (!root) return;
  const mm = gsap.matchMedia(root);
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Hero: one orchestrated entrance.
    if (root.querySelector('.hero')) {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero h1', { y: 48, opacity: 0, duration: 0.9 })
        .from('.hero-copy > p, .hero-actions', { y: 24, opacity: 0, stagger: 0.12, duration: 0.6 }, '-=0.5')
        .from('.seam-a', { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', duration: 1, ease: 'power4.inOut' }, 0.1)
        .from('.seam-b', { clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)', duration: 1, ease: 'power4.inOut' }, 0.25);
    }
    gsap.utils.toArray('[data-reveal]').forEach((group) => {
      gsap.from(group.children, { y: 36, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out', clearProps: 'all',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true } });
    });
  });
  // Horizontal sections: pinned on large screens, native swipe on small ones.
  mm.add('(min-width: 960px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray('.rail').forEach((rail) => {
      const track = rail.querySelector('.rail-track');
      const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
      if (!distance()) return;
      rail.classList.add('pinned');
      const tween = gsap.to(track, { x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: rail, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
      // Keyboard users: bring a focused card into view.
      const onFocus = (e) => {
        const st = tween.scrollTrigger;
        const ratio = Math.min(1, Math.max(0, (e.target.closest('.rail-item')?.offsetLeft || 0) - track.offsetLeft) / distance());
        const y = st.start + ratio * (st.end - st.start);
        if (lenis) lenis.scrollTo(y); else window.scrollTo(0, y);
      };
      track.addEventListener('focusin', onFocus);
      return () => { track.removeEventListener('focusin', onFocus); rail.classList.remove('pinned'); };
    });
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return () => mm.revert();
}
