import { useEffect, useState } from "react";
import ChatBotStart from "./Components/ChatBotStart";
import ChatBotApp from "./Components/ChatBotApp";
import BusinessInsights from "./Components/BusinessInsights";
import { v4 as uuidv4 } from "uuid";

interface Message {
  type: "prompt" | "response";
  text: string;
  timestamp: string;
}

interface Chat {
  id: string;
  displayId: string;
  messages: Message[];
}

const App = () => {
  const [currentView, setCurrentView] = useState<"start" | "chat" | "insights">(
    "start"
  );
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);

  useEffect(() => {
    const storedChats: Chat[] = JSON.parse(
      localStorage.getItem("chats") || "[]"
    );
    setChats(storedChats);

    if (storedChats.length > 0) {
      setActiveChat(storedChats[0].id);
    }
  }, []);

  const handleStartChat = () => {
    setCurrentView("chat");

    if (chats.length === 0) {
      createNewChat();
    }
  };

  const createNewChat = (initialMessage: string = "") => {
    const newChat: Chat = {
