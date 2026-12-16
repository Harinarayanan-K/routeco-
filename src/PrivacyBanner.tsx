import { useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";
import type { PrivacyChoice } from "./privacyStorage";
import { email } from "./siteContent";
import "./privacyBanner.css";

export function PrivacySettingsButton() {
  const { openPrivacy } = useTheme();
  return (
    <button className="privacy-settings-button" type="button" onClick={openPrivacy}>
      Privacy preferences
    </button>
  );
}

export default function PrivacyBanner() {
  const { privacyChoice, privacyRequested, choosePrivacy } = useTheme();
  const accept = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (privacyRequested) accept.current?.focus({ preventScroll: true });
  }, [privacyRequested]);

  if (privacyChoice !== null && !privacyRequested) return null;

  function choose(choice: PrivacyChoice) {
    choosePrivacy(choice);
    const returnFocus = privacyRequested
      ? document.querySelector<HTMLElement>(".privacy-settings-button")
      : document.getElementById("main");
    returnFocus?.focus({ preventScroll: true });
  }

  return (
    <aside className="privacy-banner" aria-labelledby="privacy-banner-title" data-lenis-prevent>
      <div className="privacy-banner-copy">
        <h2 id="privacy-banner-title">Your privacy, your choice.</h2>
        <p>
          We use browser storage to remember your theme preference. We don’t use
          analytics or advertising cookies. You can accept this preference or keep
          it for this visit only.
        </p>
        <details className="privacy-banner-details">
          <summary>What we store</summary>
          <div>
            <p>
              Optional: your gray or black theme, saved on this device only after
              acceptance. Rejecting optional storage keeps the theme switch working
              for this visit without saving it for your next visit.
            </p>
            <p>
              We save your acceptance or rejection so we can respect your choice.
              These settings remain until you change them or clear this site’s
              browser data. Reopen Privacy preferences in the footer at any time.
            </p>
            <p>
              Enquiry forms prepare a message in your browser. Details are sent
              only when you send the message through your email app. For privacy
              questions, contact Routeco Shipping L.L.C. at <a href={`mailto:${email}`}>{email}</a>.
            </p>
            <p>
              Our automated chat uses service information locally. Chat messages
              stay in this tab and are cleared when you reload or start a new conversation.
            </p>
          </div>
        </details>
      </div>
      <div className="privacy-banner-actions">
        <button ref={accept} type="button" onClick={() => choose("accepted")}>
          Accept
        </button>
        <button type="button" onClick={() => choose("rejected")}>
          Reject optional
        </button>
      </div>
    </aside>
  );
}
