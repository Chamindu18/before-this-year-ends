import { REVISION } from 'three';
import { gsap } from 'gsap';
import { supportsWebGL2 } from './core/graphics';
import './styles/global.css';

function checkSetup(): void {
  const supported = supportsWebGL2();
  document.querySelector('#three')!.textContent = 'r' + REVISION;
  document.querySelector('#gsap')!.textContent = gsap.version;
  document.querySelector('#gpu')!.textContent = supported ? 'Available' : 'Unavailable';
  document.querySelector('[role="status"]')!.textContent = supported
    ? 'Setup ready'
    : 'App loaded. Check browser graphics settings.';
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.fromTo('.star', { scale: 0.6 }, { scale: 1, duration: 0.65, overwrite: true });
  }
}

document.querySelector('button')!.addEventListener('click', checkSetup);
checkSetup();
