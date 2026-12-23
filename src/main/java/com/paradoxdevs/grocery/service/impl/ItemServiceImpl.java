package com.paradoxdevs.grocery.service.impl;

import com.paradoxdevs.grocery.api.request.ItemRequest;
import com.paradoxdevs.grocery.api.response.ItemReadResponse;
import com.paradoxdevs.grocery.api.response.ItemResponse;
import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.error.exception.ResourceHasChildrenException;
import com.paradoxdevs.grocery.error.exception.ResourceNotFoundException;
import com.paradoxdevs.grocery.mapper.ItemMapper;
import com.paradoxdevs.grocery.repository.BasketItemRepository;
import com.paradoxdevs.grocery.repository.ItemRepository;
import com.paradoxdevs.grocery.repository.PriceRepository;
import com.paradoxdevs.grocery.service.AuditUsernameResolver;
import com.paradoxdevs.grocery.service.ItemService;
import com.paradoxdevs.grocery.service.PriceHistoryService;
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
public class ItemServiceImpl implements ItemService {
    private final ItemRepository itemRepository;
    private final PriceRepository priceRepository;
    private final BasketItemRepository basketItemRepository;
    private final AuditUsernameResolver auditUsernameResolver;
    private final PriceHistoryService priceHistoryService;
    private final ItemMapper itemMapper;

    public ItemServiceImpl(
            ItemRepository itemRepository,
            PriceRepository priceRepository,
            BasketItemRepository basketItemRepository,
            AuditUsernameResolver auditUsernameResolver,
            PriceHistoryService priceHistoryService,
            ItemMapper itemMapper
    ) {
        this.itemRepository = itemRepository;
        this.priceRepository = priceRepository;
        this.basketItemRepository = basketItemRepository;
        this.auditUsernameResolver = auditUsernameResolver;
        this.priceHistoryService = priceHistoryService;
        this.itemMapper = itemMapper;
    }

    @Override
    public ItemResponse create(ItemRequest itemRequest) {
        Item item = new Item();
        item.setName(itemRequest.getName());
        item.setBarcode(itemRequest.getBarcode());

        Item savedItem = itemRepository.save(item);
        log.info("Created item id={}", savedItem.getId());
        return itemMapper.toResponse(savedItem, findAuditUsernames(List.of(savedItem)));
    }

    @Override
    public ItemResponse updateById(Long id, ItemRequest itemRequest) {
        return itemRepository.findById(id)
                .map(item -> {
                    item.setName(itemRequest.getName());
                    item.setBarcode(itemRequest.getBarcode());
                    Item updatedItem = itemRepository.save(item);
                    log.info("Updated item id={}", updatedItem.getId());
                    return itemMapper.toResponse(updatedItem, findAuditUsernames(List.of(updatedItem)));
                })
                .orElseThrow(() -> new ResourceNotFoundException("Item"));
    }

    @Override
    public ItemReadResponse findById(Long id) {
        return itemRepository.findById(id)
                .map(item -> findReadResponses(List.of(item)).getFirst())
                .orElseThrow(() -> new ResourceNotFoundException("Item"));
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item"));

        long basketItemCount = basketItemRepository.countByPriceItemId(id);
        if (basketItemCount > 0) {
            throw new ResourceHasChildrenException(basketItemCount, "BasketItem");
        }

        List<Price> prices = priceRepository.findAllByItemIdIn(List.of(id));
        priceHistoryService.recordDeleted(prices);
        priceRepository.deleteByItemId(id);
        itemRepository.delete(item);
        log.info("Deleted item id={}", id);
    }

    @Override
    public List<ItemReadResponse> findAll() {
        return findReadResponses(itemRepository.findAll());
    }

    private List<ItemReadResponse> findReadResponses(List<Item> items) {
        if (items.isEmpty()) {
            return List.of();
        }

        List<Long> itemIds = items.stream()
                .map(Item::getId)
                .toList();
        Map<Long, List<Price>> pricesByItemId = priceRepository
                .findAllByItemIdIn(itemIds)
                .stream()
                .collect(Collectors.groupingBy(price -> price.getItem().getId()));
        Map<UUID, String> auditUsernames = findAuditUsernames(items);

        return items.stream()
                .map(item -> itemMapper.toReadResponse(
                        item,
                        pricesByItemId.getOrDefault(item.getId(), List.of()),
                        auditUsernames
                ))
                .toList();
    }

    private Map<UUID, String> findAuditUsernames(List<Item> items) {
        return auditUsernameResolver.findUsernames(items.stream()
                .flatMap(item -> Stream.of(item.getCreatedBy(), item.getUpdatedBy()))
                .toList());
    }
}
