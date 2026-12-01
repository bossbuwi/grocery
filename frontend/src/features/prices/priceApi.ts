import { requestJson } from "../../shared/api/httpClient";

export type PriceResponse = {
  id: number;
  itemId: number;
  storeId: number;
  price: number;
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
