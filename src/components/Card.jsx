import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";

const Container = styled.div`
  width: min(360px, 100%);
  margin-bottom: 45px;
  cursor: pointer;
  border-radius: 20px;
`;

const Img = styled.img`
  width: 100%;
  height: 202px;
  background-color: #999;
`;

const Details = styled.div`
  display: flex;
  margin-top: 16px;
  gap: 16px;
`;

const ChannelImg = styled.img`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #999;
  object-fit: cover;
`;

const ChannelPlaceholder = styled.div`
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.soft};
`;

const ChannelLink = styled.a`
  color: inherit;
  text-decoration: none;
`;

const Texts = styled.div`
  min-width: 0;
`;
const Tittle = styled.h1`
  font-size: 16px;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  overflow-wrap: anywhere;
`;
const ChannelName = styled.h2`
  font-size: 14px;
  color: ${({ theme }) => theme.textSoft};
  margin: 5px 0px;
`;
const Info = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.textSoft};
`;

const Card = ({ video, type = "md" }) => {
  const to = video?.id ? `/video/${video.id}` : "/Video";
  return (
    <Container style={type === "sm" ? { width: "100%", marginBottom: "16px" } : undefined}>
      <Link to={to} style={{ textDecoration: "none" }}>
        <Img
          src={video?.thumbnail}
          alt={video?.title || "YouTube video"}
          loading="lazy"
        />
      </Link>
      <Details>
        {video?.channel_avatar ? (
          video.channel_url ? (
            <ChannelLink
              href={video.channel_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Buka kanal ${video.channel_name}`}
            >
              <ChannelImg src={video.channel_avatar} alt={video.channel_name} />
            </ChannelLink>
          ) : (
            <ChannelImg src={video.channel_avatar} alt={video.channel_name} />
          )
        ) : (
          <ChannelPlaceholder aria-hidden="true" />
        )}
          <Texts>
            <Tittle>
              <Link to={to} style={{ color: "inherit", textDecoration: "none" }}>
                {video?.title || "Judul video belum tersedia"}
              </Link>
            </Tittle>
            <ChannelName>
              {video?.channel_name && video?.channel_url ? (
                <ChannelLink href={video.channel_url} target="_blank" rel="noopener noreferrer">
                  {video.channel_name}
                </ChannelLink>
              ) : (
                video?.channel_name || "Profil kanal tidak tersedia"
              )}
            </ChannelName>
            <Info>{video?.views ? `${video.views} views` : ""}</Info>
          </Texts>
        </Details>
    </Container>
  );
};

Card.propTypes = {
  video: PropTypes.shape({
    id: PropTypes.number,
    title: PropTypes.string,
    thumbnail: PropTypes.string,
    channel_name: PropTypes.string,
    channel_url: PropTypes.string,
    channel_avatar: PropTypes.string,
    channel_subscribers: PropTypes.string,
    views: PropTypes.number,
  }),
  type: PropTypes.oneOf(["sm", "md"]),
};

export default Card;
