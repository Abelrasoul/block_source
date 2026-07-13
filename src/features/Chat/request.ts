import { client } from "@/core/ClientConnection";
import {
  GET_MESSAGES,
  POST_CHAT_FILE_MESSAGE,
  POST_CHAT_IMAGE_MESSAGE,
  POST_CHAT_LOCATION,
  POST_CHAT_MESSAGE,
} from "../APIs";

const getMessages = async (roomId: number) =>
  await client().get(GET_MESSAGES(roomId));

const postChatMessage = async (roomId: number, message: string) =>
  await client().post(POST_CHAT_MESSAGE(roomId), {
    message,
  });

const postChatImageMessage = async (roomId: number, request: any) =>
  await client().post(POST_CHAT_IMAGE_MESSAGE(roomId), request, {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "multipart/form-data",
    },
  });
const postChatFileMessage = async (roomId: number, request: any) =>
  await client().post(POST_CHAT_FILE_MESSAGE(roomId), request, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
const postChatLocationMessage = async (roomId: number, location: any) =>
  await client().post(POST_CHAT_LOCATION(roomId), location);

export {
  getMessages,
  postChatFileMessage,
  postChatImageMessage,
  postChatLocationMessage,
  postChatMessage
};

