import type { ReactNode } from "react";
interface Props {
  title: ReactNode;
  subtitle?: string;
  eyebrow?: string;
  children?: ReactNode;
}
export default function PanelPageHeader({
  title,
  subtitle,
  eyebrow,
  children,
}: Props) {
  return (
    <div className="page-heading">
      <div>
        <span className="section-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}
