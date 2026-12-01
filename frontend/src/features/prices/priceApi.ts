import { requestJson } from "../../shared/api/httpClient";

export type PriceResponse = {
  id: number;
  itemId: number;
  storeId: number;
  price: number;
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
