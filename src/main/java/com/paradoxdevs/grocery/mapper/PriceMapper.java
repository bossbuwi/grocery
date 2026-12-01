package com.paradoxdevs.grocery.mapper;

import com.paradoxdevs.grocery.api.response.PriceResponse;
import com.paradoxdevs.grocery.entity.Price;
import org.springframework.stereotype.Component;

@Component
public class PriceMapper {
    public PriceResponse toResponse(Price price) {
        PriceResponse response = new PriceResponse();
        response.setId(price.getId());
        response.setItemId(price.getItem().getId());
        response.setStoreId(price.getStore().getId());
        response.setPrice(price.getPrice());
        return response;
    }
}
