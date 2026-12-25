/** Имя файла модели, как его даёт сервер: «время-uuid». */
export const MODEL_NAME = /^\d{10,16}-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Адрес файла в хранилище → адрес на сайте; чужой или неверный — null. */
export const modelSrc = (url?: string | null): string | null => {
  const name = url?.match(/\/models\/products\/([^/?#]+)\.glb$/)?.[1];
  return name && MODEL_NAME.test(name) ? `/api/model3d/${name}` : null;
};
