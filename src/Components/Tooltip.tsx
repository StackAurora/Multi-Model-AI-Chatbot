import React, { useState, useRef, useEffect } from "react";
import "./Tooltip.css";

interface TooltipProps {
  text: string;
  children: React.ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

const Tooltip: React.FC<TooltipProps> = ({
  text,
  children,
  position = "top",
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [finalPosition, setFinalPosition] = useState(position);
  const [isFixed, setIsFixed] = useState(false);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getAdjustedPosition = () => {
    if (!wrapperRef.current) return position;

    const rect = wrapperRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Check available space in each direction
    const spaceTop = rect.top;
    const spaceBottom = viewportHeight - rect.bottom;
    const spaceLeft = rect.left;
    const spaceRight = viewportWidth - rect.right;

    // Estimate tooltip size (roughly)
    const tooltipWidth = text.length * 8 + 32; // Approximate width
    const tooltipHeight = 40; // Approximate height

    let adjustedPosition = position;

    // Adjust position if there's not enough space
    if (position === "top" && spaceTop < tooltipHeight + 10) {
      adjustedPosition = "bottom";
    } else if (position === "bottom" && spaceBottom < tooltipHeight + 10) {
      adjustedPosition = "top";
    } else if (position === "left" && spaceLeft < tooltipWidth + 10) {
      adjustedPosition = "right";
    } else if (position === "right" && spaceRight < tooltipWidth + 10) {
      adjustedPosition = "left";
    }

    return adjustedPosition;
  };

  const calculateFixedPosition = (pos: string) => {
    if (!wrapperRef.current) return {};

    const rect = wrapperRef.current.getBoundingClientRect();

    let style: React.CSSProperties = {};

    switch (pos) {
      case "top":
        style.top = `${rect.top}px`;
        style.left = `${rect.left + rect.width / 2}px`;
