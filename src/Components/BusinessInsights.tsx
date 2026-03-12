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
