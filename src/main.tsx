import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "motion/react";
import { BrowserRouter } from "react-router-dom";
import SiteBoot from "./SiteBoot";
import { ThemeProvider } from "./ThemeProvider";
import "./styles.css";
import "./motion.css";
import "./editorialGallery.css";
import "./theme.css";
import "./trackingSection.css";
import "./pages.css";
import "./blackTheme.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <SiteBoot />
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  </React.StrictMode>,
);
