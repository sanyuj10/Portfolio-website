import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { useReducedMotion } from "motion/react";
import { EncryptedText } from "@/components/ui/encrypted-text";

const welcomeText = "Almost there…";
const revealDelayMs = 38;
const holdMs = 2350;

function WelcomeIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => document.documentElement.classList.contains("welcome-loading"));

  useEffect(() => {
    if (reducedMotion || !visible) {
      document.documentElement.classList.remove("welcome-loading");
      return;
    }
    const dismiss = () => {
      document.documentElement.classList.remove("welcome-loading");
      setVisible(false);
    };
    const timeout = window.setTimeout(dismiss, welcomeText.length * revealDelayMs + holdMs);
    window.addEventListener("keydown", dismiss, { once: true });
    window.addEventListener("pointerdown", dismiss, { once: true });
    window.addEventListener("wheel", dismiss, { once: true, passive: true });
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("wheel", dismiss);
    };
  }, [reducedMotion, visible]);

  if (!visible || reducedMotion) return null;
  return (
    <div className="welcome-intro" aria-hidden="true">
      <EncryptedText
        text={welcomeText}
        revealDelayMs={revealDelayMs}
        flipDelayMs={52}
        encryptedClassName="welcome-scrambled"
      />
    </div>
  );
}

const host = document.getElementById("welcome-intro");
if (host) createRoot(host).render(<WelcomeIntro />);
