import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  Users,
  Activity,
  Database,
  TrendingUp,
  Clock,
  Zap,
  CheckCircle,
  XCircle,
  BarChart3,
  AlertTriangle,
  Gauge,
  Timer,
} from "lucide-react";
import "./BusinessInsights.css";

interface UsageStats {
  totalEvents: number;
  totalSessions: number;
  eventsByType: { eventType: string; _count: number }[];
  recentEvents: number;
  recentSessions: number;
}

interface ProviderData {
  provider: string;
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  successRate: number;
  avgDuration: number;
  timestamps: string[];
}

interface InsightsData {
  providerStats: {
    provider: string;
    totalCalls: number;
    successRate: number;
    avgDuration: number;
  }[];
  dailyEvents: Record<string, number>;
}

interface TimeAndTrendsData {
  hourlyActivity: Record<string, number>;
  dailyEvents: Record<string, number>;
  peakHour: string;
}

interface UserEngagementData {
  avgEventsPerSession: number;
  avgSessionDuration: number;
  totalConversations: number;
}

interface ErrorMonitoringData {
  totalErrors: number;
  errorsByProvider: Record<string, number>;
  successRate: number;
}

interface PerformanceData {
  fastRequests: number;
  normalRequests: number;
  slowRequests: number;
  minDuration: number;
  maxDuration: number;
  medianDuration: number;
}

interface BusinessInsightsProps {
  onBack: () => void;
}

const BusinessInsights: React.FC<BusinessInsightsProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [insightsData, setInsightsData] = useState<InsightsData | null>(null);
  const [providerData, setProviderData] = useState<ProviderData[]>([]);
  const [timeAndTrends, setTimeAndTrends] = useState<TimeAndTrendsData | null>(
    null
  );
  const [userEngagement, setUserEngagement] =
    useState<UserEngagementData | null>(null);
  const [errorMonitoring, setErrorMonitoring] =
    useState<ErrorMonitoringData | null>(null);
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    // In development, skip API call and show empty state
    if (import.meta.env.DEV) {
      console.log(
        "📊 Business Insights: Running in dev mode - API not available"
      );
      setLoading(false);
      return;
    }

    try {
      // Use single dashboard endpoint for better performance
      const dashboardRes = await fetch("/api/dashboard");

      if (!dashboardRes.ok) {
        throw new Error("Failed to fetch dashboard data");
      }

      const dashboard = await dashboardRes.json();

      // Set data from single response
      setUsageStats(dashboard.usage);
      setInsightsData(dashboard.insights);
      setProviderData(dashboard.providers || []);
      setTimeAndTrends(dashboard.timeAndTrends);
      setUserEngagement(dashboard.userEngagement);
      setErrorMonitoring(dashboard.errorMonitoring);
      setPerformance(dashboard.performance);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStorageUsage = () => {
    let totalSize = 0;
    for (let key in localStorage) {
      if (Object.prototype.hasOwnProperty.call(localStorage, key)) {
        totalSize += localStorage[key].length;
      }
    }
    return (totalSize / 1024).toFixed(2); // KB
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "providers", label: "Provider Analytics", icon: MessageSquare },
    { id: "storage", label: "Storage & Performance", icon: Database },
    { id: "usage", label: "Usage Patterns", icon: TrendingUp },
    { id: "time-trends", label: "Time & Trends", icon: BarChart3 },
    { id: "engagement", label: "User Engagement", icon: Users },
    { id: "errors", label: "Error Monitoring", icon: AlertTriangle },
    { id: "performance", label: "Performance", icon: Gauge },
  ];

  if (loading) {
    return (
      <div className="business-insights-container">
        <div className="loading-state">
          <Activity className="loading-icon" />
          <p>Loading analytics data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="business-insights-container">
      <div className="start-page-bg">
        <img src="/chatbot.svg" alt="Chatbot" className="bg-chatbot-icon" />
      </div>

      <div className="insights-header">
        <div className="header-content">
          <button onClick={onBack} className="back-btn">
            ← Back to Chat
          </button>
          <div className="header-title">
            <Database className="header-icon" />
            <div>
