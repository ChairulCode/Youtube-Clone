import { Avatar } from "@mui/material";
import PropTypes from "prop-types";
import styled from "styled-components";
const Container = styled.div`
  color: ${({ theme }) => theme.textSoft};
  display: flex;
  gap: 10px;
  margin: 30px 0px;
`;

const Details = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Name = styled.span`
  font-size: 13px;
  font-weight: 500;
`;
const Date = styled.span`
  font-size: 12px;
  font-weight: 400;
  color: ${({ theme }) => theme.textSoft};
  margin-left: 5px;
`;
const Text = styled.span`
  font-size: 14px;
`;

export const Comment = ({ comment }) => {
  return (
    <Container>
      <Avatar src="" />
      <Details>
        <Name>
          {comment?.name || "Ngabbrull"} <Date>{comment?.created_at ? new Date(comment.created_at).toLocaleString() : "1 hours ago"}</Date>
        </Name>
        <Text>
          {comment?.content || "Lorem ipsum comment"}
        </Text>
      </Details>
    </Container>
  );
};

Comment.propTypes = {
  comment: PropTypes.shape({
    name: PropTypes.string,
    content: PropTypes.string,
    created_at: PropTypes.string,
  }),
};
export default Comment;
