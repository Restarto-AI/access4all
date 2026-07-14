/**
 * Cost Tracking API Endpoint for AccessLink
 * 
 * Serves real-time cost tracking data to the dashboard.
 */

import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // In a real deployment, this would fetch from the ForgeOS monitoring service
    // For now, return mock data structure that demonstrates the API
    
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

    const url = new URL(request.url);
    const format = url.searchParams.get('format') || 'json';

    if (format === 'csv') {
      const csv = [
        'SessionID,Provider,Model,InputTokens,OutputTokens,CostUSD,Timestamp',
        mockData.events
          .map(
            (e) =>
              `${e.sessionId},${e.provider},${e.model},${e.inputTokens},${e.outputTokens},${e.estimatedCostUsd},${e.timestamp}`
          )
          .join('\n'),
      ].join('\n');

      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="accesslink-costs.csv"',
        },
      });
    }

    if (format === 'report') {
      const report = `
AccessLink LLM Cost Report
Generated: ${new Date().toISOString()}

Summary
-------
Total Cost: $${mockData.summary.totalCostUsd.toFixed(2)} USD
Total Calls: ${mockData.summary.totalCalls}
Total Input Tokens: ${mockData.summary.totalInputTokens.toLocaleString()}
Total Output Tokens: ${mockData.summary.totalOutputTokens.toLocaleString()}

Daily Breakdown
---------------
${mockData.dailyRollups
  .map(
    (d) => `
Date: ${d.date}
Cost: $${d.totalCostUsd.toFixed(2)}
Calls: ${d.totalCalls}

By Provider:
${Object.entries(d.byProvider)
  .map(([p, stats]) => `  ${p}: ${stats.calls} calls, $${stats.costUsd.toFixed(2)}`)
  .join('\n')}
`
  )
  .join('\n')}
      `.trim();

      return new Response(report, {
        headers: {
          'Content-Type': 'text/plain',
        },
      });
    }

    // Default: JSON
    return Response.json(mockData);
  } catch (error) {
    console.error('[AccessLink] Failed to fetch cost data:', error);
    return Response.json(
      { error: 'Internal server error', message: String(error) },
      { status: 500 }
    );
  }
}
