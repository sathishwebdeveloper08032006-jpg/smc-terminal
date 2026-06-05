import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { LucideProps } from "lucide-react";

export type ToolCategory =
  | "all"
  | "execution"
  | "sessions"
  | "news"
  | "charting"
  | "analytics"
  | "prop"
  | "education";

export type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>;

export interface ToolItem {
  title: string;
  description: string;
  url: string;
  category: ToolCategory;
  icon: LucideIcon;
  image: string;
}
