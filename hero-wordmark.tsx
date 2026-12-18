import "./welcome-intro";
import "./header-metallic";
import "./projects-section";
import "./skills-section";
import HalftoneWordmarkFooter from '@/components/ui/halftone-wordmark-footer';
import { createRoot } from 'react-dom/client';
import DepthFlipText from '@/components/ui/depth-flip-text';

import { GlyphBackground } from '@/components/ui/backgrounds-glyph';

const glyphs = document.querySelector('#hero-glyphs');
if (glyphs) {
  createRoot(glyphs).render(
    <GlyphBackground glowColor="#F2F0FF" shapeColor="#A99BFF" fontSize={12} />,
  );
}

const hero = document.querySelector<HTMLElement>('.hero');
const wordmark = hero?.querySelector('.wordmark');
const name = wordmark?.textContent?.trim();

if (hero && wordmark && name) {
  createRoot(wordmark).render(<DepthFlipText text={name} scrollSection={hero} />);
}

const footer = document.querySelector('#portfolio-footer');
if (footer) {
  const github = footer.querySelector<HTMLAnchorElement>('a[href^="https://github.com/"]');
  const email = footer.querySelector<HTMLAnchorElement>('a[href^="mailto:"]');
  const links = [github, email].flatMap((link) =>
    link ? [{ label: link.textContent?.trim() ?? '', href: link.href }] : [],
  );
  createRoot(footer).render(
    <HalftoneWordmarkFooter
      wordmark="SANYUJ"
      label="Sanyuj Rathod"
      meta="Data Analyst · Turning Data Into Insights"
      copyright="© 2026 Sanyuj Rathod. All rights reserved."
      columns={[{ title: 'Footer', links }]}
      palette={{ background: '#F8F6F2', ink: '#B8B9E9', warm: '#9299E4', text: '#171717' }}
      fontWeight={900}
      dotGap={4.5}
      radius={78}
      grain={0.14}
      crop={0.07}
      height="calc(150px + 23vw)"
    />,
  );
}
