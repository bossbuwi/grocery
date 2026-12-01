package com.paradoxdevs.grocery.service;

import com.paradoxdevs.grocery.api.request.BasketAddItemRequest;
import com.paradoxdevs.grocery.api.request.BasketAddItemsRequest;
import com.paradoxdevs.grocery.api.request.BasketCreateRequest;
import com.paradoxdevs.grocery.api.response.BasketResponse;

import java.util.List;
public interface BasketService {
    BasketResponse create(BasketCreateRequest request);

    List<BasketResponse> findAll();

    BasketResponse findById(Long id);

    BasketResponse addItem(Long basketId, BasketAddItemRequest request);

    BasketResponse addItems(Long basketId, BasketAddItemsRequest request);

    BasketResponse removeItem(Long basketId, Long itemId);

    BasketResponse close(Long basketId);
}
