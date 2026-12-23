import '../marquee.css';

/* ── Tech logos via Devicons CDN ── */
const TECHS = [
  { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg' },
  // { name: 'React Native', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg' },
  { name: 'TypeScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg' },
  { name: 'JavaScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg' },
  { name: 'HTML5', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' },
  { name: 'CSS3', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg' },
  { name: 'Tailwind', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg' },
  { name: 'Node.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg' },
  { name: 'Git', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg' },
  { name: 'Vite', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vite/vite-original.svg' },
  // { name: 'Figma', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg' },
  { name: 'VS Code', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg' },
];

function TechItem({ name, icon }: { name: string; icon: string }) {
  return (
    <div className="flex items-center justify-center mx-8 shrink-0 select-none">
      <img
        src={icon}
        alt={name}
        width={36}
        height={36}
        className="w-9 h-9 object-contain opacity-60 hover:opacity-100 transition-opacity duration-300"
        draggable={false}
      />
    </div>
  );
}

export function TechMarquee() {
  return (
    <div className="w-full overflow-hidden py-6 relative">

      {/* Fade edges */}
      <div
        className="absolute inset-y-0 left-0 w-20 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to right, #fff, transparent)' }}
      />
      <div
        className="absolute inset-y-0 right-0 w-20 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to left, #fff, transparent)' }}
      />

      {/* 4 copies — ensures full viewport is always covered */}
      <div
        className="flex w-max"
        style={{ animation: 'marquee 40s linear infinite' }}
      >
        {[0, 1, 2, 3].flatMap((setIdx) =>
          TECHS.map((t) => (
            <TechItem key={`${t.name}-${setIdx}`} name={t.name} icon={t.icon} />
          ))
        )}
      </div>
    </div>
  );
}
