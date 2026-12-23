import { requestJson } from "../../shared/api/httpClient";

export type BasketItemResponse = {
  itemId: number;
  itemName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type BasketResponse = {
  id: number;
  storeId: number;
  storeName: string;
  status: "ACTIVE" | "CLOSED";
  createdBy: string | null;
  createdDate: string | null;
  updatedBy: string | null;
  updatedDate: string | null;
  items: BasketItemResponse[];
  total: number;
};

export function createBasket(
  accessToken: string,
  storeId: number,
): Promise<BasketResponse> {
  return requestJson<BasketResponse>("/baskets/basket", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ storeId }),
  });
}

export function getBaskets(accessToken: string): Promise<BasketResponse[]> {
  return requestJson<BasketResponse[]>("/baskets", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function addBasketItem(
  accessToken: string,
  basketId: number,
  itemId: number,
  quantity: number,
): Promise<BasketResponse> {
  return requestJson<BasketResponse>(`/baskets/basket/${basketId}/items`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ itemId, quantity }),
  });
}

export function removeBasketItem(
  accessToken: string,
  basketId: number,
  itemId: number,
): Promise<BasketResponse> {
  return requestJson<BasketResponse>(
    `/baskets/basket/${basketId}/items/${itemId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
}

export function closeBasket(
  accessToken: string,
  basketId: number,
): Promise<BasketResponse> {
  return requestJson<BasketResponse>(`/baskets/basket/${basketId}/close`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
