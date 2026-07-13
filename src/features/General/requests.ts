import { client } from "@/core/ClientConnection";
import {
  DELETE_ALL_NOTIFICATRIONS,
  DELETE_NOTIFICATION,
  GET_ADDRESS_VIA_COORDS,
  GET_BANNERS,
  GET_CITIES,
  GET_CITY_PLACE,
  GET_GOOGLE_PLACES,
  GET_NOTIFICATIONS,
  GET_PLACE_COORDS,
  GET_UNREAD_NOTIFICATIONS_COUNTER,
  POST_MESSAGE,
  POST_READ_ALL_NOTIFICATRIONS,
  POST_TOGGLE_NOTIFICATIONS,
} from "../APIs";

const getBanners = async () => await client().get(GET_BANNERS);

const getCities = async () => await client().get(GET_CITIES);

const getPlaces = async (search: string, language: string) =>
  await client().get(GET_GOOGLE_PLACES(search, language));

const getPlaceCoords = async (placeId: string | undefined) =>
  await client().get(GET_PLACE_COORDS(placeId));

const getAddressViaCoords = async (
  latitude: number | null,
  longitude: number | null,
  language: string,
) => await client().get(GET_ADDRESS_VIA_COORDS(latitude, longitude, language));

const getCityPlace = async (placeId: string | null, language: string) =>
  await client().get(GET_CITY_PLACE(placeId, language));

const postMessage = async (request: any) =>
  await client().post(POST_MESSAGE, request);

const getNotifications = async () => await client().get(GET_NOTIFICATIONS);

const getUnreadNotificationsCount = async () =>
  await client().get(GET_UNREAD_NOTIFICATIONS_COUNTER);

const deleteNotification = async (id: number) =>
  await client().delete(DELETE_NOTIFICATION + id);

const deleteAllNotifications = async () =>
  await client().delete(DELETE_ALL_NOTIFICATRIONS);

const postReadAllNotifications = async () =>
  await client().post(POST_READ_ALL_NOTIFICATRIONS, {});

const postToggleNotifications = async () =>
  await client().post(POST_TOGGLE_NOTIFICATIONS, {});

export {
  deleteAllNotifications,
  deleteNotification,
  getAddressViaCoords,
  getBanners,
  getCities,
  getCityPlace,
  getNotifications,
  getPlaceCoords,
  getPlaces,
  getUnreadNotificationsCount,
  postMessage,
  postReadAllNotifications,
  postToggleNotifications
};

