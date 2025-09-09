import { SelectedPage } from "@/shared/types";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HText from "@/shared/HText";

// Use a direct internet image for the hero section
const chatbotImgUrl = "https://cdn.pixabay.com/photo/2023/03/01/10/44/chatbot-7826072_1280.png";

// Types for chat and approved queries
interface ChatMessage {
  sender: "user" | "bot" | "human";
  text: string;
  sql?: string;
  approved?: boolean;
}
interface ApprovedQuery {
  nl: string;
  sql: string;
}

const initialMessages: ChatMessage[] = [
  {
    sender: "bot",
    text: "👋 Welcome! Ask a business question in natural language, and I'll generate SQL for you.",
  },
];

const darkGradientBg = "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700";
const darkGlassBg = "bg-gray-900/80 backdrop-blur-lg";

const HomePage = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [approvedQueries, setApprovedQueries] = useState<ApprovedQuery[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [reviewMode, setReviewMode] = useState<number | null>(null);
  const [editSQL, setEditSQL] = useState("");

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, reviewMode]);

  // Send user message and mock bot response
  const handleSend = () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { sender: "user", text: input }]);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: `✨ SQL generated for: '${input}'`,
          sql: `SELECT * FROM table WHERE ... /* for: ${input} */`,
        },
      ]);
    }, 700);
    setInput("");
  };

  // Human review/approve/edit
  const handleReview = (idx: number) => {
    setReviewMode(idx);
    setEditSQL(messages[idx].sql || "");
  };
  const handleApprove = () => {
    if (reviewMode === null) return;
    const msg = messages[reviewMode];
    setApprovedQueries((prev) => [
      ...prev,
      { nl: msg.text, sql: editSQL },
    ]);
    setMessages((prev) =>
      prev.map((m, i) =>
        i === reviewMode ? { ...m, sql: editSQL, approved: true, sender: "human" } : m
      )
    );
    setReviewMode(null);
    setEditSQL("");
  };
  const handleEditSQL = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditSQL(e.target.value);
  };

  // Reset context
  const handleReset = () => {
    setMessages(initialMessages);
    setReviewMode(null);
    setEditSQL("");
  };

  return (
    <section className={`w-full py-20 min-h-screen flex flex-col items-center justify-center ${darkGradientBg} relative`}>
      {/* Chat Section */}
      <motion.div
        id="chatbox"
        className={`mx-auto w-full max-w-2xl ${darkGlassBg} rounded-3xl shadow-2xl p-10 border border-gray-700 flex flex-col relative z-10`}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
        >
          <HText>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 animate-gradient font-extrabold drop-shadow-lg">
              NLP to SQL Multi-Agent Chat
            </span>
          </HText>
        </motion.div>
        <div className="flex justify-between items-center mb-2 mt-2">
          <button
            className="text-xs px-3 py-1 rounded bg-gray-800 text-blue-300 hover:bg-gray-700 transition shadow"
            onClick={handleReset}
          >
            Reset Context
          </button>
          <span className="text-xs text-gray-400">Hackathon Demo ✨</span>
        </div>
        <div className="flex-1 overflow-y-auto mb-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900" style={{ maxHeight: "350px" }}>
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ x: msg.sender === "user" ? 100 : -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className={`mb-3 flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <motion.div
                  whileHover={msg.text.startsWith("👋 Welcome!") ? {} : { scale: 1.04 }}
                  initial={msg.text.startsWith("👋 Welcome!") ? { opacity: 0, y: -20 } : { opacity: 0 }}
                  animate={msg.text.startsWith("👋 Welcome!") ? { opacity: 1, y: 0, boxShadow: "0 0 40px 0 #3b82f6" } : { opacity: 1 }}
                  transition={msg.text.startsWith("👋 Welcome!") ? { duration: 1.2, type: "spring", bounce: 0.4 } : { duration: 0.3 }}
                  className={`px-5 py-3 rounded-xl shadow-lg text-lg font-medium transition-all duration-300 ${
                    msg.sender === "user"
                      ? "bg-gradient-to-r from-blue-700 to-purple-700 text-white animate-pulse"
                      : msg.sender === "human"
                      ? "bg-gradient-to-r from-green-900 to-blue-900 text-green-200 border border-green-700"
                      : msg.text.startsWith("👋 Welcome!")
                      ? "bg-gradient-to-r from-blue-900 to-blue-700 text-blue-200 border-2 border-blue-500 animate-fade-in"
                      : "bg-gradient-to-r from-gray-800 to-gray-700 text-blue-200"
                  }`}
                >
                  {msg.text}
                  {msg.sql && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      className="mt-2 text-xs font-mono text-blue-300 bg-gray-900 rounded p-2 shadow animate-fade-in"
                    >
                      <span className="font-bold">SQL:</span> {msg.sql}
                      {!msg.approved && (
                        <motion.button
                          whileHover={{ scale: 1.05, backgroundColor: "#166534" }}
                          className="ml-3 px-2 py-1 text-xs rounded bg-green-900 text-green-200 hover:bg-green-800 border border-green-700 shadow"
                          onClick={() => handleReview(idx)}
                        >
                          Review/Approve
                        </motion.button>
                      )}
                      {msg.approved && (
                        <span className="ml-2 text-green-400 font-bold">✔ Approved</span>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>
        {reviewMode !== null && (
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-4 p-4 rounded-xl bg-green-900 border border-green-700 shadow-lg"
          >
            <div className="font-bold mb-2 text-green-200">Human Review & Edit SQL</div>
            <textarea
              className="w-full p-2 rounded border border-green-700 bg-gray-900 text-sm font-mono mb-2 focus:ring-2 focus:ring-green-700 text-green-200"
              rows={3}
              value={editSQL}
              onChange={handleEditSQL}
            />
            <button
              className="px-4 py-2 rounded bg-green-700 text-white font-bold hover:bg-green-800 shadow"
              onClick={handleApprove}
            >
              Approve & Store
            </button>
          </motion.div>
        )}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex mt-2"
        >
          <input
            className="flex-1 border border-gray-700 rounded-l-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-700 text-lg bg-gray-900 text-blue-200 shadow"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your business question..."
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            autoFocus
          />
          <motion.button
            whileHover={{ scale: 1.08 }}
            className="bg-gradient-to-r from-blue-700 to-purple-700 text-white px-6 py-3 rounded-r-xl font-bold text-lg hover:scale-105 transition-transform duration-200 shadow-lg"
            onClick={handleSend}
          >
            Send
          </motion.button>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6"
        >
          <div className="font-bold text-blue-300 mb-2">Approved Queries & Definitions</div>
          <div className="grid gap-2">
            {approvedQueries.map((q, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ scale: 1.03 }}
                className="p-3 rounded-lg bg-gray-900 border border-blue-900 shadow"
              >
                <div className="text-sm text-blue-200"><span className="font-bold">NL:</span> {q.nl}</div>
                <div className="text-xs font-mono text-blue-300"><span className="font-bold">SQL:</span> {q.sql}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <div className="text-center text-xs text-blue-400 mt-4">Powered by Multi-Agent AI & SQL Magic ✨</div>
      </motion.div>
      {/* Animated background shapes */}
      <motion.div
        className="absolute top-0 left-0 w-32 h-32 bg-blue-900 rounded-full opacity-30 blur-2xl animate-pulse"
        animate={{ x: [0, 40, 0], y: [0, 40, 0] }}
        transition={{ repeat: Infinity, duration: 6 }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-40 h-40 bg-purple-900 rounded-full opacity-30 blur-2xl animate-pulse"
        animate={{ x: [0, -30, 0], y: [0, -30, 0] }}
        transition={{ repeat: Infinity, duration: 7 }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 w-24 h-24 bg-pink-900 rounded-full opacity-20 blur-2xl animate-pulse"
        animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 8 }}
      />
    </section>
  );
};

export default HomePage;
