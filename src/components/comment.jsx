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

const Controls = styled.div`
  display: flex;
  gap: 12px;
`;

const Control = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.textSoft};
  cursor: pointer;
  font-size: 12px;
`;

export const Comment = ({
  comment,
  onReply,
  onEdit,
  onDelete,
  onReport,
}) => {
  return (
    <Container>
      <Avatar src="" />
      <Details>
        <Name>
          {comment?.name || "Pengguna"}{" "}
          <Date>
            {comment?.created_at
              ? new Date(comment.created_at).toLocaleString("id-ID")
              : ""}
          </Date>
        </Name>
        <Text>{comment?.content}</Text>
        <Controls>
          <Control type="button" onClick={() => onReply(comment)}>
            Balas
          </Control>
          {comment?.owned ? (
            <>
              <Control type="button" onClick={() => onEdit(comment)}>
                Edit
              </Control>
              <Control type="button" onClick={() => onDelete(comment)}>
                Hapus
              </Control>
            </>
          ) : (
            <Control type="button" onClick={() => onReport(comment)}>
              Laporkan
            </Control>
          )}
        </Controls>
      </Details>
    </Container>
  );
};

Comment.propTypes = {
  comment: PropTypes.shape({
    id: PropTypes.number,
    owned: PropTypes.oneOfType([PropTypes.bool, PropTypes.number]),
    name: PropTypes.string,
    content: PropTypes.string,
    created_at: PropTypes.string,
  }),
  onReply: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onReport: PropTypes.func,
};
export default Comment;
