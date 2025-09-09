import { useState } from "react";
import AnimatedSplash from "@/AnimatedSplash";
import HomePage from "@/scenes/homePage/index";

function App() {
  const [showSplash, setShowSplash] = useState(true);
  return (
    <div className="app bg-gray-20 min-h-screen overflow-hidden">
      {showSplash ? (
        <AnimatedSplash onFinish={() => setShowSplash(false)} />
      ) : (
        <HomePage />
      )}
    </div>
  );
}

export default App;
