// src/App.tsx

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AnimatedSplash from "@/AnimatedSplash";
import HomePage from "@/scenes/homePage";

const CHAT_STORAGE_KEY = "nlp_sql_chat_history";
const HAS_VISITED_KEY = "hasVisitedBefore";
const APPROVED_STORAGE_KEY = "nlp_sql_approved_queries";


function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [approvedQueries, setApprovedQueries] = useState(() => {
    const saved = localStorage.getItem(APPROVED_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  // Save approved queries
  useEffect(() => {
    localStorage.setItem(APPROVED_STORAGE_KEY, JSON.stringify(approvedQueries));
  }, [approvedQueries]);


  // Handle splash duration based on first-time visit
  useEffect(() => {
    const hasVisited = localStorage.getItem(HAS_VISITED_KEY);
    const splashDuration = hasVisited ? 1500 : 3000;

    const timer = setTimeout(() => {
      setShowSplash(false);
      if (!hasVisited) {
        localStorage.setItem(HAS_VISITED_KEY, "true");
      }
    }, splashDuration);

    return () => clearTimeout(timer);
  }, []);

  // Save chat history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatHistory));
  }, [chatHistory]);

  return (
    <div className="app bg-gray-900 text-white min-h-screen overflow-hidden font-sans">
      <AnimatePresence mode="wait">
        {showSplash ? (
          <motion.div
            key="splash"
            className="min-h-screen bg-gray-900" // Ensures background stays dark
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <AnimatedSplash onFinish={() => setShowSplash(false)} />
          </motion.div>
        ) : (
          <motion.div
            key="home"
            className="min-h-screen bg-gray-900" // Match splash background
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <HomePage
              chatHistory={chatHistory}
              setChatHistory={setChatHistory}
              approvedQueries={approvedQueries}
              setApprovedQueries={setApprovedQueries}
            />

          </motion.div>
        )}
      </AnimatePresence>
    </div>

  );
}

export default App;
