package com.paradoxdevs.grocery.service.impl;

import com.paradoxdevs.grocery.api.request.StoreRequest;
import com.paradoxdevs.grocery.api.response.StoreReadResponse;
import com.paradoxdevs.grocery.api.response.StoreResponse;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.Store;
import com.paradoxdevs.grocery.error.exception.ResourceHasChildrenException;
import com.paradoxdevs.grocery.error.exception.ResourceNotFoundException;
import com.paradoxdevs.grocery.mapper.StoreMapper;
import com.paradoxdevs.grocery.repository.BasketRepository;
import com.paradoxdevs.grocery.repository.PriceRepository;
import com.paradoxdevs.grocery.repository.StoreRepository;
import com.paradoxdevs.grocery.service.AuditUsernameResolver;
import com.paradoxdevs.grocery.service.StoreService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
public class StoreServiceImpl implements StoreService {
    private final StoreRepository storeRepository;
    private final PriceRepository priceRepository;
    private final BasketRepository basketRepository;
    private final AuditUsernameResolver auditUsernameResolver;
    private final StoreMapper storeMapper;

    public StoreServiceImpl(
            StoreRepository storeRepository,
            PriceRepository priceRepository,
            BasketRepository basketRepository,
            AuditUsernameResolver auditUsernameResolver,
            StoreMapper storeMapper
    ) {
        this.storeRepository = storeRepository;
        this.priceRepository = priceRepository;
        this.basketRepository = basketRepository;
        this.auditUsernameResolver = auditUsernameResolver;
        this.storeMapper = storeMapper;
    }

    @Override
    public StoreResponse create(StoreRequest storeRequest) {
        Store store = new Store();
        store.setName(storeRequest.getName());
        Store savedStore = storeRepository.save(store);
        log.info("Created store id={}", savedStore.getId());
        return storeMapper.toResponse(savedStore, findAuditUsernames(List.of(savedStore)));
    }

    @Override
    public StoreResponse updateById(Long id, StoreRequest storeRequest) {
        return storeRepository.findById(id)
                .map(store -> {
                    store.setName(storeRequest.getName());
                    Store updatedStore = storeRepository.save(store);
                    log.info("Updated store id={}", updatedStore.getId());
                    return storeMapper.toResponse(updatedStore, findAuditUsernames(List.of(updatedStore)));
                })
                .orElseThrow(() -> new ResourceNotFoundException("Store"));
    }

    @Override
    public StoreReadResponse findById(Long id) {
        return storeRepository.findById(id)
                .map(store -> findReadResponses(List.of(store)).getFirst())
                .orElseThrow(() -> new ResourceNotFoundException("Store"));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        Store store = storeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Store"));

        long priceCount = priceRepository.countByStoreId(id);
        if (priceCount > 0) {
            throw new ResourceHasChildrenException(priceCount, "Price");
        }

        long basketCount = basketRepository.countByStoreId(id);
        if (basketCount > 0) {
            throw new ResourceHasChildrenException(basketCount, "Basket");
        }

        storeRepository.delete(store);
        log.info("Deleted store id={}", id);
    }

    @Override
    public List<StoreReadResponse> findAll() {
        return findReadResponses(storeRepository.findAll());
    }

    private List<StoreReadResponse> findReadResponses(List<Store> stores) {
        if (stores.isEmpty()) {
            return List.of();
        }

        List<Long> storeIds = stores.stream()
                .map(Store::getId)
                .toList();
        Map<Long, List<Price>> pricesByStoreId = priceRepository
                .findAllByStoreIdIn(storeIds)
                .stream()
                .collect(Collectors.groupingBy(price -> price.getStore().getId()));
        Map<UUID, String> auditUsernames = findAuditUsernames(stores);

        return stores.stream()
                .map(store -> storeMapper.toReadResponse(
                        store,
                        pricesByStoreId.getOrDefault(store.getId(), List.of()),
                        auditUsernames
                ))
                .toList();
    }

    private Map<UUID, String> findAuditUsernames(List<Store> stores) {
        return auditUsernameResolver.findUsernames(stores.stream()
                .flatMap(store -> Stream.of(store.getCreatedBy(), store.getUpdatedBy()))
                .toList());
    }
}
