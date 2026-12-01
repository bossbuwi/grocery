package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.StoreItemResponse;
import com.paradoxdevs.grocery.api.response.StoreReadResponse;
import com.paradoxdevs.grocery.api.response.StoreResponse;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.Store;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class StoreMapper {
    public StoreResponse toResponse(Store store) {
        StoreResponse response = new StoreResponse();
        response.setId(store.getId());
        response.setName(store.getName());
        return response;
    }

    public StoreReadResponse toReadResponse(Store store, List<Price> prices) {
        StoreReadResponse response = new StoreReadResponse();
        response.setId(store.getId());
        response.setName(store.getName());
        response.setItems(prices.stream().map(this::toItemResponse).toList());
        return response;
    }

    private StoreItemResponse toItemResponse(Price price) {
        StoreItemResponse response = new StoreItemResponse();
        response.setId(price.getItem().getId());
        response.setName(price.getItem().getName());
        response.setBarcode(price.getItem().getBarcode());
        response.setPrice(price.getPrice());
        return response;
    }
}
