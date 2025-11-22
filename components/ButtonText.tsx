// components/ButtonText.tsx
import { JSX } from "preact";
import MaterialIconFilled from "../islands/MaterialIconFilled.tsx";

interface Props extends JSX.HTMLAttributes<HTMLButtonElement> {
  icon?: string; 
}

export function ButtonText({
  icon,
  children,
  class: className, 
  ...props
}: Props) {
  return (
    <button
      {...props}
      className={`btn text ${className ?? ""}`.trim()} 
      disabled={props.disabled}
      type={props.type ?? "button"}
    >
      {icon && <MaterialIconFilled name={icon} />}
      {children}
    </button>
  );
}