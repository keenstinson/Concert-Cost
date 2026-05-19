"use client";

import type { Concert } from "@/lib/database.types";
import {
  COST_CATEGORIES,
  concertLabel,
  costPerHour,
  formatCurrency,
  funPointsPer100,
  totalCost,
} from "@/lib/metrics";
import { EmptyState } from "@/components/EmptyState";
import { useChartColors } from "@/hooks/useChartColors";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ConcertMetrics = Concert & {
  total: number;
  perHour: number;
  funPer100: number;
  label: string;
};

function buildMetrics(concerts: Concert[]): ConcertMetrics[] {
  return concerts.map((c) => {
    const total = totalCost(c);
    return {
      ...c,
      total,
      perHour: costPerHour(total, Number(c.hours_at_event)),
      funPer100: funPointsPer100(c.fun_rating, total),
      label: concertLabel(c),
    };
  });
}

function truncateLabel(label: string, max = 18) {
  return label.length > max ? `${label.slice(0, max)}…` : label;
}

export function DashboardView({ concerts }: { concerts: Concert[] }) {
  const { colors, primary, accent, success, ready } = useChartColors();

  if (concerts.length === 0) {
    return (
      <EmptyState
        message="No concerts logged yet. Add your first concert to start seeing your dashboard."
        hint="Takes about 2 minutes to add your first show."
      />
    );
  }

  const metrics = buildMetrics(concerts);
  const count = metrics.length;
  const totalSpent = metrics.reduce((s, m) => s + m.total, 0);
  const avgCost = totalSpent / count;
  const avgFun = metrics.reduce((s, m) => s + m.fun_rating, 0) / count;
  const avgCostPerHour = metrics.reduce((s, m) => s + m.perHour, 0) / count;

  const bestValue = metrics.reduce((best, m) =>
    m.funPer100 > best.funPer100 ? m : best,
  );
  const mostExpensive = metrics.reduce((max, m) =>
    m.total > max.total ? m : max,
  );
  const highestFun = metrics.reduce((max, m) =>
    m.fun_rating > max.fun_rating ? m : max,
  );

  const categoryTotals = COST_CATEGORIES.map(({ key, label }) => ({
    name: label,
    value: metrics.reduce((s, m) => s + Number(m[key]), 0),
  })).filter((c) => c.value > 0);

  const statCards = [
    { title: "Total concerts", value: String(count) },
    { title: "Total spent", value: formatCurrency(totalSpent) },
    { title: "Avg cost per concert", value: formatCurrency(avgCost) },
    { title: "Avg fun rating", value: avgFun.toFixed(1) },
    { title: "Avg cost per hour", value: formatCurrency(avgCostPerHour) },
    {
      title: "Best value",
      value: bestValue.label,
      desc: `${bestValue.funPer100.toFixed(2)} Fun Points per $100`,
    },
    {
      title: "Most expensive",
      value: mostExpensive.label,
      desc: formatCurrency(mostExpensive.total),
    },
    {
      title: "Highest fun",
      value: highestFun.label,
      desc: `${highestFun.fun_rating}/10`,
    },
  ];

  const chartColors = ready ? colors : [];
  const barPrimary = ready ? primary : "var(--color-primary)";
  const barAccent = ready ? accent : "var(--color-accent)";
  const barSuccess = ready ? success : "var(--color-success)";

  return (
    <div className="page-enter space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="app-card stat-card-enter stat min-h-[5.5rem] place-content-center shadow-sm"
          >
            <div className="stat-title text-xs">{card.title}</div>
            <div
              className="stat-value truncate text-base leading-tight sm:text-lg"
              title={card.value}
            >
              {card.value}
            </div>
            {card.desc && (
              <div className="stat-desc truncate text-xs" title={card.desc}>
                {card.desc}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard title="Spending by cost category">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryTotals}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                animationDuration={800}
                label={({ name, percent }) =>
                  `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {categoryTotals.map((_, i) => (
                  <Cell
                    key={i}
                    fill={chartColors[i % chartColors.length] || barPrimary}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Total cost by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={metrics} margin={{ bottom: 48 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                angle={-25}
                textAnchor="end"
                interval={0}
                height={60}
                tickFormatter={(v) => truncateLabel(String(v))}
              />
              <YAxis tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => formatCurrency(Number(v))} />
              <Bar
                dataKey="total"
                fill={barPrimary}
                radius={[4, 4, 0, 0]}
                animationDuration={800}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fun rating by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={metrics} margin={{ bottom: 48 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                angle={-25}
                textAnchor="end"
                interval={0}
                height={60}
                tickFormatter={(v) => truncateLabel(String(v))}
              />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Bar
                dataKey="fun_rating"
                fill={barAccent}
                radius={[4, 4, 0, 0]}
                animationDuration={800}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fun Points per $100 by concert">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={metrics} margin={{ bottom: 48 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                angle={-25}
                textAnchor="end"
                interval={0}
                height={60}
                tickFormatter={(v) => truncateLabel(String(v))}
              />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="funPer100"
                fill={barSuccess}
                radius={[4, 4, 0, 0]}
                animationDuration={800}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="app-card min-h-[22rem] shadow-sm">
      <div className="card-body">
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="min-h-[280px] w-full">{children}</div>
      </div>
    </div>
  );
}
