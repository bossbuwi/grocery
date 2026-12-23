package com.paradoxdevs.grocery.service.impl;

import com.paradoxdevs.grocery.api.request.BasketAddItemRequest;
import com.paradoxdevs.grocery.api.request.BasketAddItemsRequest;
import com.paradoxdevs.grocery.api.request.BasketCreateRequest;
import com.paradoxdevs.grocery.api.response.BasketResponse;
import com.paradoxdevs.grocery.entity.Basket;
import com.paradoxdevs.grocery.entity.BasketItem;
import com.paradoxdevs.grocery.entity.BasketStatus;
import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.Store;
import com.paradoxdevs.grocery.error.exception.BasketClosedException;
import com.paradoxdevs.grocery.error.exception.BasketItemNotPricedException;
import com.paradoxdevs.grocery.error.exception.BasketQuantityLimitException;
import com.paradoxdevs.grocery.error.exception.ResourceNotFoundException;
import com.paradoxdevs.grocery.mapper.BasketMapper;
import com.paradoxdevs.grocery.repository.BasketItemRepository;
import com.paradoxdevs.grocery.repository.BasketRepository;
import com.paradoxdevs.grocery.repository.ItemRepository;
import com.paradoxdevs.grocery.repository.PriceRepository;
import com.paradoxdevs.grocery.repository.StoreRepository;
import com.paradoxdevs.grocery.service.AuditUsernameResolver;
import com.paradoxdevs.grocery.service.BasketService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.AuditorAware;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
public class BasketServiceImpl implements BasketService {
    private final BasketRepository basketRepository;
    private final BasketItemRepository basketItemRepository;
    private final StoreRepository storeRepository;
    private final ItemRepository itemRepository;
    private final PriceRepository priceRepository;
    private final BasketMapper basketMapper;
    private final AuditUsernameResolver auditUsernameResolver;
    private final AuditorAware<UUID> auditorAware;

    public BasketServiceImpl(
            BasketRepository basketRepository,
            BasketItemRepository basketItemRepository,
            StoreRepository storeRepository,
            ItemRepository itemRepository,
            PriceRepository priceRepository,
            BasketMapper basketMapper,
            AuditUsernameResolver auditUsernameResolver,
            AuditorAware<UUID> auditorAware
    ) {
        this.basketRepository = basketRepository;
        this.basketItemRepository = basketItemRepository;
        this.storeRepository = storeRepository;
        this.itemRepository = itemRepository;
        this.priceRepository = priceRepository;
        this.basketMapper = basketMapper;
        this.auditUsernameResolver = auditUsernameResolver;
        this.auditorAware = auditorAware;
    }

    @Override
    @Transactional
    public BasketResponse create(BasketCreateRequest request) {
        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() -> new ResourceNotFoundException("Store"));

        Basket basket = new Basket();
        basket.setStore(store);
        basket.setStatus(BasketStatus.ACTIVE);
        Basket savedBasket = basketRepository.save(basket);
        log.info("Created basket id={} storeId={}", savedBasket.getId(), request.getStoreId());
        return basketRepository.findById(savedBasket.getId())
                .map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Basket"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<BasketResponse> findAll() {
        return toResponses(basketRepository.findAll());
    }

    @Override
    @Transactional(readOnly = true)
    public BasketResponse findById(Long id) {
        return basketRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Basket"));
    }

    @Override
    @Transactional
    public BasketResponse addItem(Long basketId, BasketAddItemRequest request) {
        BasketAddItemsRequest batchRequest = new BasketAddItemsRequest();
        batchRequest.setItems(List.of(request));
        return addItems(basketId, batchRequest);
    }

    @Override
    @Transactional
    public BasketResponse addItems(Long basketId, BasketAddItemsRequest request) {
        Basket basket = basketRepository.findById(basketId)
                .orElseThrow(() -> new ResourceNotFoundException("Basket"));
        requireActive(basket);

        Map<Long, Long> requestedQuantities = new LinkedHashMap<>();
        for (BasketAddItemRequest itemRequest : request.getItems()) {
            long totalQuantity = requestedQuantities.getOrDefault(itemRequest.getItemId(), 0L)
                    + itemRequest.getQuantity();
            if (totalQuantity > Integer.MAX_VALUE) {
                throw new BasketQuantityLimitException();
            }
            requestedQuantities.put(itemRequest.getItemId(), totalQuantity);
        }

        List<Item> requestedItems = itemRepository.findAllById(requestedQuantities.keySet());
        if (requestedItems.size() != requestedQuantities.size()) {
            throw new ResourceNotFoundException("Item");
        }

        Map<Long, Price> pricesByItemId = priceRepository
                .findAllByItemIdInAndStoreId(requestedQuantities.keySet(), basket.getStore().getId())
                .stream()
                .collect(Collectors.toMap(price -> price.getItem().getId(), Function.identity()));
        if (pricesByItemId.size() != requestedQuantities.size()) {
            throw new BasketItemNotPricedException();
        }

        Map<Long, BasketItem> basketItemsByItemId = basket.getItems().stream()
                .collect(Collectors.toMap(
                        basketItem -> basketItem.getPrice().getItem().getId(),
                        Function.identity()
                ));
        for (Map.Entry<Long, Long> entry : requestedQuantities.entrySet()) {
            BasketItem basketItem = basketItemsByItemId.get(entry.getKey());
            int currentQuantity = basketItem == null ? 0 : basketItem.getQuantity();
            if (entry.getValue() > Integer.MAX_VALUE - currentQuantity) {
                throw new BasketQuantityLimitException();
            }
        }

        for (Map.Entry<Long, Long> entry : requestedQuantities.entrySet()) {
            Price price = pricesByItemId.get(entry.getKey());
            BasketItem basketItem = basketItemsByItemId.get(entry.getKey());
            if (basketItem == null) {
                basketItem = new BasketItem();
                basketItem.setBasket(basket);
                basketItem.setPrice(price);
                basket.getItems().add(basketItem);
            }
            basketItem.setQuantity(Math.toIntExact(basketItem.getQuantity() + entry.getValue()));
            basketItemRepository.save(basketItem);
            log.info("Added item to basket id={} itemId={} quantity={}",
                    basketId, entry.getKey(), entry.getValue());
        }
        touchBasket(basket);
        return toResponse(basket);
    }

    @Override
    @Transactional
    public BasketResponse removeItem(Long basketId, Long itemId) {
        Basket basket = basketRepository.findById(basketId)
                .orElseThrow(() -> new ResourceNotFoundException("Basket"));
        requireActive(basket);

        BasketItem basketItem = basketItemRepository
                .findByBasketIdAndPriceItemId(basketId, itemId)
                .orElseThrow(() -> new ResourceNotFoundException("BasketItem"));

        basket.getItems().remove(basketItem);
        log.info("Removed item from basket id={} itemId={}", basketId, itemId);
        touchBasket(basket);
        return toResponse(basket);
    }

    @Override
    @Transactional
    public BasketResponse close(Long basketId) {
        Basket basket = basketRepository.findById(basketId)
                .orElseThrow(() -> new ResourceNotFoundException("Basket"));
        if (basket.getStatus() == BasketStatus.ACTIVE) {
            basket.setStatus(BasketStatus.CLOSED);
            touchBasket(basket);
            basketRepository.save(basket);
            log.info("Closed basket id={}", basketId);
        }
        return toResponse(basket);
    }

    private BasketResponse toResponse(Basket basket) {
        return basketMapper.toResponse(basket, findAuditUsernames(List.of(basket)));
    }

    private List<BasketResponse> toResponses(List<Basket> baskets) {
        if (baskets.isEmpty()) {
            return List.of();
        }

        Map<UUID, String> auditUsernames = findAuditUsernames(baskets);
        return baskets.stream()
                .map(basket -> basketMapper.toResponse(basket, auditUsernames))
                .toList();
    }

    private Map<UUID, String> findAuditUsernames(List<Basket> baskets) {
        return auditUsernameResolver.findUsernames(baskets.stream()
                .flatMap(basket -> Stream.of(basket.getCreatedBy(), basket.getUpdatedBy()))
                .toList());
    }

    private void touchBasket(Basket basket) {
        UUID auditor = auditorAware.getCurrentAuditor()
                .orElseThrow(() -> new IllegalStateException(
                        "Basket content changes require an authenticated auditor"));
        basket.setUpdatedBy(auditor);
        basket.setUpdatedDate(Instant.now());
    }

    private void requireActive(Basket basket) {
        if (basket.getStatus() == BasketStatus.CLOSED) {
            throw new BasketClosedException();
        }
    }

}
