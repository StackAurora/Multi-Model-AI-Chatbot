import React, { useEffect, useRef, useState } from "react";
import "./ChatBotApp.css";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import type { Message, Chat } from "../App";
import { aiService } from "../services/aiService";
import { AIProvider, getAvailableProviders } from "../services/aiProviders";
import TypingIndicator from "./TypingIndicator";
import Tooltip from "./Tooltip";
import { useTypewriter } from "../hooks/useTypewriter";
import {
  BotMessageSquare,
  MessageCircleMore,
  MessageCirclePlus,
  XCircle,
  Menu,
  X,
  BarChart3,
} from "lucide-react";

interface ChatBotAppProps {
  chats: Chat[];
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  activeChat: string | null;
  setActiveChat: React.Dispatch<React.SetStateAction<string | null>>;
  onNewChat: (initialMessage?: string) => void;
  onNavigateToInsights: () => void;
}

interface EmojiData {
  native: string;
}

const ChatBotApp: React.FC<ChatBotAppProps> = ({
  chats,
  setChats,
  activeChat,
  setActiveChat,
  onNewChat,
  onNavigateToInsights,
}) => {
  const [inputValue, setInputValue] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [isChatListCollapsed, setIsChatListCollapsed] =
    useState<boolean>(false);
  const [selectedProvider, setSelectedProvider] = useState<
    AIProvider | undefined
  >(undefined);
  const [showProviderDropdown, setShowProviderDropdown] =
    useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const providerDropdownRef = useRef<HTMLDivElement>(null);
  const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { displayText: chatTitleText } = useTypewriter({
    text: "Chat with AI",
    speed: 100,
    delay: 500,
  });

  useEffect(() => {
    const activeChatObj = chats.find((chat) => chat.id === activeChat);
    setMessages(activeChatObj ? activeChatObj.messages : []);
  }, [activeChat, chats]);

  useEffect(() => {
    if (activeChat) {
      const storedMessages: Message[] = JSON.parse(
        localStorage.getItem(activeChat) || "[]"
      );
      setMessages(storedMessages);
    }
  }, [activeChat]);

  // Auto-dismiss error message after 7 seconds
  useEffect(() => {
    if (errorMessage) {
      // Clear any existing timeout
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
      
      // Set new timeout to dismiss error after 7 seconds
      errorTimeoutRef.current = setTimeout(() => {
        setErrorMessage("");
      }, 7000);
