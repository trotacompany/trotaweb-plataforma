import NavRail from "../components/NavRail.tsx";
import NavRailItem from "../components/NavRailItem.tsx";
interface Props {
  url: string;
}
export default function NavRailPrincipal(
  { url }: Props,
) {
  const menuItems = [
    {
      href: "/inicio",
      basePaths: ["/inicio"],
      icon: "home",
      label: "Inicio",
    },
    {
      href: "/paquetes",
      basePaths: ["/paquetes", "/paquete"],
      icon: "deployed_code",
      label: "Paquetes",
    },
    {
      href: "/cuenta",
      basePaths: ["/cuenta"],
      icon: "settings",
      label: "Cuenta",
    },
  ];
  const isActive = (item: typeof menuItems[0]) => {
    return item.basePaths.some((path) => url.startsWith(path));
  };
  return (
    <NavRail
      items={
        <>
          {menuItems.map((item) => (
            <a href={item.href} tabIndex={-1} key={item.href}>
              <NavRailItem
                icon={item.icon}
                class={isActive(item) ? "active" : ""}
              >
                {item.label}
              </NavRailItem>
            </a>
          ))}
        </>
      }
    />
  );
}
