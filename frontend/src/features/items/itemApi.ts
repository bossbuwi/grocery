import { requestJson } from "../../shared/api/httpClient";

export type ItemResponse = {
  id: number;
  name: string;
  barcode: string | null;
};

export type ItemReadStore = {
  id: number;
  name: string;
  price: number;
};

export type ItemReadResponse = ItemResponse & {
  stores: ItemReadStore[];
};

export function createItem(
  accessToken: string,
  name: string,
  barcode: string | null,
): Promise<ItemResponse> {
  return requestJson<ItemResponse>("/items/item", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, barcode }),
  });
}

export function getItems(accessToken: string): Promise<ItemReadResponse[]> {
  return requestJson<ItemReadResponse[]>("/items", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
