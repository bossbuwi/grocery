package com.paradoxdevs.grocery.service.impl;

import com.paradoxdevs.grocery.api.request.PriceRequest;
import com.paradoxdevs.grocery.api.response.PriceResponse;
import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.Store;
import com.paradoxdevs.grocery.error.exception.ResourceAlreadyExistsException;
import com.paradoxdevs.grocery.error.exception.ResourceHasChildrenException;
import com.paradoxdevs.grocery.error.exception.ResourceNotFoundException;
import com.paradoxdevs.grocery.mapper.PriceMapper;
import com.paradoxdevs.grocery.repository.BasketItemRepository;
import com.paradoxdevs.grocery.repository.ItemRepository;
import com.paradoxdevs.grocery.repository.PriceRepository;
import com.paradoxdevs.grocery.repository.StoreRepository;
import com.paradoxdevs.grocery.service.AuditUsernameResolver;
import com.paradoxdevs.grocery.service.PriceHistoryService;
import com.paradoxdevs.grocery.service.PriceService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Stream;

@Slf4j
@Service
public class PriceServiceImpl implements PriceService {
    private final PriceRepository priceRepository;
    private final BasketItemRepository basketItemRepository;
    private final ItemRepository itemRepository;
    private final StoreRepository storeRepository;
    private final PriceMapper priceMapper;
    private final AuditUsernameResolver auditUsernameResolver;
    private final PriceHistoryService priceHistoryService;

    public PriceServiceImpl(
            PriceRepository priceRepository,
            BasketItemRepository basketItemRepository,
            ItemRepository itemRepository,
            StoreRepository storeRepository,
            PriceMapper priceMapper,
            AuditUsernameResolver auditUsernameResolver,
            PriceHistoryService priceHistoryService
    ) {
        this.priceRepository = priceRepository;
        this.basketItemRepository = basketItemRepository;
        this.itemRepository = itemRepository;
        this.storeRepository = storeRepository;
        this.priceMapper = priceMapper;
        this.auditUsernameResolver = auditUsernameResolver;
        this.priceHistoryService = priceHistoryService;
    }

    @Override
    @Transactional
    public PriceResponse create(PriceRequest request) {
        Item item = itemRepository.findById(request.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item"));
        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() -> new ResourceNotFoundException("Store"));
        if (priceRepository.existsByItemIdAndStoreId(request.getItemId(), request.getStoreId())) {
            throw duplicatePrice(request);
        }

        Price price = new Price();
        price.setItem(item);
        price.setStore(store);
        price.setPrice(request.getPrice());

        Price savedPrice = priceRepository.save(price);
        priceHistoryService.recordCreated(savedPrice);
        log.info("Created price id={} itemId={} storeId={}",
                savedPrice.getId(), request.getItemId(), request.getStoreId());
        return toResponse(savedPrice);
    }

    @Override
    @Transactional
    public PriceResponse updateById(Long id, PriceRequest request) {
        Price price = priceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price"));
        Item item = itemRepository.findById(request.getItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Item"));
        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() -> new ResourceNotFoundException("Store"));
        if (priceRepository.existsByItemIdAndStoreIdAndIdNot(
                request.getItemId(), request.getStoreId(), id
        )) {
            throw duplicatePrice(request);
        }

        long basketItemCount = basketItemRepository.countByPriceId(id);
        if (basketItemCount > 0
                && (!price.getItem().getId().equals(request.getItemId())
                || !price.getStore().getId().equals(request.getStoreId()))) {
            throw new ResourceHasChildrenException(basketItemCount, "BasketItem");
        }
        Long oldItemId = price.getItem().getId();
        Long oldStoreId = price.getStore().getId();
        var oldPrice = price.getPrice();
        price.setItem(item);
        price.setStore(store);
        price.setPrice(request.getPrice());
        Price savedPrice = priceRepository.save(price);
        priceHistoryService.recordUpdated(savedPrice, oldItemId, oldStoreId, oldPrice);
        log.info("Updated price id={} itemId={} storeId={}",
                savedPrice.getId(), request.getItemId(), request.getStoreId());
        return toResponse(savedPrice);
    }

    @Override
    @Transactional(readOnly = true)
    public PriceResponse findById(Long id) {
        return priceRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Price"));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        Price price = priceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price"));

        long basketItemCount = basketItemRepository.countByPriceId(id);
        if (basketItemCount > 0) {
            throw new ResourceHasChildrenException(basketItemCount, "BasketItem");
        }

        priceHistoryService.recordDeleted(price);
        priceRepository.delete(price);
        log.info("Deleted price id={}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PriceResponse> findAll() {
        List<Price> prices = priceRepository.findAll();
        Map<UUID, String> auditUsernames = findAuditUsernames(prices);
        return prices.stream()
                .map(price -> priceMapper.toResponse(price, auditUsernames))
                .toList();
    }

    private PriceResponse toResponse(Price price) {
        return priceMapper.toResponse(price, findAuditUsernames(List.of(price)));
    }

    private Map<UUID, String> findAuditUsernames(List<Price> prices) {
        return auditUsernameResolver.findUsernames(prices.stream()
                .flatMap(price -> Stream.of(price.getCreatedBy(), price.getUpdatedBy()))
                .toList());
    }

    private ResourceAlreadyExistsException duplicatePrice(PriceRequest request) {
        return new ResourceAlreadyExistsException(
                "price for item/store pair",
                request.getItemId() + "/" + request.getStoreId()
        );
    }

}
