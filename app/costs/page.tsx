/**
 * Cost Tracking Monitoring Page for AccessLink
 * 
 * Live dashboard showing real-time LLM cost tracking.
 */

'use client';

import { useEffect, useState } from 'react';

interface CostData {
  summary: {
    totalCostUsd: number;
    totalCalls: number;
    totalInputTokens: number;
    totalOutputTokens: number;
  };
  events: Array<{
    id: string;
    sessionId: string;
    agentRole: string;
    provider: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    timestamp: string;
  }>;
  dailyRollups: Array<{
    date: string;
    totalCostUsd: number;
    totalCalls: number;
    byProvider: Record<string, { calls: number; costUsd: number }>;
  }>;
}

export default function CostsPage() {
  const [data, setData] = useState<CostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/costs');
        if (!response.ok) throw new Error('Failed to fetch cost data');
        const json = await response.json();
        setData(json);
        setError(null);
      } catch (err) {
        setError(String(err));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Header */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '1.5rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', margin: 0, color: '#1f2937' }}>
            💰 AccessLink Cost Tracking
          </h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem', margin: 0 }}>
            Real-time LLM usage and cost monitoring
          </p>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
              Loading cost data...
            </div>
          ) : error ? (
            <div style={{ color: '#dc2626', backgroundColor: '#fee2e2', padding: '1rem', borderRadius: '0.5rem' }}>
              Error: {error}
            </div>
          ) : data ? (
            <>
              {/* Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb' }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Total Cost</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', marginTop: '0.5rem' }}>
                    ${data.summary.totalCostUsd.toFixed(2)}
                  </div>
                </div>
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb' }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Total Calls</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', marginTop: '0.5rem' }}>
                    {data.summary.totalCalls}
                  </div>
                </div>
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb' }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Avg Cost/Call</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', marginTop: '0.5rem' }}>
                    ${(data.summary.totalCostUsd / Math.max(data.summary.totalCalls, 1)).toFixed(3)}
                  </div>
                </div>
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb' }}>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Total Tokens</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', marginTop: '0.5rem' }}>
                    {(data.summary.totalInputTokens + data.summary.totalOutputTokens).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Daily Breakdown */}
              {data.dailyRollups.length > 0 && (
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb', marginBottom: '2rem' }}>
                  <h2 style={{ fontSize: '1.125rem', fontWeight: 'bold', margin: '0 0 1rem 0', color: '#1f2937' }}>
                    Daily Breakdown
                  </h2>
                  {data.dailyRollups.map((rollup) => (
                    <div key={rollup.date} style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', marginTop: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div style={{ fontWeight: '600', color: '#1f2937' }}>{rollup.date}</div>
                        <div style={{ color: '#0066cc', fontWeight: 'bold' }}>
                          ${rollup.totalCostUsd.toFixed(2)} ({rollup.totalCalls} calls)
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.5rem', marginTop: '0.5rem' }}>
                        {Object.entries(rollup.byProvider).map(([provider, stats]) => (
                          <div key={provider} style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                            <span style={{ textTransform: 'capitalize' }}>{provider}</span>: {stats.calls} calls, $
                            {stats.costUsd.toFixed(2)}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent Events */}
              {data.events.length > 0 && (
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb' }}>
                  <h2 style={{ fontSize: '1.125rem', fontWeight: 'bold', margin: '0 0 1rem 0', color: '#1f2937' }}>
                    Recent LLM Calls
                  </h2>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                          <th style={{ textAlign: 'left', padding: '0.75rem', color: '#6b7280', fontWeight: '600' }}>
                            Provider
                          </th>
                          <th style={{ textAlign: 'left', padding: '0.75rem', color: '#6b7280', fontWeight: '600' }}>
                            Model
                          </th>
                          <th style={{ textAlign: 'right', padding: '0.75rem', color: '#6b7280', fontWeight: '600' }}>
                            Input Tokens
                          </th>
                          <th style={{ textAlign: 'right', padding: '0.75rem', color: '#6b7280', fontWeight: '600' }}>
                            Output Tokens
                          </th>
                          <th style={{ textAlign: 'right', padding: '0.75rem', color: '#6b7280', fontWeight: '600' }}>
                            Cost
                          </th>
                          <th style={{ textAlign: 'left', padding: '0.75rem', color: '#6b7280', fontWeight: '600' }}>
                            Time
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.events.slice(0, 10).map((event) => (
                          <tr key={event.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                            <td style={{ padding: '0.75rem', textTransform: 'capitalize', color: '#1f2937' }}>
                              {event.provider}
                            </td>
                            <td style={{ padding: '0.75rem', color: '#1f2937' }}>
                              {event.model.split('/').pop()?.substring(0, 20)}
                            </td>
                            <td style={{ padding: '0.75rem', textAlign: 'right', color: '#1f2937' }}>
                              {event.inputTokens.toLocaleString()}
                            </td>
                            <td style={{ padding: '0.75rem', textAlign: 'right', color: '#1f2937' }}>
                              {event.outputTokens.toLocaleString()}
                            </td>
                            <td style={{ padding: '0.75rem', textAlign: 'right', color: '#0066cc', fontWeight: '600' }}>
                              ${event.estimatedCostUsd.toFixed(4)}
                            </td>
                            <td style={{ padding: '0.75rem', color: '#6b7280', fontSize: '0.75rem' }}>
                              {new Date(event.timestamp).toLocaleTimeString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #e5e7eb', padding: '1.5rem', backgroundColor: 'white', marginTop: '2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', color: '#6b7280', fontSize: '0.875rem' }}>
          <p>
            Cost tracking is automatically enabled for all LLM calls in AccessLink.
            Data is refreshed every 5 seconds.
          </p>
          <p style={{ marginTop: '0.5rem' }}>
            <strong>Export options:</strong>{' '}
            <a
              href="/api/costs?format=csv"
              style={{ color: '#0066cc', textDecoration: 'none' }}
              download="accesslink-costs.csv"
            >
              CSV
            </a>
            {' or '}
            <a
              href="/api/costs?format=report"
              style={{ color: '#0066cc', textDecoration: 'none' }}
              download="accesslink-costs.txt"
            >
              Report
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
