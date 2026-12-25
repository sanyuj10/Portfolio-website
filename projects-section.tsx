import { mountMetallicSurface } from "./header-metallic";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";

const githubIcon = (
  <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>
);

const work = [
  {
    title: "Amazon Sales Data Analysis",
    description: "Built a four-page Power BI report from eight synthetic retail datasets. Annual revenue rose from 170M in 2021 to 670M in 2025, while the repeat customer rate grew from 19% to 53%.",
    tags: ["Python", "PostgreSQL", "Power BI", "DAX"],
    href: "https://github.com/sanyuj10/Amazon-sales-Data-Analysis",
    screenshots: [
      ["amazon-overview", "Sales overview"],
      ["amazon-sales", "Products and sales channels"],
      ["amazon-customers", "Customer analysis"],
      ["amazon-operations", "Operations analysis"],
    ],
  },
  {
    title: "Loan Default Dashboard",
    description: "Analyzed about 255,000 loans in a two-page Power BI dashboard. The overall default rate was 11.61%, and borrowers aged 18–24 had the highest default rate among the age groups shown.",
    tags: ["Python", "PostgreSQL", "Power BI", "DAX"],
    href: "https://github.com/sanyuj10/Loan-Default-Risk-Analysis",
    screenshots: [
      ["loan-overview", "Loan risk overview"],
      ["loan-segments", "Borrower segments and loan terms"],
    ],
  },
  {
    title: "Solar Energy Intelligence",
    description: "Built a dashboard to track output, forecast generation, and flag underperformance across three simulated solar plants and 18 inverters. Weather-matched output reached 95.05% of expected generation, and inverter P01-I06 had the largest shortfall at 49 MWh.",
    tags: ["Python", "FastAPI", "React", "Time-series analysis"],
    href: "https://github.com/sanyuj10/solar-energy-intelligence",
    live: "https://solar-energy-intelligence.sanyujrathod1764.workers.dev/",
    screenshots: [
      ["solar-overview", "Generation overview"],
      ["solar-analysis", "Generation analysis"],
      ["solar-forecast", "Daily forecast"],
      ["solar-inverters", "Inverter diagnostics"],
      ["solar-alerts", "Underperformance alerts"],
    ],
  },
  {
    title: "Spotify Subscription Analytics",
    description: "Built a dashboard and what-if simulator for an independent Spotify Premium case study in India using generated data. June 2025 collections reached ₹196,904, up 6.8% from May, while paying subscriptions grew 7.0% to 1,307.",
    tags: ["Python", "DuckDB", "SQL", "Streamlit", "Plotly", "Gemini"],
    href: "https://github.com/sanyuj10/Spotify-Subscription-Analysis",
    live: "https://spotify-subscription-analysis.streamlit.app/",
    screenshots: [
      ["spotify-overview.jpg", "Performance overview"],
      ["spotify-ask-a-question.jpg", "Ask a question"],
      ["spotify-what-if.jpg", "What-if simulator"],
    ],
  },
];

const screenshotUrl = (file: string) => `/projects/${file.includes(".") ? file : file + ".webp"}`;

function ProjectsCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const arrows = useRef<HTMLDivElement>(null);
  const cycle = work.length + 1;
  const index = useRef(cycle);
  const moving = useRef(false);

  useLayoutEffect(() => {
    const rail = track.current;
    if (!rail) return;
    let settleTimer = 0;
    const step = () => (rail.children[1] as HTMLElement).offsetLeft - (rail.children[0] as HTMLElement).offsetLeft;
    const normalize = (position: number) => cycle + ((position % cycle) + cycle) % cycle;
    const sync = () => rail.scrollTo({ left: index.current * step(), behavior: "instant" });
    const settle = () => {
      if (rail.classList.contains("project-morphing")) {
        settleTimer = window.setTimeout(settle, 140);
        return;
      }
      const position = Math.round(rail.scrollLeft / step());
      index.current = normalize(position);
      if (position !== index.current) sync();
      moving.current = false;
    };
    const onScroll = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 140);
    };
    sync();
    const resize = new ResizeObserver(sync);
    resize.observe(rail);
    const visible = new IntersectionObserver(entries => {
      for (const entry of entries) {
        (entry.target as HTMLElement).inert = entry.intersectionRatio < 0.5;
      }
    }, { root: rail, threshold: 0.5 });
    Array.from(rail.children).forEach(card => visible.observe(card));
    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      resize.disconnect();
      visible.disconnect();
      window.clearTimeout(settleTimer);
      rail.removeEventListener("scroll", onScroll);
    };
  }, [cycle]);

  useEffect(() => {
    const surfaces = arrows.current?.querySelectorAll<HTMLElement>(".header-metallic-surface");
    const cleanups = Array.from(surfaces ?? [], mountMetallicSurface);
    return () => cleanups.forEach(cleanup => cleanup?.());
  }, []);

  const move = (direction: number, arrow?: HTMLButtonElement) => {
    const rail = track.current;
    if (!rail || moving.current) return;
    const first = rail.children[0];
    const second = rail.children[1];
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    if (!step) return;
    const next = index.current + direction;
    const visibleCards = Math.round(rail.clientWidth / step);
    const incoming = rail.children[direction < 0 ? next : next + visibleCards - 1];
    moving.current = true;

    if (arrow && incoming && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const from = arrow.getBoundingClientRect();
      const to = incoming.getBoundingClientRect();
      const shift = next * step - rail.scrollLeft;
      const morph = document.createElement("span");
      morph.className = "project-arrow-morph";
      morph.setAttribute("aria-hidden", "true");
      Object.assign(morph.style, {
        left: from.left + "px", top: from.top + "px",
        width: from.width + "px", height: from.height + "px",
      });
      document.body.append(morph);
      const x = to.left - shift - from.left;
      const y = to.top - from.top;
      const duration = 460;
      const start = performance.now();
      const initialLeft = rail.scrollLeft;
      rail.classList.add("project-morphing");
      const animate = (now: number) => {
        const elapsed = Math.min(1, (now - start) / duration);
        const progress = elapsed * elapsed * (3 - 2 * elapsed);
        rail.scrollTo({ left: initialLeft + shift * progress, behavior: "instant" });
        Object.assign(morph.style, {
          transform: `translate(${x * progress}px, ${y * progress}px)`,
          width: from.width + (to.width - from.width) * progress + "px",
          height: from.height + (to.height - from.height) * progress + "px",
          borderRadius: 22 + (from.width / 2 - 22) * (1 - progress) + "px",
        });
        if (elapsed < 1) {
          requestAnimationFrame(animate);
        } else {
          rail.classList.remove("project-morphing");
          morph.remove();
        }
      };
      requestAnimationFrame(animate);
      arrow.animate([
        { transform: "scale(.45)", opacity: 0 },
        { transform: "scale(1.14)", opacity: 1, offset: .74 },
        { transform: "scale(1)", opacity: 1 },
      ], { duration: 310, delay: 90, fill: "backwards", easing: "ease-out" });
      return;
    }
    rail.scrollTo({ left: next * step });
  };

  return (
    <div className="section project-squeeze">
      <div className="eyebrow">Selected work</div>
      <h2>Data tells stories.</h2>
      <div className="project-carousel" ref={arrows}>
        <button className="pill project-arrow" type="button" aria-label="Previous project" aria-controls="project-track" onClick={event => move(-1, event.currentTarget)}><span className="header-metallic-surface" aria-hidden="true" />‹</button>
        <div className="project-gallery" id="project-track" ref={track} tabIndex={0} aria-label="Project cards"
          onKeyDown={event => {
            if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }}>
        {[0, 1, 2].map(copy => <Fragment key={copy}>
        {work.map(({ title, description, tags, href, live, screenshots }) => (
          <article className="project-showcase" key={title}>
            <a className="project-cover" href={screenshotUrl(screenshots[0][0])} target="_blank" rel="noopener">
              <img src={screenshotUrl(screenshots[0][0])} alt={title + " full-size dashboard screenshot"} loading="lazy" decoding="async" />
            </a>
            <div className="project-content">
              <h3>{title}</h3>
              <p>{description}</p>
              <ul className="project-tags" aria-label="Skills used">
                {tags.map(tag => <li key={tag}>{tag}</li>)}
              </ul>
              <div className="project-actions">
                <a className="pill primary" href={href} target="_blank" rel="noopener">{githubIcon} GitHub</a>
                <a className="pill project-diagram" href={href.replace("https://github.com/", "https://gitdiagram.com/")}
                  target="_blank" rel="noopener" aria-label={`GitDiagram for ${title}`} title="View GitDiagram">
                  <img src="/gitdiagram.svg" alt="" width="20" height="20" />
                </a>
                {live && <a className="pill" href={live} target="_blank" rel="noopener">Live dashboard ↗</a>}
              </div>
              <details>
                <summary className="pill">Dashboard screenshots</summary>
                <ul className="project-screenshots">
                  {screenshots.map(([file, label]) => (
                    <li key={file}>
                      <a href={screenshotUrl(file)} target="_blank" rel="noopener">
                        <img src={screenshotUrl(file)} alt="" loading="lazy" decoding="async" />
                        <span>{label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </article>
        ))}
          <article className="project-showcase project-placeholder" aria-label="Empty project slot">
            <div className="project-cover" aria-hidden="true" />
            <div className="project-content" aria-hidden="true">
              <div className="project-placeholder-title" />
              <div className="project-placeholder-copy" />
              <div className="project-tags"><span /><span /><span /></div>
              <div className="project-actions"><span /><span /></div>
            </div>
          </article>
        </Fragment>)}
        </div>
        <button className="pill project-arrow" type="button" aria-label="Next project" aria-controls="project-track" onClick={event => move(1, event.currentTarget)}><span className="header-metallic-surface" aria-hidden="true" />›</button>
      </div>
    </div>
  );
}

const projects = document.querySelector("#projects");
if (projects) createRoot(projects).render(<ProjectsCarousel />);
