import { useState, useEffect } from 'react';
import { api } from '../services/api';
import Icon from '../components/Icon';

const INTENT_COLORS = {
  course_query: 'from-brand-500 to-brand-600',
  policy_query: 'from-amber-500 to-orange-500',
  booking: 'from-emerald-500 to-teal-500',
  academic_plan: 'from-violet-500 to-purple-500',
  feedback: 'from-pink-500 to-rose-500',
  general: 'from-ink-400 to-ink-500',
};

const INTENT_LABELS = {
  course_query: 'Course Query',
  policy_query: 'Policy Query',
  booking: 'Booking',
  academic_plan: 'Academic Plan',
  feedback: 'Feedback',
  general: 'General',
};

function StatCard({ label, value, icon, iconBg, accent, sublabel }) {
  return (
    <div className="card p-5 relative overflow-hidden">
      <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-10 ${accent}`} />
      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
            <Icon name={icon} className="w-5 h-5" strokeWidth={2} />
          </div>
        </div>
        <p className="text-3xl font-bold text-ink-800 leading-none">{value}</p>
        <p className="text-sm text-ink-500 mt-1.5">{label}</p>
        {sublabel && <p className="text-[11px] text-ink-400 mt-0.5">{sublabel}</p>}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return <div className="card p-5 h-32 shimmer-bg animate-shimmer" />;
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchStats = async () => {
    try {
      const data = await api.getDashboard();
      setStats(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <div className="card p-6 text-center">
          <p className="text-rose-600 font-medium">Failed to load dashboard</p>
          <p className="text-sm text-ink-500 mt-1">{error}</p>
          <button onClick={fetchStats} className="btn-primary mt-4">Retry</button>
        </div>
      </div>
    );
  }

  const totalSentiment =
    (stats.sentimentBreakdown?.positive || 0) +
    (stats.sentimentBreakdown?.neutral || 0) +
    (stats.sentimentBreakdown?.negative || 0);

  const maxIntentCount = Math.max(...(stats.topQueries?.map((q) => q.count) || [1]), 1);

  return (
    <div className="max-w-7xl mx-auto p-6 animate-fade-in">
      <header className="mb-6 flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text leading-tight">Analytics Dashboard</h1>
          <p className="text-ink-500 text-sm mt-1.5 flex items-center gap-2">
            Real-time chatbot intelligence
            {lastUpdated && (
              <span className="text-[11px] text-ink-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse-subtle" />
                Updated {lastUpdated.toLocaleTimeString()} · auto every 10s
              </span>
            )}
          </p>
        </div>
        <button onClick={fetchStats} className="btn-ghost flex items-center gap-1.5">
          <Icon name="refresh" className="w-4 h-4" />
          Refresh
        </button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Total Chat Sessions"
          value={stats.totalChats}
          icon="chat"
          iconBg="bg-brand-50 text-brand-600"
          accent="bg-brand-500"
          sublabel="Unique conversations"
        />
        <StatCard
          label="Total Interactions"
          value={stats.totalInteractions}
          icon="trending"
          iconBg="bg-emerald-50 text-emerald-600"
          accent="bg-emerald-500"
          sublabel="Messages processed"
        />
        <StatCard
          label="Appointments Booked"
          value={stats.totalBookings}
          icon="calendar"
          iconBg="bg-amber-50 text-amber-600"
          accent="bg-amber-500"
          sublabel="Confirmed bookings"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
                <Icon name="trending" className="w-4 h-4 text-brand-600" />
              </div>
              <h2 className="font-semibold text-ink-800">Top Query Intents</h2>
            </div>
            <span className="text-xs text-ink-400">{stats.topQueries?.length || 0} categories</span>
          </div>
          {stats.topQueries?.length ? (
            <ul className="space-y-3.5">
              {stats.topQueries.map((item) => {
                const pct = (item.count / maxIntentCount) * 100;
                const gradient = INTENT_COLORS[item.intent] || INTENT_COLORS.general;
                return (
                  <li key={item.intent}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-ink-700 font-medium">
                        {INTENT_LABELS[item.intent] || item.intent}
                      </span>
                      <span className="text-ink-500 tabular-nums">{item.count}</span>
                    </div>
                    <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${gradient} rounded-full transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-ink-400 py-6 text-center">No interactions yet — start chatting!</p>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center">
                <Icon name="smile" className="w-4 h-4 text-pink-600" />
              </div>
              <h2 className="font-semibold text-ink-800">Sentiment Breakdown</h2>
            </div>
            <span className="text-xs text-ink-400">{totalSentiment} messages</span>
          </div>
          {totalSentiment > 0 ? (
            <>
              <div className="h-3 bg-ink-100 rounded-full overflow-hidden flex mb-4">
                {['positive', 'neutral', 'negative'].map((s) => {
                  const count = stats.sentimentBreakdown?.[s] || 0;
                  const pct = (count / totalSentiment) * 100;
                  const color =
                    s === 'positive'
                      ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                      : s === 'negative'
                      ? 'bg-gradient-to-r from-rose-400 to-rose-500'
                      : 'bg-gradient-to-r from-ink-300 to-ink-400';
                  return <div key={s} className={`${color} h-full transition-all duration-500`} style={{ width: `${pct}%` }} />;
                })}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {['positive', 'neutral', 'negative'].map((s) => {
                  const count = stats.sentimentBreakdown?.[s] || 0;
                  const pct = totalSentiment ? Math.round((count / totalSentiment) * 100) : 0;
                  const colors = {
                    positive: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
                    neutral: 'bg-ink-100 text-ink-700 ring-ink-200',
                    negative: 'bg-rose-50 text-rose-700 ring-rose-200',
                  };
                  return (
                    <div key={s} className={`rounded-xl p-3 ring-1 ${colors[s]}`}>
                      <p className="text-[11px] uppercase font-medium tracking-wide capitalize">{s}</p>
                      <p className="text-2xl font-bold mt-0.5">{count}</p>
                      <p className="text-[11px] opacity-75">{pct}%</p>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-sm text-ink-400 py-6 text-center">No sentiment data yet</p>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-ink-200/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center">
              <Icon name="chat" className="w-4 h-4 text-violet-600" />
            </div>
            <h2 className="font-semibold text-ink-800">Recent Interactions</h2>
          </div>
          <span className="text-xs text-ink-400">Last {stats.recentInteractions?.length || 0}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-ink-500 border-b border-ink-200/60 bg-ink-50/40">
                <th className="px-5 py-2.5 font-semibold">Query</th>
                <th className="px-5 py-2.5 font-semibold">Intent</th>
                <th className="px-5 py-2.5 font-semibold">Sentiment</th>
                <th className="px-5 py-2.5 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentInteractions?.map((row, i) => (
                <tr key={i} className="border-b border-ink-100 hover:bg-ink-50/40 transition">
                  <td className="px-5 py-3 text-ink-700 max-w-md truncate">{row.query}</td>
                  <td className="px-5 py-3">
                    <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
                      {INTENT_LABELS[row.intent] || row.intent}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`chip ${
                        row.sentiment === 'positive'
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : row.sentiment === 'negative'
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                          : 'bg-ink-100 text-ink-600 ring-1 ring-ink-200'
                      }`}
                    >
                      {row.sentiment}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-ink-400 text-xs tabular-nums">
                    {new Date(row.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!stats.recentInteractions?.length && (
            <p className="text-sm text-ink-400 py-8 text-center">
              No interactions recorded yet. Open the chat and start a conversation!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
