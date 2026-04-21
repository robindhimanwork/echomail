import { NavLink } from "react-router-dom";

const tabs = [
  { key: "apply", label: "Apply" },
  { key: "applied", label: "Applied" },
  { key: "documents", label: "Documents" },
  { key: "templates", label: "Templates" },
];

function Tabs({ mobileNavOpen, onNavigate }) {
  return (
    <div className={`authRow ${mobileNavOpen ? "authRowOpen" : ""}`}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.key}
          to={`/${tab.key}`}
          className={({ isActive }) => (isActive ? "tab tabActive" : "tab")}
          onClick={onNavigate}
        >
          {tab.label}
        </NavLink>
      ))}
    </div>
  );
}

export default Tabs;
