import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

interface PageLoaderProps {
  onLoadingComplete: () => void;
}

const Page_Loader: React.FC<PageLoaderProps> = ({ onLoadingComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const matrixChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890@#$%&";
      const finalString = "JAMAL";
      const masterTl = gsap.timeline({
        onComplete: () => {
          onLoadingComplete();
        },
      });

      masterTl.to(textRef.current, {
        duration: 2.0,
        ease: "none",
        onUpdate: function () {
          const progress = this.progress();
          const revealLength = Math.floor(progress * finalString.length);
          let scrambled = "";
          for (let i = 0; i < finalString.length - revealLength; i++) {
            scrambled += matrixChars.charAt(
              Math.floor(Math.random() * matrixChars.length),
            );
          }
          if (textRef.current) {
            textRef.current.innerText =
              finalString.substring(0, revealLength) + scrambled;
          }
        },
      });

      masterTl.to(textRef.current, {
        color: "#ffffff",
        textShadow: "0px 0px 20px rgba(255,255,255,0.9)",
        duration: 0.2,
      });

      masterTl.to({}, { duration: 0.5 });

      masterTl.to(containerRef.current, {
        yPercent: -100,
        duration: 0.8,
        ease: "power4.inOut",
      });
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] bg-black flex items-center justify-center w-full h-[100dvh] overflow-hidden"
    >
      {/* Background Grid / Scanline Effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))`,
          backgroundSize: "100% 2px, 3px 100%",
        }}
      />

      <div className="relative z-20 w-full px-4 text-center">
        <h1
          ref={textRef}
          className="text-white font-semibold font-sans tracking-tighter uppercase whitespace-nowrap"
          style={{
            fontFamily: "'Clash Display', sans-serif",
            fontSize: "clamp(2rem, 13vw, 6rem)",
          }}
        >
          @#%&
        </h1>
      </div>
    </div>
  );
};

export default Page_Loader;
