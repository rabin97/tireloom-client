// Minimal ambient declaration for recharts.
// Replace this file once `npm install` can reach the registry (recharts 3.8.0 is already
// listed in package.json).  The real package ships its own typings.
declare module "recharts" {
  import type { ComponentType, ReactNode } from "react";

  // ── Scalar value types ────────────────────────────────────────────────────
  export type TooltipValueType = string | number | Array<string | number>;
  export type TooltipNameType = string | number;

  // ── Tooltip payload item ──────────────────────────────────────────────────
  export interface TooltipPayloadEntry<
    TValue = TooltipValueType,
    TName = TooltipNameType,
  > {
    name?: TName;
    value?: TValue;
    /** The raw data object for this data point */
    payload?: Record<string, unknown>;
    color?: string;
    fill?: string;
    stroke?: string;
    dataKey?: string | number;
    unit?: string;
    type?: string;
  }

  // ── DefaultTooltipContentProps ────────────────────────────────────────────
  // labelFormatter(label, payload) — 2 args
  // formatter(value, name, item, index, payload) — 5 args
  export interface DefaultTooltipContentProps<
    TValue = TooltipValueType,
    TName = TooltipNameType,
  > {
    active?: boolean;
    payload?: Array<TooltipPayloadEntry<TValue, TName>>;
    label?: string | number;
    separator?: string;
    formatter?: (
      value: TValue,
      name: TName,
      item: TooltipPayloadEntry<TValue, TName>,
      index: number,
      /** The raw data object for this data point (not the full payload array) */
      payload: Record<string, unknown> | undefined,
    ) => ReactNode;
    labelFormatter?: (
      /** May be a formatted ReactNode produced by a prior transform */
      label: string | number | ReactNode,
      payload: Array<TooltipPayloadEntry<TValue, TName>>,
    ) => ReactNode;
    labelClassName?: string;
    wrapperClassName?: string;
    contentStyle?: Record<string, unknown>;
    itemStyle?: Record<string, unknown>;
    labelStyle?: Record<string, unknown>;
    cursor?: boolean | Record<string, unknown>;
    viewBox?: Record<string, unknown>;
    coordinate?: { x?: number; y?: number };
    accessibilityLayer?: boolean;
  }

  // ── DefaultLegendContentProps ─────────────────────────────────────────────
  export interface DefaultLegendContentProps {
    content?: ReactNode;
    iconSize?: number;
    iconType?: string;
    payload?: Array<{
      value: string;
      type?: string;
      id?: string;
      color?: string;
      dataKey?: string | number;
    }>;
    align?: "left" | "center" | "right";
    verticalAlign?: "top" | "middle" | "bottom";
    layout?: "horizontal" | "vertical";
    formatter?: (value: string, entry: Record<string, unknown>) => ReactNode;
    onClick?: (data: Record<string, unknown>) => void;
    onMouseEnter?: (data: Record<string, unknown>) => void;
    onMouseLeave?: (data: Record<string, unknown>) => void;
    className?: string;
    nameKey?: string;
    wrapperStyle?: Record<string, unknown>;
  }

  // ── Chart containers ──────────────────────────────────────────────────────
  export const AreaChart: ComponentType<Record<string, unknown>>;
  export const BarChart: ComponentType<Record<string, unknown>>;
  export const LineChart: ComponentType<Record<string, unknown>>;
  export const ComposedChart: ComponentType<Record<string, unknown>>;
  export const PieChart: ComponentType<Record<string, unknown>>;
  export const RadarChart: ComponentType<Record<string, unknown>>;
  export const RadialBarChart: ComponentType<Record<string, unknown>>;
  export const ResponsiveContainer: ComponentType<Record<string, unknown>>;

  // ── Series ────────────────────────────────────────────────────────────────
  export const Area: ComponentType<Record<string, unknown>>;
  export const Bar: ComponentType<Record<string, unknown>>;
  export const Line: ComponentType<Record<string, unknown>>;
  export const Pie: ComponentType<Record<string, unknown>>;
  export const Radar: ComponentType<Record<string, unknown>>;
  export const RadialBar: ComponentType<Record<string, unknown>>;
  export const Scatter: ComponentType<Record<string, unknown>>;

  // ── Axes & grid ───────────────────────────────────────────────────────────
  export const XAxis: ComponentType<Record<string, unknown>>;
  export const YAxis: ComponentType<Record<string, unknown>>;
  export const ZAxis: ComponentType<Record<string, unknown>>;
  export const CartesianGrid: ComponentType<Record<string, unknown>>;
  export const PolarGrid: ComponentType<Record<string, unknown>>;
  export const PolarAngleAxis: ComponentType<Record<string, unknown>>;
  export const PolarRadiusAxis: ComponentType<Record<string, unknown>>;

  // ── UI helpers ────────────────────────────────────────────────────────────
  export const Tooltip: ComponentType<Record<string, unknown>>;
  export const Legend: ComponentType<Record<string, unknown>>;
  export const ReferenceLine: ComponentType<Record<string, unknown>>;
  export const ReferenceArea: ComponentType<Record<string, unknown>>;
  export const Cell: ComponentType<Record<string, unknown>>;
  export const Label: ComponentType<Record<string, unknown>>;
  export const LabelList: ComponentType<Record<string, unknown>>;

  // ── Utility ───────────────────────────────────────────────────────────────
  export function getValueByDataKey(
    obj: Record<string, unknown>,
    dataKey: string | number | ((obj: Record<string, unknown>) => unknown),
    defaultValue?: unknown,
  ): unknown;
}
