// components/ButtonFilled.tsx
import { JSX } from "preact";
import MaterialIconFilled from "../islands/MaterialIconFilled.tsx";

interface Props extends JSX.HTMLAttributes<HTMLButtonElement> {
  icon?: string;
  text?: string;
}

export function ButtonFilled({
  icon,
  text,
  children,
  class: className, 
  ...props
}: Props) {
  return (
    <button
      {...props}
      className={`btn filled ${className ?? ""}`.trim()} 
      disabled={props.disabled}
      type={props.type ?? "button"}
    >
      {icon && <MaterialIconFilled name={icon} />}
      {text || children}
    </button>
  );
}