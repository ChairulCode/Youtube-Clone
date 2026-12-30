import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";

import ShareIcon from "@mui/icons-material/Share";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import Comments from "../components/comments";
import Card from "../components/Card";
import api from "../api";

const Container = styled.div`
  display: flex;
  gap: 24px;
`;
const Content = styled.div`
  flex: 5;
`;
const Hr = styled.hr`
  border: 0.5px solid ${({ theme }) => theme.soft};
  margin: 15px 0;
`;

const VideoWrapper = styled.div``;

const Title = styled.div`
  font-size: 18px;
  font-weight: 400;
  margin-top: 10px;
  color: ${({ theme }) => theme.text};
`;
const Info = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.textSoft};
  margin-bottom: 15px;
`;
const Details = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
`;
const ChannelContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;
const ChannelInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;
const ChannelImage = styled.img`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
`;
const ChannelImagePlaceholder = styled.div`
  width: 50px;
  height: 50px;
  flex: 0 0 50px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.soft};
`;
const ChannelDetails = styled.div`
  display: flex;
  flex-direction: column;
  color: ${({ theme }) => theme.text};
`;
const ChannelName = styled.span`
  font-weight: 500;
`;
const SubscriberCount = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.textSoft};
`;
const ActionContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;
const Button = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  color: ${({ theme }) => theme.text};
`;
const SubscribeButton = styled.button`
  background-color: red;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 2px;
  font-weight: 500;
  cursor: pointer;
  margin-left: -2px;
`;
const JoinButton = styled.button`
  background-color: #f1f1f1;
  color: black;
  border: none;
  padding: 8px 12px;
  border-radius: 2px;
  font-weight: 500;
  cursor: pointer;
  margin-left: 5px;
`;

const Recommendation = styled.div`
  flex: 2;
`;

const ChannelInfoAccount = styled.div`
  display: flex;
  flex-direction: column;
  padding: 10px;
  border-radius: 8px;
  margin-top: 15px;
  color: ${({ theme }) => theme.text};
`;
const ChannelSpan = styled.span`
  font-size: 14px;
  line-height: 1.5;
`;

const Video = () => {
  const { id } = useParams();
  const [video, setVideo] = useState(null);

  useEffect(() => {
    if (!id) return;
    api
      .get(`/api/videos/${id}`)
      .then((response) => setVideo(response.data.video))
      .catch(() => setVideo(null));
    api.post(`/api/videos/${id}/view`).catch(() => undefined);
    if (localStorage.getItem("token")) {
      api.put(`/api/history/${id}`).catch(() => undefined);
    }
  }, [id]);

  const reactToVideo = (type) => {
    api.put(`/api/videos/${id}/reaction`, { type }).catch(() => undefined);
  };

  return (
    <Container>
      <Content>
        <VideoWrapper>
          {video?.embed_id ? (
            <iframe
              width="100%"
              height="450"
              src={`https://www.youtube.com/embed/${video.embed_id}`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          ) : (
            <p>Memuat video...</p>
          )}
        </VideoWrapper>

        <Title>
          {video?.title || "Memuat detail video..."}
        </Title>
        <Info>{video?.views ? `${video.views} views` : ""}</Info>
        <Details>
          <ChannelContainer>
            <ChannelInfo>
              {video?.channel_avatar ? (
                <ChannelImage src={video.channel_avatar} alt={video.channel_name || "YouTube channel"} />
              ) : (
                <ChannelImagePlaceholder aria-hidden="true" />
              )}
              <ChannelDetails>
                <ChannelName>
                  {video?.channel_name && video?.channel_url ? (
                    <a href={video.channel_url} target="_blank" rel="noopener noreferrer">
                      {video.channel_name}
                    </a>
                  ) : (
                    video?.channel_name || "Profil kanal tidak tersedia"
                  )}
                </ChannelName>
                <SubscriberCount>
                  {video?.channel_subscribers
                    ? `${Number(video.channel_subscribers).toLocaleString("id-ID")} subscriber`
                    : ""}
                </SubscriberCount>
              </ChannelDetails>
            </ChannelInfo>
            <JoinButton>Gabung</JoinButton>
            <SubscribeButton>Subscribe</SubscribeButton>
          </ChannelContainer>
          <ActionContainer>
            <Button onClick={() => reactToVideo("like")}>
              <ThumbUpOutlinedIcon /> Suka
            </Button>
            <Button onClick={() => reactToVideo("dislike")}>
              <ThumbDownOutlinedIcon />
            </Button>
            <Button>
              <ShareIcon />
              Bagikan
            </Button>
          </ActionContainer>
        </Details>
        <Hr />
        <ChannelInfoAccount>
          <ChannelSpan>{video?.description || "Deskripsi belum tersedia."}</ChannelSpan>
        </ChannelInfoAccount>
        <Comments videoId={id} />
      </Content>
      <Recommendation>
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
        <Card type="sm" />
      </Recommendation>
    </Container>
  );
};

export default Video;
