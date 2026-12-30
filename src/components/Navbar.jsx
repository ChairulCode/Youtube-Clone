import { useEffect, useState } from "react";
import styled from "styled-components";
import PropTypes from "prop-types";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import MenuRoundedIcon from "@mui/icons-material/Menu";
import { SearchOutlined } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";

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
  padding: 0px 20px;
  justify-content: flex-end;
  position: relative;

  @media (max-width: 640px) {
    gap: 10px;
    padding: 0 12px;
    justify-content: space-between;
  }
`;

const Search = styled.div`
  position: absolute;
  left: 0px;
  right: 0px;
  margin: auto;
  width: 40%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px;
  border: 1px solid #ccc;
  color: ${({ theme }) => theme.text};
  border-radius: 5px;
  min-width: 0;

  @media (max-width: 640px) {
    position: relative;
    left: auto;
    right: auto;
    width: auto;
    flex: 1;
    margin: 0;
  }
`;

const Input = styled.input`
  border: none;
  background-color: transparent !important;
  color: ${({ theme }) => theme.text};
  flex: 1;
  min-width: 0;
  outline: none;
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
  padding: 5px 15px;
  background-color: transparent !important;
  border: 1px solid #3ea6ff;
  color: #3ea6ff;
  border-radius: 3px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
`;

const Navbar = ({ onOpenMenu }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const navigate = useNavigate();

  useEffect(() => {
    const updateAuth = () => setIsLoggedIn(Boolean(localStorage.getItem("token")));
    window.addEventListener("auth-change", updateAuth);
    return () => window.removeEventListener("auth-change", updateAuth);
  }, []);

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchClick = () => {
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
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
        <Search>
          <Input
            placeholder="Search"
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearchClick();
              }
            }}
          />
          <SearchOutlined
            style={{ cursor: "pointer" }}
            onClick={handleSearchClick}
          />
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
          >
            <AccountCircleIcon />
            Sign out
          </Button>
        ) : (
          <Link to="/signin" style={{ textDecoration: "none" }}>
            <Button>
              <AccountCircleIcon />
              Sign in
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
