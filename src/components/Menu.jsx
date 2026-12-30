import { useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";

import Dewa18 from "../img/logo.png";

import HomeIcon from "@mui/icons-material/Home";
import ExploreIcon from "@mui/icons-material/Explore";
import SubscriptionsIcon from "@mui/icons-material/Subscriptions";
import LibraryAddIcon from "@mui/icons-material/LibraryAdd";
import HistoryIcon from "@mui/icons-material/History";
import LibraryMusicIcon from "@mui/icons-material/LibraryMusic";
import SportsBasketballIcon from "@mui/icons-material/SportsBasketball";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import MovieIcon from "@mui/icons-material/Movie";
import ArticleIcon from "@mui/icons-material/Article";
import SettingsIcon from "@mui/icons-material/Settings";
import OutlinedFlagIcon from "@mui/icons-material/OutlinedFlag";
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightness";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import MenuRoundedIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useLocation } from "react-router-dom";

const Container = styled.div`
  flex: 0 0 ${({ $collapsed }) => ($collapsed ? "72px" : "220px")};
  width: ${({ $collapsed }) => ($collapsed ? "72px" : "220px")};
  background-color: ${({ theme }) => theme.bgLighter};
  height: 100dvh;
  color: ${({ theme }) => theme.text};
  font-size: 14px;
  position: sticky;
  top: 0;
  overflow: auto;
  transition: width 180ms ease, flex-basis 180ms ease;

  @media (min-width: 641px) and (max-width: 900px) {
    flex-basis: 72px;
    width: 72px;
  }

  @media (max-width: 640px) {
    position: fixed;
    z-index: 1200;
    inset: 0 auto 0 0;
    width: min(280px, 85vw);
    height: 100dvh;
    overflow-x: hidden;
    overflow-y: auto;
    transform: translateX(${({ $mobileOpen }) =>
      $mobileOpen ? "0" : "calc(-100% - 8px)"});
    visibility: ${({ $mobileOpen }) =>
      $mobileOpen ? "visible" : "hidden"};
    transition: transform 200ms ease, visibility 200ms ease;
    box-shadow: ${({ $mobileOpen }) =>
      $mobileOpen ? "4px 0 24px rgba(0, 0, 0, 0.25)" : "none"};
  }
`;

const Wrapper = styled.div`
  padding: 18px 26px;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  overflow-y: auto;
  max-height: 100vh;
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => theme.text} transparent;

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: transparent;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-track {
    background-color: transparent;
  }

  scrollbar-width: none;

  -ms-overflow-style: none;

  &[data-collapsed="true"] {
    padding: 18px 8px;
    align-items: center;

    & > a > div,
    & > a > button,
    & > div:not(.menu-header):not(.menu-login),
    & > button {
      flex-direction: column;
      justify-content: center;
      gap: 6px;
      font-size: 0;
      padding: 14px 4px;
    }

    & > a .MuiSvgIcon-root,
    & > div:not(.menu-header) .MuiSvgIcon-root,
    & > button .MuiSvgIcon-root {
      font-size: 24px;
    }

    & > hr,
    & .menu-login,
    & .menu-title {
      display: none;
    }

    & .menu-signin {
      width: 40px;
      min-width: 40px;
      height: 40px;
      justify-content: center;
      padding: 8px;
      font-size: 0;
    }

    & .menu-signin .MuiSvgIcon-root {
      font-size: 24px;
    }
  }

  @media (min-width: 641px) and (max-width: 900px) {
    padding: 16px 8px;
    align-items: center;

    & > a > div,
    & > a > button,
    & > div,
    & > button {
      justify-content: center;
      gap: 0;
      font-size: 0;
      padding: 10px;
    }

    & .MuiSvgIcon-root {
      font-size: 24px;
    }

    & .menu-login,
    & .menu-title,
    & > hr {
      display: none;
    }

    & .menu-header {
      justify-content: center;
      padding: 0;
      margin-bottom: 8px;
    }

    & .menu-header > a {
      display: none;
    }

    & .menu-signin {
      width: 40px;
      min-width: 40px;
      height: 40px;
      justify-content: center;
      padding: 8px;
      font-size: 0;
    }

    & .menu-signin .MuiSvgIcon-root {
      font-size: 24px;
    }
  }

  @media (max-width: 640px) {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    height: 100dvh;
    min-height: 100dvh;
    max-height: 100dvh;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    padding: 12px 14px 24px;
    overflow-x: hidden;
    overflow-y: auto;

    & .menu-header {
      display: flex;
      position: sticky;
      top: -12px;
      z-index: 1;
      margin: -12px -14px 12px;
      padding: 10px 14px;
      background: ${({ theme }) => theme.bgLighter};
    }

    & .menu-header,
    & .menu-login,
    & .menu-title,
    & > hr {
      display: block;
    }

    & > a {
      flex: 0 0 auto;
      width: 100%;
      display: flex;
      justify-content: flex-start;
      align-items: center;
    }

    & > a > div,
    & > a > button,
    & > button,
    & > div {
      justify-content: flex-start;
      gap: 18px;
      font-size: 14px;
      padding: 9px 12px;
    }

    & .MuiSvgIcon-root {
      font-size: 24px;
    }

    & button {
      padding: 5px 15px;
      font-size: 14px;
    }

    & .menu-signin {
      width: auto;
      min-width: 0;
      height: auto;
      justify-content: flex-start;
    }

    & .menu-header {
      position: relative;
      top: auto;
      width: 100%;
      height: 56px;
      min-height: 56px;
      flex: 0 0 56px;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      margin: 0 0 14px;
      padding: 0;
      box-sizing: border-box;
    }

    & .menu-header > a {
      display: flex;
      flex: 0 0 auto;
      align-items: center;
    }

    & .menu-header img {
      display: block;
      width: 25px;
      height: 25px;
      object-fit: contain;
    }
  }
`;

const Backdrop = styled.button`
  display: none;

  @media (max-width: 640px) {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 1100;
    width: 100%;
    height: 100%;
    border: 0;
    background: rgba(0, 0, 0, 0.55);
  }
`;

const MenuHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
  margin-bottom: 12px;
`;

const MenuToggle = styled.button`
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: ${({ theme }) => theme.text};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.soft};
  }
`;
const Img = styled.img`
  height: 25px;
`;
const Item = styled.div`
  display: flex;
  width: 100%;
  font-size: 14px;
  align-items: center;
  gap: 18px;
  cursor: pointer;
  padding: 9px 12px;
  margin: 2px 0;
  border: 0;
  border-radius: 10px;
  text-align: left;
  font-family: inherit;
  color: ${({ theme }) => theme.text};
  background-color: ${({ $active, theme }) =>
    $active ? theme.soft : "transparent"};
  transition: background-color 140ms ease;

  &:hover {
    background-color: ${({ theme }) => theme.soft};
  }
`;
const Login = styled.div`
  font-size: 10px;
  text-align: left;
`;
const Button = styled.button`
  padding: 5px 15px;
  background-color: transparent;
  border: 1px solid ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.accent};
  border-radius: 18px;
  font-weight: 500;
  margin-top: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
`;
const Hr = styled.hr`
  width: 100%;
  margin: 12px 0;
  border: 0.5px solid ${({ theme }) => theme.soft};
`;
const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: bold;
  white-space: nowrap;
`;

const Title = styled.h2`
  font-size: 12px;
  font-weight: 500;
  color: ${({ theme }) => theme.textSoft};
  margin: 12px 0 6px;
  padding: 0 12px;
`;
const Menu = ({ darkMode, setDarkMode, mobileOpen, onMobileClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const isActive = (path) =>
    pathname === path || pathname.startsWith(`${path}/`);

  return (
    <>
      {mobileOpen && (
        <Backdrop
          type="button"
          aria-label="Close navigation menu"
          onClick={onMobileClose}
        />
      )}
      <Container $collapsed={collapsed} $mobileOpen={mobileOpen}>
      <Wrapper
        data-collapsed={collapsed && !mobileOpen}
        onClick={(event) => {
          if (
            mobileOpen &&
            event.target instanceof Element &&
            event.target.closest("a")
          ) {
            onMobileClose();
          }
        }}
      >
        <MenuHeader className="menu-header">
          <MenuToggle
            type="button"
            aria-label={
              mobileOpen
                ? "Tutup menu"
                : collapsed
                  ? "Perluas navigasi"
                  : "Ciutkan navigasi"
            }
            aria-expanded={mobileOpen || !collapsed}
            onClick={() =>
              mobileOpen
                ? onMobileClose()
                : setCollapsed((value) => !value)
            }
          >
            {mobileOpen ? <CloseIcon /> : <MenuRoundedIcon />}
          </MenuToggle>
          {(!collapsed || mobileOpen) && (
            <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
              <Logo>
                <Img src={Dewa18} alt="" />
                YouTube
              </Logo>
            </Link>
          )}
        </MenuHeader>
        <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={pathname === "/" || pathname === "/home"}
            aria-current={pathname === "/" || pathname === "/home" ? "page" : undefined}
            aria-label={collapsed ? "Beranda" : undefined}
          >
            <HomeIcon />
            Beranda
          </Item>
        </Link>
        <Link
          to="/explore"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <Item
            $active={isActive("/explore")}
            aria-current={isActive("/explore") ? "page" : undefined}
          >
            <ExploreIcon />
            Jelajahi
          </Item>
        </Link>
        <Link to="/subscription" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/subscription")}
            aria-current={isActive("/subscription") ? "page" : undefined}
          >
            <SubscriptionsIcon />
            Langganan
          </Item>
        </Link>
        <Hr />
        <Title className="menu-title">Anda</Title>
        <Link to="/playlist" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/playlist")}
            aria-current={isActive("/playlist") ? "page" : undefined}
          >
            <LibraryAddIcon />
            Playlist
          </Item>
        </Link>
        <Link to="/history" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/history")}
            aria-current={isActive("/history") ? "page" : undefined}
          >
            <HistoryIcon />
            Histori
          </Item>
        </Link>
        <Hr />
        <Login className="menu-login">Masuk untuk menyukai video, berkomentar, dan berlangganan.</Login>
        <Link to="/signin" style={{ textDecoration: "none" }}>
          <Button className="menu-signin">
            <AccountCircleIcon />
            {(!collapsed || mobileOpen) && "Masuk"}
          </Button>
        </Link>
        <Hr />
        <Title className="menu-title">Lainnya</Title>
        <Link to="/music" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/music")}
            aria-current={isActive("/music") ? "page" : undefined}
          >
            <LibraryMusicIcon />
            Musik
          </Item>
        </Link>
        <Link to="/sports" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/sports")}
            aria-current={isActive("/sports") ? "page" : undefined}
          >
            <SportsBasketballIcon />
            Olahraga
          </Item>
        </Link>
        <Link to="/games" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/games")}
            aria-current={isActive("/games") ? "page" : undefined}
          >
            <SportsEsportsIcon />
            Game
          </Item>
        </Link>
        <Link to="/movie" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/movie")}
            aria-current={isActive("/movie") ? "page" : undefined}
          >
            <MovieIcon />
            Film
          </Item>
        </Link>
        <Link to="/news" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/news")}
            aria-current={isActive("/news") ? "page" : undefined}
          >
            <ArticleIcon />
            Berita
          </Item>
        </Link>
        <Hr />
        <Link to="/setting" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/setting")}
            aria-current={isActive("/setting") ? "page" : undefined}
          >
            <SettingsIcon />
            Setelan
          </Item>
        </Link>
        <Link to="/report" style={{ textDecoration: "none", color: "inherit" }}>
          <Item
            $active={isActive("/report")}
            aria-current={isActive("/report") ? "page" : undefined}
          >
            <OutlinedFlagIcon />
            Laporkan
          </Item>
        </Link>
        <Item
          as="button"
          type="button"
          aria-pressed={darkMode}
          onClick={() => setDarkMode(!darkMode)}
        >
          <SettingsBrightnessIcon />
          Tema gelap
        </Item>
      </Wrapper>
      </Container>
    </>
  );
};

Menu.propTypes = {
  darkMode: PropTypes.bool.isRequired,
  setDarkMode: PropTypes.func.isRequired,
  mobileOpen: PropTypes.bool.isRequired,
  onMobileClose: PropTypes.func.isRequired,
};

export default Menu;
