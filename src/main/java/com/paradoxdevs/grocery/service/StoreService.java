package com.paradoxdevs.grocery.service;

import com.paradoxdevs.grocery.api.request.StoreRequest;
import com.paradoxdevs.grocery.api.response.StoreReadResponse;
import com.paradoxdevs.grocery.api.response.StoreResponse;

import java.util.List;

public interface StoreService {
    StoreResponse create(StoreRequest storeRequest);

    StoreResponse updateById(Long id, StoreRequest storeRequest);

    StoreReadResponse findById(Long id);

    boolean deleteById(Long id);

    List<StoreReadResponse> findAll();
}
