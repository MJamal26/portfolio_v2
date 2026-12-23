/**
 * The single place GSAP plugins are registered (once per app load).
 * Import `gsap`, `ScrollTrigger`, `SplitText` and `useGSAP` from here rather than from the packages.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { bezier } from './motion-tokens';

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText, useGSAP);
CustomEase.create('signature', bezier.signature.join(','));

export { gsap, ScrollTrigger, SplitText, useGSAP };
