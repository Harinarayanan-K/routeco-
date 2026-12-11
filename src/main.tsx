import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "motion/react";
import SiteBoot from "./SiteBoot";
import "./styles.css";
import "./motion.css";
import "./editorialGallery.css";
import "./theme.css";
import "./trackingSection.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <SiteBoot />
    </MotionConfig>
  </React.StrictMode>,
);
