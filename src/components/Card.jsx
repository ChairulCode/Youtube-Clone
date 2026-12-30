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

const Texts = styled.div``;
const Tittle = styled.h1`
  font-size: 16px;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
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
    <Link to={to} style={{ textDecoration: "none" }}>
      <Container style={type === "sm" ? { width: "100%", marginBottom: "16px" } : undefined}>
        <Img
          src={video?.thumbnail || "https://i.ytimg.com/vi/4Jt78n_A7jM/hq720.jpg"}
          alt={video?.title || "YouTube video"}
          loading="lazy"
        />
        <Details>
          <ChannelImg src="https://www.blibli.com/friends-backend/wp-content/uploads/2022/09/B900420-Mengenal-Karakter-Gojo-Satoru.jpeg" />
          <Texts>
            <Tittle>
              {video?.title || "Gojo vs Toji Round 2 - Full Fight | Jujutsu Kaisen Season 2"}
            </Tittle>
            <ChannelName>{video?.channel_name || "Dewa - 18"}</ChannelName>
            <Info>{video?.views ? `${video.views} views` : "15 million x views - 1 year ago"}</Info>
          </Texts>
        </Details>
      </Container>
    </Link>
  );
};

Card.propTypes = {
  video: PropTypes.shape({
    id: PropTypes.number,
    title: PropTypes.string,
    thumbnail: PropTypes.string,
    channel_name: PropTypes.string,
    views: PropTypes.number,
  }),
  type: PropTypes.oneOf(["sm", "md"]),
};

export default Card;
