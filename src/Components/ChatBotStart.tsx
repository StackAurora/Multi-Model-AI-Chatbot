import React from "react";
import "./ChatBotStart.css";
import { useTypewriter } from "../hooks/useTypewriter";
import { BotMessageSquare } from "lucide-react";

interface ChatBotStartProps {
  onStartChat: () => void;
}

const ChatBotStart: React.FC<ChatBotStartProps> = ({ onStartChat }) => {
  const { displayText: typewriterText, isComplete } = useTypewriter({
    text: "> INITIALIZING CHAT AI MULTI MODEL SYSTEM...",
    speed: 70,
    delay: 500,
  });

  const { displayText: subtitleText } = useTypewriter({
    text: "Powered by Gemini, Groq, OpenRouter, Hugging Face & OpenAI",
    speed: 50,
    delay: 3500,
  });

  return (
    <div className="start-page">
      <div className="start-page-bg">
        <img src="/chatbot.svg" alt="Chatbot" className="bg-chatbot-icon" />
      </div>
      <div className="animated-icon-container">
