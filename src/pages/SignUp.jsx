import { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import LogoImage from "../img/logo.png";
import api from "../api";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 24px 16px;
  color: ${({ theme }) => theme.text};
  background-color: ${({ theme }) => theme.bg};
`;

const Wrapper = styled.div`
  width: min(360px, 100%);
  box-sizing: border-box;
  color: ${({ theme }) => theme.text};
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  padding: 36px 24px;
  background: ${({ theme }) => theme.bgLighter};
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  text-align: center;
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
  font-weight: bolder;
  color: ${({ theme }) => theme.text};
`;

const Title = styled.h1`
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.text};
`;

const Input = styled.input`
  color: ${({ theme }) => theme.text};
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  border: 1px solid ${({ theme }) => theme.border};
  background-color: ${({ theme }) => theme.bg};
  border-radius: 8px;
  font-size: 14px;
  &:focus-visible {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 11px;
  font-size: 14px;
  font-weight: bold;
  color: ${({ theme }) => theme.bgLighter};
  background-color: ${({ theme }) => theme.text};
  border-radius: 20px;
  cursor: pointer;
  transition: opacity 0.15s;
  &:hover {
    opacity: 0.85;
  }
`;

const BackLink = styled(Link)`
  margin-top: 20px;
  font-size: 14px;
  color: ${({ theme }) => theme.accent};
  &:hover {
    text-decoration: underline;
  }
`;

const Message = styled.div`
  margin-top: 15px;
  font-size: 14px;
  color: ${({ isError }) => (isError ? "red" : "green")};
`;

const SuccessDialog = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 9999;
  width: min(360px, calc(100vw - 32px));
  padding: 24px;
  transform: translate(-50%, -50%);
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.bgLighter};
  color: ${({ theme }) => theme.text};
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  text-align: center;
`;

const DialogButton = styled.button`
  margin-top: 16px;
  padding: 8px 18px;
  border-radius: 18px;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.bgLighter};
  cursor: pointer;
`;

export const SignUp = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const handleSignUp = async (event) => {
    event.preventDefault();
    if (!name || !email || !password) {
      setMessage("All fields are required.");
      setIsError(true);
      return;
    }

    try {
      // Kirim request ke backend
      const response = await api.post("/register", {
        name,
        email,
        password,
      });

      if (response.status === 200 && response.data.success) {
        setMessage("Sign Up Successful!");
        setIsError(false);
        setIsPopupOpen(true);
      } else {
        setMessage(response.data.message || "An error occurred.");
        setIsError(true);
      }
    } catch (error) {
      if (error.response) {
        setMessage(
          error.response.data.message || "Server error. Please try again later."
        );
      } else {
        setMessage("Server error. Please try again later.");
      }
      setIsError(true);
    }
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false); // Menutup pop-up
  };

  return (
    <Container>
      <Wrapper as="form" onSubmit={handleSignUp}>
        <LogoContainer>
          <Logo src={LogoImage} alt="" />
          <LogoText>YouTube</LogoText>
        </LogoContainer>
        <Title>Buat akun</Title>
        <Input
          aria-label="Nama"
          autoComplete="name"
          placeholder="Nama"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          type="email"
          aria-label="Email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          aria-label="Kata sandi"
          autoComplete="new-password"
          placeholder="Kata sandi"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit">Buat akun</Button>
        {message && <Message role="status" isError={isError}>{message}</Message>}
        <BackLink to="/signin">
          Kembali ke halaman masuk
        </BackLink>
      </Wrapper>

      {isPopupOpen && (
        <SuccessDialog
          role="dialog"
          aria-modal="true"
          aria-labelledby="signup-success-title"
        >
          <h2 id="signup-success-title">Pendaftaran berhasil</h2>
          <DialogButton
            type="button"
            onClick={handleClosePopup}
          >
            Tutup
          </DialogButton>
        </SuccessDialog>
      )}
    </Container>
  );
};

export default SignUp;
