"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

export interface ChartDatum {
  name: string;
  value: number;
  detail?: string;
}

export function DomainMetricsChart({
  data,
  accentHex = "#10b981",
  height = 220,
}: {
  data: ChartDatum[];
  accentHex?: string;
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }} className="text-xs">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#64748b", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{
              backgroundColor: "rgba(10, 14, 24, 0.94)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              fontSize: "12px",
              color: "#f8fafc",
            }}
          />
          <Bar dataKey="value" radius={[8, 8, 2, 2]} animationDuration={850} animationEasing="ease-out">
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={accentHex}
                fillOpacity={0.78 + (index % 2) * 0.16}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
