import type { Metadata } from "next";
import { weatherNames } from "@/skyline/dublin";
import { Skyline } from "@/skyline/skyline";
import "@/skyline/skyline.css";
import "@/skyline/page.css";
import styles from "./page.module.css";

const tagline = "I build software that’s easy to use and easy to change.";

const summary = {
  title: "Stephen Darcy · Senior Software Engineer",
  description: `I’m Stephen Darcy, a senior software engineer in Dublin. ${tagline}`,
};

const skyline = {
  url: "/dublin.jpg",
  width: 1200,
  height: 630,
  alt: "Stephen Darcy, senior software engineer. A Luas passes the Dublin skyline at sunset.",
};

export const metadata: Metadata = {
  ...summary,
  alternates: { canonical: "/" },
  openGraph: {
    ...summary,
    url: "/",
    siteName: "Stephen Darcy",
    type: "website",
    locale: "en_IE",
    images: [skyline],
  },
  twitter: { ...summary, card: "summary_large_image", images: [skyline] },
};

function AboutCopy() {
  return (
    <>
      <p>
        I work on everything from user interfaces to APIs. I’m particularly interested in how teams test
        software and decide when it’s ready to ship.
      </p>
      <p>I also enjoy sea fishing, gaming and cooking.</p>
    </>
  );
}

export default function Home() {
  // The chosen public contact address is part of the static export when configured.
  const contact = process.env.PORTFOLIO_CONTACT_EMAIL?.trim() ?? "";
  const email = /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(contact) ? contact : null;
  return (
    <Skyline>
      <div id="darcy-city">
        <div className="sketch">
          <canvas id="city-scene" role="img" aria-label="Illustrated Dublin skyline and Luas"></canvas>
          <canvas id="city-clouds" aria-hidden="true"></canvas>
          <div className="flock" aria-hidden="true" hidden>
            {[0, 1, 2, 3, 4].map((position) => (
              <svg key={position} viewBox="-16 -8 32 17" aria-hidden="true">
                <path fill="currentColor" d="M-14-4Q-6-6 0 3Q8-5 15-3Q6-2 0 6Q-8-3-14-4Z" />
              </svg>
            ))}
          </div>
        </div>
        <header>
          <span className="mark" aria-hidden="true">
            sd.
          </span>
          <nav aria-label="Portfolio">
            <a
              id="work-link"
              href="https://github.com/StephenDarcy"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Work on GitHub (opens in a new tab)"
            >
              Work
              <svg
                viewBox="0 0 16 16"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 13 13 3M4 3h9v9" />
              </svg>
            </a>
            <button type="button" data-section="about" aria-expanded="false" aria-controls="city-story">
              About
            </button>
            <button type="button" data-section="contact" aria-expanded="false" aria-controls="city-story">
              Contact
            </button>
          </nav>
        </header>
        <div className="front">
          <p className="tag">Senior software engineer</p>
          <h1>
            Stephen <i>Darcy.</i>
          </h1>
          <p className="intro">{tagline}</p>
        </div>
        <section className="story" id="city-story" aria-label="Portfolio" hidden>
          <button type="button" className="cross" id="city-back" aria-label="Back to introduction">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M5 5l14 14m0-14L5 19" />
            </svg>
          </button>
          <div data-article="about" hidden>
            <div className="tag">Dublin, Ireland</div>
            <h2>
              Stephen <i>Darcy</i>
            </h2>
            <AboutCopy />
          </div>
          <div data-article="contact" hidden>
            <div className="tag">Contact</div>
            <h2>Get in touch.</h2>
            <p>Have a role or project in mind? Drop me a line.</p>
            <div className="outlinks">
              {email && (
                <a href={"mailto:" + email}>
                  {email} <span aria-hidden="true">↗</span>
                </a>
              )}
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.linkedin.com/in/stephen-darcy-0871141b8/"
              >
                Connect on LinkedIn <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
        <noscript>
          <div className={styles.noScript}>
            <strong>Dublin, Ireland</strong>
            <AboutCopy />
            {email && <a href={"mailto:" + email}>{email}</a>}
            <a href="https://www.linkedin.com/in/stephen-darcy-0871141b8/">LinkedIn</a>
          </div>
        </noscript>
        <footer>
          <div className="actions">
            <a
              className="cta"
              id="city-work"
              href="https://github.com/StephenDarcy"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="My work on GitHub (opens in a new tab)"
            >
              <span className="full">My work on GitHub</span>
              <span className="short">GitHub</span>
              <svg
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.9"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 19 19 5M6 5h13v13" />
              </svg>
            </a>
            <div className="tools" role="group" aria-label="City controls">
              <button type="button" id="city-tram" aria-label="Run tram">
                <svg
                  data-icon="tram"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 2h8m-4 0v3M5 8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2ZM5 13h14M8 18l-3 4m11-4 3 4M7 20h10" />
                  <path d="M8.2 15.4h.3m7 0h.3" strokeWidth="2.1" />
                </svg>
                <svg
                  data-icon="pause"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  aria-hidden="true"
                  data-hide=""
                >
                  <path d="M8 5v14m8-14v14" />
                </svg>
                <svg data-icon="play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" data-hide="">
                  <path d="M6 4v16l14-8z" />
                </svg>
              </button>
              <button
                type="button"
                id="city-time"
                aria-expanded="false"
                aria-controls="city-tuner"
                aria-label="Change Dublin time and weather"
              >
                <span className="place">Dublin</span>
                <svg
                  className="weather-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <g data-symbol="clear" data-hide="">
                    <circle cx="12" cy="12" r="4.3" />
                    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 5l1.5 1.5M17.6 17.5l1.5 1.5M5 19l1.5-1.5M17.5 6.5 19 5" />
                  </g>
                  <g data-symbol="moon" data-hide="">
                    <path d="M20.9 14.6A9.2 9.2 0 0 1 9.4 3.1a9 9 0 1 0 11.5 11.5Z" />
                    <path d="M17 3v6m-3-3h6" />
                  </g>
                  <g data-symbol="partly" data-hide="">
                    <path d="M7 20a4 4 0 1 1 .8-7.9 5.2 5.2 0 0 1 10.1 1.2A3.4 3.4 0 1 1 18 20Z" />
                    <path d="M5 11a4.5 4.5 0 0 1 7-5M8 1v1M1.3 8h1m1-5 1 1m8-1 1-1" />
                  </g>
                  <g data-symbol="night" data-hide="">
                    <path d="M7 20a4 4 0 1 1 .8-7.9 5.2 5.2 0 0 1 10.1 1.2A3.4 3.4 0 1 1 18 20ZM5 11A6 6 0 0 1 9 2c-.3 3 2 5.1 5 5.1 M17 3h4m-2-2v4" />
                  </g>
                  <g data-symbol="overcast" data-hide="">
                    <path d="M7 18a4.6 4.6 0 0 1 0-9.2 6.4 6.4 0 0 1 12 1.4 4 4 0 0 1-1 7.8Z" />
                  </g>
                  <g data-symbol="wind" data-hide="">
                    <path d="M3 8h10a3 3 0 1 0-3-3m-8 7h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3" />
                  </g>
                  <g data-symbol="fog" data-hide="">
                    <path d="M5 10a4 4 0 0 1 4-5 5 5 0 0 1 9 2 3 3 0 0 1 3 3M2 13h16M6 17h16M2 21h14" />
                  </g>
                  <g data-symbol="snow" data-hide="">
                    <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.4l3-1.3.2-3.5M16.8 18.4l.2-3.5 3-1.3M4 13.6l3 1.3.2 3.5M16.8 5.6l.2 3.5 3 1.3" />
                  </g>
                  <g data-symbol="clock">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </g>
                  <g data-symbol="storm" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="m13 13-4 5h5l-3 4" />
                  </g>
                  <g data-symbol="rain" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="m9 15-2 5m7-5-2 5m7-5-2 5" />
                  </g>
                  <g data-symbol="drizzle" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="M8 16h.1m3.3 2.5h.1m4.2-2.5h.1" strokeWidth="2.6" />
                  </g>
                  <g data-symbol="hail" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="M8 16h.2M12 19h.2M16 16h.2M8 21h.2M16 21h.2" strokeWidth="2.6" />
                  </g>
                  <g data-symbol="sleet" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="m9 15-1 2m4 0-1 2m5-4v4m-2-2h4" />
                  </g>
                  <g data-symbol="downpour" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="m8 14-2 6m6-6-2 6m6-6-2 6m6-6-2 6" />
                  </g>
                  <g data-symbol="showers" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="m10 15-1 3m6-3-2 6m6-6-1 3" />
                  </g>
                  <g data-symbol="ice" data-hide="">
                    <path d="M5 13a4 4 0 0 1 1-7.3 6 6 0 0 1 11.4 1A3.6 3.6 0 0 1 19 13" />
                    <path d="m9 15-1 2m4 0-1 2m5-4v4m-2-2h4" />
                  </g>
                </svg>
                <span className="condition"></span>
                <span id="city-temperature" hidden></span>
                <span id="city-clock">--:--</span>
                <svg
                  className="chevron"
                  viewBox="0 0 16 16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="m3 10 5-5 5 5" />
                </svg>
              </button>
              <span id="city-status" role="status" className="sr"></span>
            </div>
          </div>
          <section className="tuner" id="city-tuner" aria-label="Adjust the scene" hidden>
            <div className="timeline">
              <output htmlFor="city-hour" className="clock">
                --:--
              </output>
              <div className="range">
                <input
                  id="city-hour"
                  aria-label="Dublin time"
                  type="range"
                  min="0"
                  max="1439"
                  step="1"
                  defaultValue="720"
                />
              </div>
              <div className="scene-picks" role="group" aria-label="Light presets">
                <button type="button" data-time="dawn" aria-pressed="false">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 17h20M6 21h12M6.5 17a5.5 5.5 0 0 1 11 0M12 3v5M3 9l2 2m14 0 2-2M9.5 5.5 12 3l2.5 2.5" />
                  </svg>
                  Dawn
                </button>
                <button type="button" data-time="day" aria-pressed="false">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="4.8" />
                    <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.4 2.4m11.2 11.2L20 20M4 20l2.4-2.4M17.6 6.4 20 4" />
                  </svg>
                  Day
                </button>
                <button type="button" data-time="dusk" aria-pressed="false">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 17h20M6 21h12M6.5 17a5.5 5.5 0 0 1 11 0M12 3v5M3 9l2 2m14 0 2-2M9.5 5.5 12 8l2.5-2.5" />
                  </svg>
                  Dusk
                </button>
                <button type="button" data-time="night" aria-pressed="false">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M21 14.5A9.2 9.2 0 0 1 9.5 3 9.2 9.2 0 1 0 21 14.5Z" />
                    <path d="M17 3v6m-3-3h6" />
                  </svg>
                  Night
                </button>
              </div>
              <button type="button" className="cross" id="city-done" aria-label="Close scene controls">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M5 5l14 14m0-14L5 19" />
                </svg>
              </button>
            </div>
            <div className="selection">
              <div className="forecast">
                <select id="city-condition" aria-label="Weather in the illustration" defaultValue="">
                  <option value="" disabled>
                    Weather
                  </option>
                  {Object.entries(weatherNames).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                <svg
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="m3 6 5 5 5-5" />
                </svg>
              </div>
              <button type="button" id="city-now" aria-label="Return to current Dublin time and weather">
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 11a9 9 0 1 1 2.7 7M3 4v7h7m2-4v5l3 2" />
                </svg>
                <span>
                  <span className="wide">Dublin </span>now
                </span>
              </button>
              <span className="selection-note"></span>
              <button type="button" id="city-motion" aria-label="Pause sky motion">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path data-motion="pause" d="M8 6v12M16 6v12" />
                  <path data-motion="play" fill="currentColor" stroke="none" d="M6 4v16l14-8z" data-hide="" />
                </svg>
                <span>Pause sky</span>
              </button>
            </div>
          </section>
          <div className="attribution">
            <span className="observation"></span>
            <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
              Open-Meteo
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Weather licence, CC BY 4.0"
            >
              CC BY 4.0
            </a>
          </div>
        </footer>
      </div>
    </Skyline>
  );
}
