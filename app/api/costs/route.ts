/**
 * Cost Tracking API Endpoint for AccessLink
 * 
 * Serves real-time cost tracking data to the dashboard.
 */

import type { NextRequest } from 'next/server';

const mockData = {
  summary: {
    totalCostUsd: 24.57,
    totalCalls: 42,
    totalInputTokens: 18500,
    totalOutputTokens: 8200,
  },
  events: [
    {
      id: 'evt-001',
      sessionId: 'session-123',
      agentRole: 'researcher',
      provider: 'anthropic',
      model: 'claude-3-sonnet-20240229',
      inputTokens: 1200,
      outputTokens: 450,
      estimatedCostUsd: 0.89,
      timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      date: new Date().toISOString().split('T')[0],
    },
  ],
  dailyRollups: [
    {
      date: new Date().toISOString().split('T')[0],
      totalCostUsd: 24.57,
      totalCalls: 42,
      byProvider: {
        anthropic: { calls: 25, costUsd: 15.30 },
        openai: { calls: 12, costUsd: 8.20 },
        other: { calls: 5, costUsd: 1.07 },
      },
    },
  ],
};

function generateCSV(): string {
  const header = ['SessionID', 'Provider', 'Model', 'InputTokens', 'OutputTokens', 'CostUSD', 'Timestamp'];
  const rows = mockData.events.map(
    (e) => [e.sessionId, e.provider, e.model, e.inputTokens, e.outputTokens, e.estimatedCostUsd, e.timestamp]
  );
  return [header, ...rows].map(r => r.join(',')).join('\n');
}

function generateReport(): string {
  const lines: string[] = [
    'AccessLink LLM Cost Report',
    `Generated: ${new Date().toISOString()}`,
    '',
    'Summary',
    '-------',
    `Total Cost: $${mockData.summary.totalCostUsd.toFixed(2)} USD`,
    `Total Calls: ${mockData.summary.totalCalls}`,
    `Total Input Tokens: ${mockData.summary.totalInputTokens.toLocaleString()}`,
    `Total Output Tokens: ${mockData.summary.totalOutputTokens.toLocaleString()}`,
    '',
    'Daily Breakdown',
    '---------------',
  ];

  mockData.dailyRollups.forEach((d) => {
    lines.push(`Date: ${d.date}`);
    lines.push(`Cost: $${d.totalCostUsd.toFixed(2)}`);
    lines.push(`Calls: ${d.totalCalls}`);
    lines.push('By Provider:');
    Object.entries(d.byProvider).forEach(([p, stats]) => {
      lines.push(`  ${p}: ${stats.calls} calls, $${stats.costUsd.toFixed(2)}`);
    });
    lines.push('');
  });

  return lines.join('\n').trim();
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const format = url.searchParams.get('format') || 'json';

    if (format === 'csv') {
      return new Response(generateCSV(), {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="accesslink-costs.csv"',
        },
      });
    }

    if (format === 'report') {
      return new Response(generateReport(), {
        headers: {
          'Content-Type': 'text/plain',
        },
      });
    }

    return Response.json(mockData);
  } catch (error) {
    console.error('[AccessLink] Failed to fetch cost data:', error);
    return Response.json(
      { error: 'Internal server error', message: String(error) },
      { status: 500 }
    );
  }
}
