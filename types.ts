export interface ChartDataPoint {
  name: string;
  value: number;
  uv: number;
}

export interface EditorProps {
  content?: string;
  onChange?: (html: string) => void;
  editable?: boolean;
  className?: string;
}

export type ChartType = 'bar' | 'line' | 'area';

export interface ChartAttributes {
  type: ChartType;
  title: string;
  data: ChartDataPoint[];
}