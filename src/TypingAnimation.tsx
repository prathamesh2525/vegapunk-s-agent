// TypingAnimation.tsx
import { useEffect, useState } from "react";

interface TypingAnimationProps {
  text: string;
  delay?: number;
}

const TypingAnimation: React.FC<TypingAnimationProps> = ({ text, delay = 20 }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text[index]);
      index++;
      if (index === text.length) clearInterval(interval);
    }, delay);
    return () => clearInterval(interval);
  }, [text, delay]);

  return <span>{displayedText}</span>;
};

export default TypingAnimation;
