/**
 * 🚀 AccessLink Cost Tracking Dashboard - HACKATHON EDITION
 * 
 * Live metrics dashboard showing:
 * - Total cost and wall clock time
 * - Tokens (input/output/total)
 * - Average latency, min/max
 * - Cost per 1M tokens
 * - Most expensive & slowest calls
 * 
 * Auto-refreshes every 5 seconds
 */

'use client';

import { useEffect, useState } from 'react';

interface CostData {
  summary: {
    totalCostUsd: number;
    totalCalls: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    totalTokens: number;
    averageRuntimeMs: number;
    totalRuntimeMs: number;
    minRuntimeMs: number | null;
    maxRuntimeMs: number | null;
    byProvider: Record<string, any>;
    byModel: Record<string, any>;
  };
  events: Array<{
    id: string;
    provider: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    runtimeMs?: number;
    purpose?: string;
    taskName?: string;
    timestamp: string;
  }>;
}

function MetricCard({
  emoji,
  label,
  value,
  unit,
  subtext,
}: {
  emoji: string;
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
}) {
  return (
    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '1.5rem' }}>{emoji}</span>
        <span style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '600' }}>{label}</span>
      </div>
      <div style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#0066cc' }}>
        {value}{unit && <span style={{ fontSize: '0.75rem', marginLeft: '0.25rem' }}>{unit}</span>}
      </div>
      {subtext && (
        <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.5rem' }}>
          {subtext}
        </div>
      )}
    </div>
  );
}

export default function CostsPage() {
  const [data, setData] = useState<CostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/costs');
        if (!response.ok) throw new Error('Failed to fetch');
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

  if (loading && !data) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#6b7280' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p>Loading cost metrics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', padding: '2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', backgroundColor: '#fee2e2', border: '1px solid #fecaca', borderRadius: '0.75rem', padding: '1.5rem', color: '#dc2626' }}>
          <p style={{ margin: 0 }}>⚠️ Error: {error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const summary = data.summary;
  const costPer1mTokens = summary.totalTokens > 0 ? (summary.totalCostUsd / summary.totalTokens) * 1_000_000 : 0;
  const costPerSecond = summary.totalRuntimeMs > 0 ? (summary.totalCostUsd / (summary.totalRuntimeMs / 1000)) : 0;
  const tokenEfficiency = summary.totalCalls > 0 ? Math.round(summary.totalTokens / summary.totalCalls) : 0;

  const sortedByPrice = [...data.events].sort((a, b) => b.estimatedCostUsd - a.estimatedCostUsd);
  const sortedByLatency = [...data.events].filter((e) => e.runtimeMs).sort((a, b) => (b.runtimeMs ?? 0) - (a.runtimeMs ?? 0));

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* HERO HEADER */}
      <div style={{ backgroundColor: 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)', padding: '3rem 2rem', color: 'white' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>
            💰 LLM Cost & Latency Monitor
          </h1>
          <p style={{ fontSize: '1.125rem', opacity: 0.9, margin: 0 }}>
            Hackathon Edition: Real-time metrics for AccessLink
          </p>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ padding: '2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          {/* PRIMARY METRICS - Cost & Wall Clock */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            <MetricCard 
              emoji="💰"
              label="Total Cost" 
              value={`$${summary.totalCostUsd.toFixed(2)}`}
              subtext={`${summary.totalCalls} calls • Avg: $${(summary.totalCostUsd / Math.max(summary.totalCalls, 1)).toFixed(4)}/call`}
            />
            <MetricCard 
              emoji="⏱️"
              label="Wall Clock Time" 
              value={`${(summary.totalRuntimeMs / 1000).toFixed(1)}s`}
              subtext={`Avg: ${summary.averageRuntimeMs.toFixed(0)}ms | Range: ${summary.minRuntimeMs?.toFixed(0) ?? '—'}–${summary.maxRuntimeMs?.toFixed(0) ?? '—'}ms`}
            />
            <MetricCard 
              emoji="📊"
              label="Token Count" 
              value={summary.totalTokens.toLocaleString()}
              subtext={`Input: ${summary.totalInputTokens.toLocaleString()} | Output: ${summary.totalOutputTokens.toLocaleString()}`}
            />
            <MetricCard 
              emoji="📞"
              label="Total Calls" 
              value={summary.totalCalls}
              subtext={`${tokenEfficiency} tokens/call • ${(summary.totalCalls / (summary.totalRuntimeMs / 1000)).toFixed(2)} calls/sec`}
            />
          </div>

          {/* EFFICIENCY METRICS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            <MetricCard 
              emoji="⚡"
              label="Cost per 1M Tokens" 
              value={`$${costPer1mTokens.toFixed(2)}`}
              subtext="Lower is better"
            />
            <MetricCard 
              emoji="🚀"
              label="Cost per Second" 
              value={`$${costPerSecond.toFixed(4)}`}
              subtext="Operational burn rate"
            />
            <MetricCard 
              emoji="🏃"
              label="Min Latency" 
              value={`${summary.minRuntimeMs?.toFixed(0) ?? '—'}`}
              unit="ms"
              subtext="Best performance"
            />
            <MetricCard 
              emoji="🐢"
              label="Max Latency" 
              value={`${summary.maxRuntimeMs?.toFixed(0) ?? '—'}`}
              unit="ms"
              subtext="Worst performance"
            />
          </div>

          {/* PROVIDER BREAKDOWN */}
          {Object.keys(summary.byProvider).length > 0 && (
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 1.5rem 0', color: '#1f2937' }}>
                📡 By Provider
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Provider</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Calls</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Tokens</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Cost</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Avg Latency</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Cost/Call</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(summary.byProvider).map(([provider, detail]: any) => (
                      <tr key={provider} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '1rem', fontSize: '0.875rem', fontWeight: '600', color: '#1f2937', textTransform: 'capitalize' }}>
                          {provider}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: '#1f2937' }}>
                          {detail.callCount}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: '#1f2937' }}>
                          {((detail.inputTokens || 0) + (detail.outputTokens || 0)).toLocaleString()}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 'bold', color: '#dc2626' }}>
                          ${detail.totalCostUsd.toFixed(2)}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: '#1f2937' }}>
                          {(detail.avgRuntimeMs || 0).toFixed(0)}ms
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#0066cc' }}>
                          ${detail.avgCostPerCall.toFixed(4)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MOST EXPENSIVE CALLS */}
          {sortedByPrice.length > 0 && (
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 1.5rem 0', color: '#1f2937' }}>
                💸 Most Expensive Calls
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Model</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Tokens</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>💰 Cost</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>⏱️ Latency</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Purpose</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedByPrice.slice(0, 5).map((event) => (
                      <tr key={event.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#1f2937' }}>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem', textTransform: 'capitalize' }}>
                            {event.provider}
                          </div>
                          <strong>{event.model.split('/').pop()?.substring(0, 30)}</strong>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: '#1f2937' }}>
                          {event.inputTokens}/{event.outputTokens}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 'bold', color: '#dc2626' }}>
                          ${event.estimatedCostUsd.toFixed(4)}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 'bold', color: '#0066cc' }}>
                          {event.runtimeMs?.toFixed(0) ?? '—'}ms
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.75rem', color: '#6b7280' }}>
                          {event.purpose || event.taskName || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SLOWEST CALLS */}
          {sortedByLatency.length > 0 && (
            <div style={{ backgroundColor: 'white', borderRadius: '0.75rem', padding: '2rem', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 1.5rem 0', color: '#1f2937' }}>
                🐢 Slowest Calls
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Model</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>⏱️ Latency</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Tokens</th>
                      <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>💰 Cost</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#6b7280' }}>Purpose</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedByLatency.slice(0, 5).map((event) => (
                      <tr key={event.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#1f2937' }}>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem', textTransform: 'capitalize' }}>
                            {event.provider}
                          </div>
                          <strong>{event.model.split('/').pop()?.substring(0, 30)}</strong>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '1rem', fontWeight: 'bold', color: '#dc2626' }}>
                          {event.runtimeMs?.toFixed(0) ?? '—'}ms
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: '#1f2937' }}>
                          {event.inputTokens + event.outputTokens}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 'bold', color: '#0066cc' }}>
                          ${event.estimatedCostUsd.toFixed(4)}
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.75rem', color: '#6b7280' }}>
                          {event.purpose || event.taskName || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ backgroundColor: 'white', borderTop: '1px solid #e5e7eb', padding: '2rem' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', textAlign: 'center', color: '#6b7280', fontSize: '0.875rem' }}>
          <p style={{ margin: 0, marginBottom: '0.5rem' }}>
            ⚡ Live metrics • Auto-refresh every 5 seconds • Powered by ForgeOS LLM Cost Tracker
          </p>
          <p style={{ margin: 0 }}>
            💡 Built for Hackathon: Track costs, wall clock time, and token efficiency in real-time
          </p>
        </div>
      </div>
    </div>
  );
}
