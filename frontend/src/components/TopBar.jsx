import { getInitials } from "../utils/initials";
import { FaBars, FaMoon, FaSignOutAlt, FaSun, FaTimes } from "react-icons/fa";

function TopBar({ googleEmail, menuOpen, setMenuOpen, onLogout, theme, setTheme, mobileNavOpen, setMobileNavOpen }) {
  return (
    <div className="topBar">
      <div className="topBarLeft">
        <h1>Echo Mail</h1>
        <p>Logged in as: {googleEmail}</p>
      </div>
      <div className="topBarRight">
        <button type="button" className="ghostBtn navToggleBtn" onClick={() => setMobileNavOpen((prev) => !prev)}>
          {mobileNavOpen ? <FaTimes /> : <FaBars />}
        </button>
        <button
          type="button"
          className="ghostBtn themeBtn"
          onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <FaSun /> : <FaMoon />}
        </button>
        <div className="menuWrap">
        <button type="button" className="avatarBtn" onClick={() => setMenuOpen((prev) => !prev)}>
          {getInitials(googleEmail)}
        </button>
        {menuOpen ? (
          <div className="menuCard">
            <p>{googleEmail}</p>
            <button type="button" onClick={onLogout} className="dangerBtn">
              <FaSignOutAlt /> Logout
            </button>
          </div>
        ) : null}
        </div>
      </div>
    </div>
  );
}

export default TopBar;
