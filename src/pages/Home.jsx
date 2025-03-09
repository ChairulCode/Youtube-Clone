import React, { useEffect } from "react";
import styled from "styled-components";
import Swal from "sweetalert2";
import Card from "../components/Card";

const Container = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 0.5fr); /* 3 kolom */
  gap: -2px; /* Jarak antar kartu */
`;

const Home = () => {
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");

    if (isLoggedIn === "true") {
      Swal.fire({
        title: "Berhasil Masuk",
        text: "Halo, selamat datang di YouTube Clone!",
        icon: "success",
        position: "center",
        confirmButtonText: "OK",
        showConfirmButton: true,
        backdrop: true,
      });

      localStorage.removeItem("isLoggedIn");
    }
  }, []);

  return (
    <Container>
      {Array.from({ length: 19 }, (_, i) => (
        <Card key={i} />
      ))}
    </Container>
  );
};

export default Home;
