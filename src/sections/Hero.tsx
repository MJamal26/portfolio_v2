import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroConfig } from "../config";
import LightRays from "../components/LightRays";
import { GlitchText } from "../components/GlitchText";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const overlayTextRef = useRef<HTMLDivElement>(null);

  if (
    !heroConfig.backgroundText &&
    !heroConfig.heroImage &&
    heroConfig.navLinks.length === 0
  )
    return null;

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Store ScrollTrigger instances for cleanup
      const triggers: ScrollTrigger[] = [];

      // Parallax effect for main text
      const textTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          if (textRef.current) {
            gsap.set(textRef.current, { yPercent: self.progress * 50 });
          }
        },
      });
      triggers.push(textTrigger);

      // Parallax effect for model (slower movement = appears closer)
      const modelTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          if (modelRef.current) {
            gsap.set(modelRef.current, { yPercent: self.progress * 20 });
          }
        },
      });
      triggers.push(modelTrigger);

      // Fade out overlay text faster
      const overlayTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "30% top",
        scrub: 1,
        onUpdate: (self) => {
          if (overlayTextRef.current) {
            gsap.set(overlayTextRef.current, { opacity: 1 - self.progress });
          }
        },
      });
      triggers.push(overlayTrigger);

      // Cleanup function
      return () => {
        triggers.forEach((trigger) => trigger.kill());
      };
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen w-full flex items-center overflow-hidden bg-black"
    >
      {/* Subtle texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* LightRays — atmospheric WebGL effect */}
      <div className="absolute inset-0 z-[1]" style={{ background: 'transparent' }}>
        <LightRays
          raysOrigin="top-center"
          raysColor="#ffffff"
          raysSpeed={0.8}
          lightSpread={0.2}
          rayLength={1.5}
          followMouse={true}
          mouseInfluence={0.08}
          noiseAmount={0}
          distortion={0}
          pulsating={false}
          fadeDistance={0.6}
          saturation={0}
        />
      </div>

      {/* Main Content Container - Side by Side Layout */}
      <div className="relative z-10 w-full max-w-[90vw] mx-auto flex items-center justify-between min-h-screen pt-20 pb-10">
        {/* Left Side: Big Text */}
        <div
          ref={textRef}
          className="flex-1 flex items-center justify-start will-change-transform"
        >
          <GlitchText />
        </div>

        {/* Right Side: Hero Model Image (Cutout) */}
        {heroConfig.heroImage && (
          <div
            ref={modelRef}
            className="flex-1 flex items-end justify-end will-change-transform h-full"
          >
            <div className="relative w-[45vw] md:w-[35vw] lg:w-[28vw] max-w-[450px]">
              <img
                src={heroConfig.heroImage}
                alt={heroConfig.heroImageAlt}
                className="w-full h-auto object-contain"
                loading="eager"
              />
            </div>
          </div>
        )}
      </div>

      {/* Layer 4: Overlay Text */}
      {/* {heroConfig.overlayText && (
        <div
          ref={overlayTextRef}
          className="absolute bottom-[15%] right-[8%] md:right-[12%] z-30 will-change-transform"
        >
          <p className="font-serif italic text-xl md:text-2xl lg:text-3xl text-white/90 tracking-wide">
            {heroConfig.overlayText}
          </p>
        </div>
      )} */}
    </section>
  );
}
