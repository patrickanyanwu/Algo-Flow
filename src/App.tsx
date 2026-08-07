import { Navigate, Route, Routes } from "react-router-dom";
import { GraphWorkbenchPage } from "./pages/GraphWorkbenchPage/GraphWorkbenchPage";
import { LandingPage } from "./pages/LandingPage/LandingPage";
import { VisualizerPage } from "./pages/VisualizerPage/VisualizerPage";
import { ThemeProvider } from "./context/ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/visualiser/grid" element={<VisualizerPage />} />
        <Route path="/visualiser/graph" element={<GraphWorkbenchPage />} />
        <Route
          path="/visualizer"
          element={<Navigate to="/visualiser/grid" replace />}
        />
        <Route
          path="/graph"
          element={<Navigate to="/visualiser/graph" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
