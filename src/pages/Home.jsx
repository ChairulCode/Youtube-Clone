import { useEffect, useState } from "react";
import styled from "styled-components";
import Swal from "sweetalert2";
import Card from "../components/Card";
import api from "../api";

const Container = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
`;

const Home = () => {
  const [videos, setVideos] = useState([]);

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

    api
      .get("/api/videos")
      .then((response) => setVideos(response.data.videos))
      .catch(() => setVideos([]));
  }, []);

  return (
    <Container>
      {videos.length > 0
        ? videos.map((video) => <Card key={video.id} video={video} />)
        : Array.from({ length: 19 }, (_, i) => <Card key={i} />)}
    </Container>
  );
};

export default Home;
