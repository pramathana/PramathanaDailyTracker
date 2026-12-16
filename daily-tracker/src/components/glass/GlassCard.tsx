import type { ElementType, ReactNode } from "react";

type Props = { children: ReactNode; className?: string; as?: ElementType };

export function GlassCard({ children, className = "", as: Tag = "div" }: Props) {
  return <Tag className={`glass ${className}`.trim()}>{children}</Tag>;
}
