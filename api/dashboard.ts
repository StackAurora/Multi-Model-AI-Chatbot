import type { VercelRequest, VercelResponse } from "@vercel/node";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Get total events count
    const totalEvents = await prisma.event.count();

    // Get total sessions
    const totalSessions = await prisma.session.count();

    // Get events by type
    const eventsByType = await prisma.event.groupBy({
      by: ["eventType"],
      _count: true,
    });

    // Get events in last 24 hours
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const recentEvents = await prisma.event.count({
      where: {
        timestamp: {
          gte: yesterday,
        },
      },
    });

    // Get unique sessions in last 24 hours
    const recentSessions = await prisma.event.findMany({
      where: {
        timestamp: {
          gte: yesterday,
        },
      },
      distinct: ["sessionId"],
    });

    // Get events by provider for last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const providerEvents = await prisma.event.findMany({
      where: {
        provider: { not: null },
        timestamp: {
          gte: sevenDaysAgo,
        },
      },
      select: {
        provider: true,
        success: true,
        duration: true,
        timestamp: true,
      },
    });

    // Calculate provider statistics
    const providerStats: Record<string, any> = {};

    providerEvents.forEach((event) => {
      if (!event.provider) return;

      if (!providerStats[event.provider]) {
        providerStats[event.provider] = {
          totalCalls: 0,
          successCount: 0,
          totalDuration: 0,
        };
      }

      providerStats[event.provider].totalCalls++;
      if (event.success) {
        providerStats[event.provider].successCount++;
      }
      if (event.duration) {
        providerStats[event.provider].totalDuration += event.duration;
      }
    });

    // Format provider stats
    const formattedProviderStats = Object.entries(providerStats).map(
      ([provider, stats]) => ({
        provider,
        totalCalls: stats.totalCalls,
        successRate: (stats.successCount / stats.totalCalls) * 100,
        avgDuration:
          stats.totalCalls > 0
            ? Math.round(stats.totalDuration / stats.totalCalls)
            : 0,
      })
    );

    // Get events grouped by day for trends
    const hourlyEvents = await prisma.event.findMany({
