"use client";

import React, { useState } from "react";

interface ChartDataPoint {
  label: string;
  value: number;
}

interface ChartProps {
  data: ChartDataPoint[];
  title?: string;
  height?: number;
  prefix?: string;
}

export const BarChart: React.FC<ChartProps> = ({ 
  data, 
  title, 
  height = 200, 
  prefix = "₹" 
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center text-slate-400" style={{ height }}>
        No data available
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const padding = 40;
  const chartHeight = height - padding * 2;
  const chartWidth = 500;
  const barWidth = Math.min(40, (chartWidth - padding * 2) / data.length - 10);
  const totalBarSpace = chartWidth - padding * 2;
  const stepX = totalBarSpace / data.length;

  return (
    <div className="w-full">
      {title && (
        <h4 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">{title}</h4>
      )}
      <div className="relative w-full overflow-x-auto pb-2">
        <svg viewBox={`0 0 ${chartWidth} ${height}`} className="w-full min-w-[400px] h-auto">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = padding + chartHeight * (1 - ratio);
            const val = Math.round(maxValue * ratio);
            return (
              <g key={i} className="opacity-40">
                <line 
                  x1={padding} 
                  y1={y} 
                  x2={chartWidth - padding} 
                  y2={y} 
                  stroke="currentColor" 
                  className="text-slate-200 dark:text-slate-800" 
                  strokeDasharray="4 4" 
                />
                <text 
                  x={padding - 8} 
                  y={y + 4} 
                  textAnchor="end" 
                  className="text-[10px] font-medium text-slate-400 fill-current"
                >
                  {prefix}{val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                </text>
              </g>
            );
          })}

          {/* Bar items */}
          {data.map((item, index) => {
            const barHeight = (item.value / maxValue) * chartHeight;
            const x = padding + index * stepX + (stepX - barWidth) / 2;
            const y = height - padding - barHeight;
            const isHovered = hoveredIndex === index;

            return (
              <g 
                key={index}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {/* Background column hover overlay */}
                <rect
                  x={padding + index * stepX}
                  y={padding}
                  width={stepX}
                  height={chartHeight}
                  fill="currentColor"
                  className="text-slate-100/10 dark:text-slate-900/10 opacity-0 hover:opacity-100 transition-opacity"
                  rx={4}
                />
                
                {/* Actual Data Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 4)} // Ensure at least a line is visible
                  fill={isHovered ? "url(#barGradHover)" : "url(#barGrad)"}
                  rx={4}
                  className="transition-all duration-300 ease-out"
                />

                {/* X Axis label */}
                <text
                  x={x + barWidth / 2}
                  y={height - padding + 16}
                  textAnchor="middle"
                  className="text-[10px] font-semibold text-slate-500 fill-current"
                >
                  {item.label}
                </text>

                {/* Value tooltip overlay when hovered */}
                {isHovered && (
                  <g className="animate-fade-in">
                    <rect
                      x={Math.max(10, Math.min(chartWidth - 100, x + barWidth / 2 - 45))}
                      y={y - 32}
                      width={90}
                      height={24}
                      rx={6}
                      className="fill-slate-900 dark:fill-slate-100 shadow-lg"
                    />
                    <text
                      x={Math.max(55, Math.min(chartWidth - 55, x + barWidth / 2))}
                      y={y - 16}
                      textAnchor="middle"
                      className="text-[10px] font-bold fill-white dark:fill-slate-900"
                    >
                      {prefix}{item.value.toLocaleString()}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Gradients definition */}
          <defs>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity={0.6} />
            </linearGradient>
            <linearGradient id="barGradHover" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#67e8f9" stopOpacity={0.7} />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};

export const LineChart: React.FC<ChartProps> = ({ 
  data, 
  title, 
  height = 200, 
  prefix = "₹" 
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center text-slate-400" style={{ height }}>
        No data available
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const padding = 40;
  const chartHeight = height - padding * 2;
  const chartWidth = 500;
  const totalWidthSpace = chartWidth - padding * 2;
  const stepX = totalWidthSpace / Math.max(1, data.length - 1);

  // Generate SVG path coordinate points
  const points = data.map((item, index) => {
    const x = padding + index * stepX;
    const y = padding + chartHeight * (1 - item.value / maxValue);
    return { x, y, val: item.value, label: item.label };
  });

  // SVG Line path string
  const pathD = points.reduce((acc, p, index) => {
    return index === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, "");

  // Area path string (goes back down to the X-axis for shading)
  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z` 
    : "";

  return (
    <div className="w-full">
      {title && (
        <h4 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">{title}</h4>
      )}
      <div className="relative w-full overflow-x-auto pb-2">
        <svg viewBox={`0 0 ${chartWidth} ${height}`} className="w-full min-w-[400px] h-auto">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = padding + chartHeight * (1 - ratio);
            const val = Math.round(maxValue * ratio);
            return (
              <g key={i} className="opacity-40">
                <line 
                  x1={padding} 
                  y1={y} 
                  x2={chartWidth - padding} 
                  y2={y} 
                  stroke="currentColor" 
                  className="text-slate-200 dark:text-slate-800" 
                  strokeDasharray="4 4" 
                />
                <text 
                  x={padding - 8} 
                  y={y + 4} 
                  textAnchor="end" 
                  className="text-[10px] font-medium text-slate-400 fill-current"
                >
                  {prefix}{val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                </text>
              </g>
            );
          })}

          {/* Area under the line */}
          {areaD && (
            <path
              d={areaD}
              fill="url(#areaGrad)"
              className="opacity-70"
            />
          )}

          {/* Line string */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="#6366f1"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data points (dots) */}
          {points.map((p, index) => {
            const isHovered = hoveredIndex === index;
            return (
              <g key={index} className="cursor-pointer">
                {/* Invisible hover trigger circle */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={12}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
                {/* Visual marker dot */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6 : 4}
                  fill={isHovered ? "#38bdf8" : "#6366f1"}
                  stroke={isHovered ? "white" : "none"}
                  strokeWidth={2}
                  className="transition-all duration-200"
                />
                {/* X Axis labels (draw every point if list is short, otherwise skip) */}
                <text
                  x={p.x}
                  y={height - padding + 16}
                  textAnchor="middle"
                  className="text-[10px] font-semibold text-slate-500 fill-current"
                >
                  {p.label}
                </text>

                {/* Floating tooltip */}
                {isHovered && (
                  <g className="animate-fade-in">
                    <rect
                      x={Math.max(10, Math.min(chartWidth - 95, p.x - 42))}
                      y={p.y - 32}
                      width={84}
                      height={24}
                      rx={6}
                      className="fill-slate-900 dark:fill-slate-100 shadow-lg"
                    />
                    <text
                      x={Math.max(45, Math.min(chartWidth - 45, p.x))}
                      y={p.y - 16}
                      textAnchor="middle"
                      className="text-[10px] font-bold fill-white dark:fill-slate-900"
                    >
                      {prefix}{p.val.toLocaleString()}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.0} />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};
