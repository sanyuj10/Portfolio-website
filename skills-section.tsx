import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { useReducedMotion } from "motion/react";
import { ScrollVelocityContainer, ScrollVelocityRow } from "@/components/ui/scroll-velocity-text";

const skillRows = [
  [
    { label: "Programming Languages", skills: ["Python", "SQL"] },
    { label: "Tools", skills: ["Microsoft Excel", "Power BI", "Tableau", "Google Sheets", "Google Docs"] },
  ],
  [
    { label: "Python Libraries", skills: ["Pandas", "NumPy", "Matplotlib", "Seaborn"] },
    { label: "Analytics Skills", skills: ["Data Cleaning", "Exploratory Data Analysis (EDA)", "Dashboard Development", "Data Visualization", "Business Reporting", "Business Insights"] },
  ],
];

const animatedRows = [
  ["Python", "SQL", "Microsoft Excel", "Power BI", "Tableau", "Google Sheets", "Google Docs", "Pandas", "NumPy"],
  ["Matplotlib", "Seaborn", "Data Cleaning", "Exploratory Data Analysis (EDA)", "Dashboard Development", "Data Visualization", "Business Reporting", "Business Insights"],
];

function SkillsDisplay({ playbackSlot }: { playbackSlot: Element | null }) {
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const showList = paused || reducedMotion;

  return (
    <div className="skills-display">
      {!reducedMotion && playbackSlot && createPortal(
        <button
          className="skills-playback"
          type="button"
          aria-label={paused ? "Play skills animation" : "Pause skills animation"}
          aria-controls="skills-content"
          title={paused ? "Play skills animation" : "Pause skills animation"}
          onClick={() => setPaused((value) => !value)}
        >
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="currentColor">
            {paused ? <path d="M8 5.5v13L19 12Z" /> : <path d="M7 5h4v14H7zm6 0h4v14h-4z" />}
          </svg>
        </button>,
        playbackSlot,
      )}
      <div id="skills-content">
        {showList ? (
          <div className="skills-categories">
            {skillRows.flat().map(({ label, skills }) => (
              <section key={label} aria-label={label}>
                <h3 className="skill-category">{label}</h3>
                <ul className="skills-priority" role="list">
                  {skills.map((skill, index) => (
                    <li key={skill} className="skill-pill" style={{ "--pill-delay": `${index * 18}ms` } as CSSProperties}>
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <ScrollVelocityContainer className="skills-pills" role="group" aria-label="Areas of expertise">
            {animatedRows.map((row, index) => (
              <ScrollVelocityRow key={row[0]} direction={index === 0 ? 1 : -1} baseVelocity={2.4}>
                {row.map((skill) => <span key={skill} className="skill-pill">{skill}</span>)}
              </ScrollVelocityRow>
            ))}
          </ScrollVelocityContainer>
        )}
      </div>
    </div>
  );
}

const skills = document.querySelector("#skills-pills");
if (skills) createRoot(skills).render(<SkillsDisplay playbackSlot={document.querySelector("#skills-playback-slot")} />);
