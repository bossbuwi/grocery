import { requestJson } from "../../shared/api/httpClient";

export type StoreResponse = {
  id: number;
  name: string;
};

export type StoreReadItem = {
  id: number;
  name: string;
  barcode: string | null;
  price: number;
};

export type StoreReadResponse = StoreResponse & {
  items: StoreReadItem[];
};

export function createStore(
  accessToken: string,
  name: string,
): Promise<StoreResponse> {
  return requestJson<StoreResponse>("/stores/store", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });
}

export function getStores(accessToken: string): Promise<StoreReadResponse[]> {
  return requestJson<StoreReadResponse[]>("/stores", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
