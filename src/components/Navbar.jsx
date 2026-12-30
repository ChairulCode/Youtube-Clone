import { useEffect, useState } from "react";
import styled from "styled-components";
import PropTypes from "prop-types";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuRoundedIcon from "@mui/icons-material/Menu";
import { SearchOutlined } from "@mui/icons-material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LogoImage from "../img/logo.png";

const Container = styled.div`
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: ${({ theme }) => theme.bgLighter};
  height: 56px;
`;

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  gap: 24px;
  padding: 0 24px;
  justify-content: space-between;

  @media (max-width: 640px) {
    gap: 8px;
    padding: 0 12px;
  }
`;

const Brand = styled(Link)`
  display: flex;
  flex: 0 0 180px;
  align-items: center;
  gap: 6px;
  color: ${({ theme }) => theme.text};
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.8px;

  @media (max-width: 900px) {
    display: none;
  }
`;

const BrandImg = styled.img`
  width: 28px;
  height: 28px;
  object-fit: contain;
`;

const Search = styled.form`
  display: flex;
  flex: 1;
  width: min(600px, 100%);
  max-width: 600px;
  margin: 0 auto;
  align-items: center;
  height: 40px;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  border-radius: 22px;
  min-width: 0;
  overflow: hidden;
  background: ${({ theme }) => theme.bg};

  &:focus-within {
    border-color: ${({ theme }) => theme.accent};
  }

  @media (max-width: 640px) {
    height: 38px;
  }
`;

const Input = styled.input`
  width: 100%;
  height: 100%;
  padding: 0 16px;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.text};
  flex: 1;
  min-width: 0;
`;

const SearchButton = styled.button`
  width: 56px;
  height: 100%;
  flex: 0 0 56px;
  display: grid;
  place-items: center;
  border-left: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.soft};
  color: ${({ theme }) => theme.text};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.border};
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  color: ${({ theme }) => theme.text};
  background: transparent;
  cursor: pointer;

  @media (max-width: 640px) {
    display: flex;
  }
`;

const Button = styled.button`
  padding: 7px 13px;
  background-color: transparent;
  border: 1px solid ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.accent};
  border-radius: 18px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.soft};
  }

  @media (max-width: 640px) {
    padding: 8px;
    border: 0;
  }
`;

const ButtonLabel = styled.span`
  @media (max-width: 640px) {
    display: none;
  }
`;

const Navbar = ({ onOpenMenu }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSearchTerm(new URLSearchParams(location.search).get("q") || "");
  }, [location.search]);

  useEffect(() => {
    const updateAuth = () => setIsLoggedIn(Boolean(localStorage.getItem("token")));
    window.addEventListener("auth-change", updateAuth);
    return () => window.removeEventListener("auth-change", updateAuth);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <Container>
      <Wrapper>
        <MobileMenuButton
          type="button"
          aria-label="Open navigation menu"
          onClick={onOpenMenu}
        >
          <MenuRoundedIcon />
        </MobileMenuButton>
        <Brand to="/" aria-label="YouTube Clone, beranda">
          <BrandImg src={LogoImage} alt="" />
          YouTube
        </Brand>
        <Search role="search" onSubmit={handleSearch}>
          <Input
            type="search"
            aria-label="Cari video"
            placeholder="Telusuri"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <SearchButton type="submit" aria-label="Cari">
            <SearchOutlined />
          </SearchButton>
        </Search>
        {isLoggedIn ? (
          <Button
            type="button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              localStorage.removeItem("isLoggedIn");
              window.dispatchEvent(new Event("auth-change"));
              navigate("/signin");
            }}
            aria-label="Keluar"
          >
            <LogoutIcon />
            <ButtonLabel>Keluar</ButtonLabel>
          </Button>
        ) : (
          <Link to="/signin" aria-label="Masuk">
            <Button type="button">
              <AccountCircleIcon />
              <ButtonLabel>Masuk</ButtonLabel>
            </Button>
          </Link>
        )}
      </Wrapper>
    </Container>
  );
};

Navbar.propTypes = {
  onOpenMenu: PropTypes.func.isRequired,
};

export default Navbar;
