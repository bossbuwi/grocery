package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.StoreItemResponse;
import com.paradoxdevs.grocery.api.response.StoreReadResponse;
import com.paradoxdevs.grocery.api.response.StoreResponse;
import com.paradoxdevs.grocery.dto.StoreDto;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.Store;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class StoreMapper {
    public StoreDto toDto(Store store) {
        StoreDto dto = new StoreDto();
        dto.setId(store.getId());
        dto.setName(store.getName());
        return dto;
    }

    public StoreResponse toResponse(StoreDto dto) {
        StoreResponse response = new StoreResponse();
        response.setId(dto.getId());
        response.setName(dto.getName());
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
