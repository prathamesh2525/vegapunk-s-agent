// HomePage.tsx
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HText from "@/shared/HText";
import TypingAnimation from "../../TypingAnimation";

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

const darkGradientBg =
  "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-gray-800 to-black";
const darkGlassBg = "bg-gray-900/70 backdrop-blur-lg border border-gray-700";

// --- Accept chatHistory/setChatHistory as props ---
interface HomePageProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const HomePage: React.FC<HomePageProps> = ({ chatHistory, setChatHistory }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const [input, setInput] = useState("");
  const [approvedQueries, setApprovedQueries] = useState<ApprovedQuery[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [reviewMode, setReviewMode] = useState<number | null>(null);
  const [editSQL, setEditSQL] = useState("");

  // --- Sync messages with chatHistory prop ---
  useEffect(() => {
    if (chatHistory.length > 0) {
      setMessages(chatHistory);
    }
  }, []); // 👈 Only on mount


  // --- Update parent chatHistory whenever messages change ---
  useEffect(() => {
    if (messages.length === 1 && messages[0].text === initialMessages[0].text) return;
    setChatHistory(messages);
  }, [messages]);


  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, reviewMode]);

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
    }, 1000);
    setInput("");
  };

  const handleReview = (idx: number) => {
    setReviewMode(idx);
    setEditSQL(messages[idx].sql || "");
  };

  const handleApprove = () => {
    if (reviewMode === null) return;
    const msg = messages[reviewMode];
    setApprovedQueries((prev) => [...prev, { nl: msg.text, sql: editSQL }]);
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

  // --- Reset both local messages and parent chatHistory ---
  const handleReset = () => {
    setMessages(initialMessages);
    setChatHistory(initialMessages);
    setReviewMode(null);
    setEditSQL("");
  };


  // ...rest of your component unchanged...

  return (
    <section
      className={`w-full py-10 md:py-20 min-h-screen flex flex-col items-center justify-center ${darkGradientBg} relative px-4 overflow-hidden`}
    >

      {/* Chat Container */}
      <motion.div
  id="chatbox"
  className={`w-full max-w-screen-md h-[600px] ${darkGlassBg} rounded-3xl shadow-2xl flex flex-col relative z-10 px-6 py-6 pt-5 sm:px-8 sm:py-8 md:px-10 md:py-10`} 
  initial={{ scale: 0.95, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
  transition={{ duration: 0.6, ease: "easeOut" }}
  layout
>
        {/* Header */}
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
        >
          <HText>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 font-extrabold text-xl sm:text-2xl md:text-3xl text-center block drop-shadow-lg">
              NLP to SQL Multi-Agent Chat
            </span>
          </HText>
        </motion.div>

        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-5 mb-2 gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            className="text-xs px-3 py-1 rounded bg-gray-800 text-blue-300 hover:bg-gray-700 transition shadow w-max"
            onClick={handleReset}
          >
            🔄 Reset Context
          </motion.button>
          <span className="text-xs text-gray-400 text-center animate-pulse">
            Hackathon Demo ✨
          </span>
        </div>
        {/* Chat Messages */}
  <div className="flex-1 overflow-y-auto mb-4 max-h-full scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900 pt-5">
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ x: msg.sender === "user" ? 50 : -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={`mb-4 flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className={`px-4 py-3 rounded-xl text-sm sm:text-base font-medium break-words max-w-[90%] sm:max-w-[80%] transition-all duration-300 shadow-xl ${msg.sender === "user"
                    ? "bg-gradient-to-r from-blue-700 to-purple-700 text-white"
                    : msg.sender === "human"
                      ? "bg-gradient-to-r from-green-900 to-blue-900 text-green-200 border border-green-700"
                      : msg.text.startsWith("👋 Welcome!")
                        ? "bg-gradient-to-r from-blue-900 to-blue-700 text-blue-200 border border-blue-500"
                        : "bg-gradient-to-r from-gray-800 to-gray-700 text-blue-200"
                    }`}
                >
                  <TypingAnimation text={msg.text} delay={15} />
                  {msg.sql && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.4 }}
                      className="mt-2 text-xs font-mono text-blue-300 bg-gray-900 rounded p-2 shadow-inner"
                    >
                      <span className="font-bold">SQL:</span> {msg.sql}
                      {!msg.approved && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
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

        {/* Review/Edit Block */}
        <AnimatePresence>
          {reviewMode !== null && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              className="mb-4 p-4 rounded-xl bg-green-900 border border-green-700 shadow-lg"
            >
              <div className="font-bold mb-2 text-green-200">Human Review & Edit SQL</div>
              <textarea
                className="w-full p-2 rounded border border-green-700 bg-gray-900 text-sm font-mono mb-2 text-green-200"
                rows={3}
                value={editSQL}
                onChange={handleEditSQL}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                className="px-4 py-2 rounded bg-green-700 text-white font-bold hover:bg-green-800 shadow"
                onClick={handleApprove}
              >
                ✅ Approve & Store
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Bar */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col sm:flex-row mt-2 gap-2"
        >
          <input
            className="flex-1 border border-gray-700 rounded-xl px-4 py-2 bg-gray-900 text-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-700 shadow-inner"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your business question..."
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-700 to-purple-700 text-white px-5 py-2 rounded-xl font-bold transition-transform duration-200 shadow-lg"
            onClick={handleSend}
          >
            {/* <span className="text-xl">📤</span> */}
            Send
          </motion.button>

        </motion.div>

        {/* Approved Queries Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6"
        >
          <div className="font-bold text-blue-300 mb-2">✅ Approved Queries</div>
          <div className="grid gap-2">
            {approvedQueries.map((q, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ scale: 1.03 }}
                className="p-3 rounded-lg bg-gray-900 border border-blue-900 shadow text-sm"
              >
                <div className="text-blue-200">
                  <span className="font-bold">NL:</span> {q.nl}
                </div>
                <div className="font-mono text-blue-300 whitespace-pre-wrap break-words">
                  <span className="font-bold">SQL:</span> {q.sql}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="text-center text-xs text-blue-400 mt-4">
          Powered by Multi-Agent AI & SQL Magic ✨
        </div>
      </motion.div>

      {/* Animated Floating Bubbles */}
      <motion.div
        className="absolute top-0 left-0 w-24 h-24 bg-blue-900 rounded-full opacity-20 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 40, 0] }}
        transition={{ repeat: Infinity, duration: 10 }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-32 h-32 bg-purple-900 rounded-full opacity-20 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, -30, 0] }}
        transition={{ repeat: Infinity, duration: 12 }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 w-20 h-20 bg-pink-800 rounded-full opacity-10 blur-3xl"
        animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 14 }}
      />
    </section>
  );
};

export default HomePage;

