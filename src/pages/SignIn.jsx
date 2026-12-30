import { useState } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import LogoImage from "../img/logo.png";
import api from "../api";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 24px 16px;
  background-color: ${({ theme }) => theme.bg || "#f9f9f9"};
`;

const Wrapper = styled.div`
  width: min(360px, 100%);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.bgLighter};
  align-items: center;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  padding: 36px 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
`;

const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 20px;
`;

const Logo = styled.img`
  height: 30px;
  margin-right: 10px;
`;

const LogoText = styled.span`
  font-size: 22px;
  font-weight: bold;
  color: ${({ theme }) => theme.text};
`;

const Title = styled.h1`
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.text};
`;

const SubTitle = styled.h2`
  font-size: 14px;
  color: ${({ theme }) => theme.textSoft};
  margin-bottom: 20px;
`;

const Input = styled.input`
  color: ${({ theme }) => theme.text};
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  background-color: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;

  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 11px;
  background-color: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.bgLighter};
  font-size: 14px;
  font-weight: bold;
  border-radius: 20px;
  cursor: pointer;
  &:hover {
    opacity: 0.85;
  }
`;

const Message = styled.p`
  margin-top: 10px;
  color: ${({ success }) => (success ? "green" : "red")};
`;

const SignUpLink = styled.div`
  font-size: 14px;
  margin-top: 10px;
  cursor: pointer;
  color: ${({ theme }) => theme.text};
  &:hover {
    text-decoration: none;
  }
`;

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!email || !password) {
      setMessage("Email dan password wajib diisi.");
      return;
    }
    try {
      const response = await api.post("/api/login", {
        email,
        password,
      });

      if (response.status === 200) {
        setMessage(response.data.message);
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        localStorage.setItem("isLoggedIn", "true");
        window.dispatchEvent(new Event("auth-change"));
        navigate("/home");
      } else {
        setMessage(response.data.message);
      }
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.message);
      } else {
        setMessage("Terjadi kesalahan pada server.");
      }
    }
  };

  return (
    <Container>
      <Wrapper as="form" onSubmit={handleLogin}>
        <LogoContainer>
          <Logo src={LogoImage} alt="" />
          <LogoText>YouTube</LogoText>
        </LogoContainer>
        <Title>Masuk</Title>
        <SubTitle>untuk melanjutkan ke YouTube</SubTitle>
        <Input
          type="email"
          aria-label="Email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          placeholder="Password"
          aria-label="Kata sandi"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit">Masuk</Button>
        {message && (
          <Message role="status" success={message === "Login berhasil"}>
            {message}
          </Message>
        )}
        <SignUpLink>
          <Link to="/signup">Buat akun</Link>
        </SignUpLink>
      </Wrapper>
    </Container>
  );
};

export default SignIn;
