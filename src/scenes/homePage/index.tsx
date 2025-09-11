// HomePage.tsx
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  result?: any[];
  showResult?: boolean;
}

const initialMessages: ChatMessage[] = [
  {
    sender: "bot",
    text: "👋 Welcome! Ask a business question in natural language, and I'll generate SQL for you.",
  },
];

const darkGradientBg =
  "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-950 via-gray-900 to-black";
const darkGlassBg = "bg-gray-900/70 backdrop-blur-lg border border-gray-700";

interface HomePageProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  approvedQueries: ApprovedQuery[];
  setApprovedQueries: React.Dispatch<React.SetStateAction<ApprovedQuery[]>>;
}

const mockQueryResult = (sql: string) => {
  return [
    { id: 1, name: "Alice", sales: 1200 },
    { id: 2, name: "Bob", sales: 980 },
    { id: 3, name: "Charlie", sales: 1430 },
  ];
};

const HomePage: React.FC<HomePageProps> = ({
  chatHistory,
  setChatHistory,
  approvedQueries,
  setApprovedQueries,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [reviewMode, setReviewMode] = useState<number | null>(null);
  const [editSQL, setEditSQL] = useState("");

  useEffect(() => {
    if (chatHistory.length > 0) {
      setMessages(chatHistory);
    }
  }, []);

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

  const handleReset = () => {
    setMessages(initialMessages);
    setChatHistory(initialMessages);
    setReviewMode(null);
    setEditSQL("");
  };

  const handleToggleResult = (index: number) => {
    setApprovedQueries((prev) =>
      prev.map((q, i) => {
        if (i === index) {
          const newShow = !q.showResult;
          return {
            ...q,
            showResult: newShow,
            result: newShow && !q.result ? mockQueryResult(q.sql) : q.result,
          };
        }
        return q;
      })
    );
  };

  return (
    <section
      className={`w-full min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden ${darkGradientBg}`}
    >
      {/* Section Heading */}
      <motion.h1
        initial={{ scale: 0.85, opacity: 0, rotateX: 75 }}
        animate={{ scale: 1, opacity: 1, rotateX: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="relative text-3xl md:text-4xl font-extrabold text-center mb-8 
             bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 
             bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(147,51,234,0.6)]"
      >
        <motion.span
          initial={{ backgroundPosition: "200% center" }}
          animate={{ backgroundPosition: "-200% center" }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 
               bg-[length:400%_400%] bg-clip-text text-transparent inline-block"
        >
          Chat Playground
        </motion.span>

        {/* Subtle glowing pulse */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.1, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 mx-auto w-[105%] h-[105%] rounded-full 
               bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-20 blur-2xl"
        />
      </motion.h1>





      <div className="w-full max-w-screen-xl flex flex-col md:flex-row gap-6 relative z-10 items-stretch">
        {/* LEFT HALF - Chat */}
        <motion.div
          id="chatbox"
          className={`flex-1 h-[600px] ${darkGlassBg} rounded-3xl shadow-2xl flex flex-col px-6 py-6 sm:px-8 md:px-10`}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          layout
        >
          {/* Header Actions */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-2 gap-3">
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
          <div className="flex-1 overflow-y-auto mb-4 max-h-full chat-scroll pt-3 pr-5">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ x: msg.sender === "user" ? 50 : -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className={`mb-4 flex ${msg.sender === "user" ? "justify-end" : "justify-start"
                    }`}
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
              Send
            </motion.button>
          </motion.div>

          <div className="text-center text-xs text-blue-400 mt-4">
            Powered by Multi-Agent AI & SQL Magic ✨
          </div>
        </motion.div>

        {/* RIGHT HALF - Approved Queries */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`flex-1 h-[600px] ${darkGlassBg} rounded-3xl shadow-2xl p-6 overflow-y-auto`}
        >
          <div className="font-bold text-blue-300 mb-4">✅ Approved Queries</div>
          <div className="space-y-4">
            {approvedQueries.map((q, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ scale: 1.02 }}
                className="p-4 rounded-lg bg-gray-900 border border-blue-800 shadow"
              >
                <div className="text-blue-200">
                  <span className="font-bold">NL:</span> {q.nl}
                </div>
                <div className="font-mono text-blue-300 whitespace-pre-wrap break-words mt-1">
                  <span className="font-bold">SQL:</span> {q.sql}
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="mt-3 px-3 py-1 text-xs rounded bg-blue-800 text-white hover:bg-blue-700 transition shadow"
                  onClick={() => handleToggleResult(i)}
                >
                  {q.showResult ? "Hide Result" : "Show Result"}
                </motion.button>

                <AnimatePresence>
                  {q.showResult && q.result && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="mt-4 overflow-x-auto"
                    >
                      <table className="min-w-full text-sm text-left text-blue-200 border border-gray-700">
                        <thead className="bg-gray-800 text-blue-300">
                          <tr>
                            {Object.keys(q.result[0]).map((col, idx) => (
                              <th
                                key={idx}
                                className="px-3 py-2 border border-gray-700 font-semibold"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {q.result.map((row, rowIndex) => (
                            <tr key={rowIndex} className="even:bg-gray-800">
                              {Object.values(row).map((val, colIndex) => (
                                <td
                                  key={colIndex}
                                  className="px-3 py-2 border border-gray-800"
                                >
                                  {String(val)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Floating Orbs Background */}
      {[
        { size: 8, color: "#1D4ED8", dx: 40, dy: 30, duration: 12 },  
        { size: 10, color: "#6D28D9", dx: -50, dy: -40, duration: 15 },
        { size: 6, color: "#BE185D", dx: 30, dy: -30, duration: 18 },  
      ].map((orb, idx) => (
        <motion.div
          key={idx}
          className="absolute rounded-full opacity-20 blur-3xl"
          style={{
            width: `${orb.size}rem`,
            height: `${orb.size}rem`,
            backgroundColor: orb.color,
          }}
          animate={{ x: [0, orb.dx, 0], y: [0, orb.dy, 0] }}
          transition={{ repeat: Infinity, duration: orb.duration, ease: "easeInOut" }}
        />
      ))}
    </section>
  );
};

export default HomePage;
