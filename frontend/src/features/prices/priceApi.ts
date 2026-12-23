import { requestJson } from "../../shared/api/httpClient";

export type PriceResponse = {
  id: number;
  itemId: number;
  storeId: number;
  price: number;
  createdBy: string | null;
  createdDate: string | null;
  updatedBy: string | null;
  updatedDate: string | null;
};

export type PriceHistoryResponse = {
  id: number;
  priceId: number;
  eventType: "CREATED" | "UPDATED" | "DELETED";
  oldItemId: number | null;
  oldStoreId: number | null;
  oldPrice: number | null;
  newItemId: number | null;
  newStoreId: number | null;
  newPrice: number | null;
  changedBy: string | null;
  changedDate: string;
};

export type PriceEditTarget = {
  currentPrice: number;
  itemId: number;
  itemName: string;
  storeId: number;
  storeName: string;
};

export function createPrice(
  accessToken: string,
  itemId: number,
  storeId: number,
  price: number,
): Promise<PriceResponse> {
  return requestJson<PriceResponse>("/prices/price", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ itemId, storeId, price }),
  });
}

export function getPrices(accessToken: string): Promise<PriceResponse[]> {
  return requestJson<PriceResponse[]>("/prices", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function getPriceHistory(
  accessToken: string,
  itemId: number,
  storeId: number,
): Promise<PriceHistoryResponse[]> {
  const query = new URLSearchParams({
    itemId: String(itemId),
    storeId: String(storeId),
  });
  return requestJson<PriceHistoryResponse[]>(`/prices/history?${query}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function updatePrice(
  accessToken: string,
  priceId: number,
  itemId: number,
  storeId: number,
  price: number,
): Promise<PriceResponse> {
  return requestJson<PriceResponse>(`/prices/price/${priceId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ itemId, storeId, price }),
  });
}
