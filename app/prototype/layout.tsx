// Carbon only (ADR-06): Carbon's ready CSS and a small layout file that uses Carbon tokens. No Tailwind.
import "@carbon/styles/css/styles.css";
import "./prototype.css";

export default function PrototypeLayout({ children }: LayoutProps<"/prototype">) {
  return children;
}
