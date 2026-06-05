import type { ToolCategory } from "./types";

interface Category {
  id: ToolCategory;
  label: string;
}

const categories: Category[] = [
  { id: "all", label: "All" },
  { id: "charting", label: "Charting" },
  { id: "execution", label: "Execution" },
  { id: "analytics", label: "Analytics" },
  { id: "sessions", label: "Sessions" },
  { id: "news", label: "News" },
  { id: "education", label: "Education" },
  { id: "prop", label: "Prop Firms" },
];

export default categories;
