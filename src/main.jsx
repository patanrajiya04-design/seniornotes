import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import Demo from "./Demo.jsx";
import "./styles.css";

// /?demo runs on sample data with no Firebase (used for the README screenshot)
createRoot(document.getElementById("root")).render(location.search === "?demo" ? <Demo /> : <App />);
