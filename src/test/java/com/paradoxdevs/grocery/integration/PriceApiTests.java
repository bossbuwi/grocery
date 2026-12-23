package com.paradoxdevs.grocery.integration;

import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.entity.Store;
import com.paradoxdevs.grocery.error.ErrorCode;
import com.paradoxdevs.grocery.repository.ItemRepository;
import com.paradoxdevs.grocery.repository.PriceHistoryRepository;
import com.paradoxdevs.grocery.repository.PriceRepository;
import com.paradoxdevs.grocery.repository.StoreRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@Transactional
class PriceApiTests {
    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private PriceRepository priceRepository;

    @Autowired
    private PriceHistoryRepository priceHistoryRepository;

    @Test
    void retainsCreateUpdateAndDeleteHistoryAfterPriceAndItemDeletion() throws Exception {
        Item item = itemRepository.save(item("Milk"));
        Store store = storeRepository.save(store("Market"));

        MvcResult createResult = mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(item.getId(), store.getId(), "3.49")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdDate").isNotEmpty())
                .andExpect(jsonPath("$.updatedDate").isNotEmpty())
                .andReturn();
        long priceId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(put("/prices/price/{id}", priceId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(item.getId(), store.getId(), "4.25")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(4.25))
                .andExpect(jsonPath("$.createdDate").isNotEmpty())
                .andExpect(jsonPath("$.updatedDate").isNotEmpty());

        mockMvc.perform(get("/prices/history")
                        .param("itemId", item.getId().toString())
                        .param("storeId", store.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].eventType").value("CREATED"))
                .andExpect(jsonPath("$[0].oldPrice").doesNotExist())
                .andExpect(jsonPath("$[0].newPrice").value(3.49))
                .andExpect(jsonPath("$[1].eventType").value("UPDATED"))
                .andExpect(jsonPath("$[1].oldPrice").value(3.49))
                .andExpect(jsonPath("$[1].newPrice").value(4.25));

        mockMvc.perform(delete("/prices/price/{id}", priceId))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/prices/history")
                        .param("itemId", item.getId().toString())
                        .param("storeId", store.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[2].eventType").value("DELETED"))
                .andExpect(jsonPath("$[2].oldPrice").value(4.25));

        MvcResult recreateResult = mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(item.getId(), store.getId(), "5.00")))
                .andExpect(status().isCreated())
                .andReturn();
        long nextPriceId = objectMapper.readTree(recreateResult.getResponse().getContentAsString())
                .get("id").asLong();
        assertTrue(nextPriceId > 0);

        mockMvc.perform(delete("/items/item/{id}", item.getId()))
                .andExpect(status().isNoContent());
        assertFalse(priceRepository.existsById(nextPriceId));
        assertEquals(5, priceHistoryRepository.count());
        mockMvc.perform(get("/prices/history")
                        .param("itemId", item.getId().toString())
                        .param("storeId", store.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)))
                .andExpect(jsonPath("$[4].eventType").value("DELETED"))
                .andExpect(jsonPath("$[4].oldPrice").value(5.00));
    }

    @Test
    void recordsBothItemStorePairsWhenMovingAPrice() throws Exception {
        Item oldItem = itemRepository.save(item("Old item"));
        Item newItem = itemRepository.save(item("New item"));
        Store oldStore = storeRepository.save(store("Old store"));
        Store newStore = storeRepository.save(store("New store"));

        MvcResult createResult = mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(oldItem.getId(), oldStore.getId(), "3.49")))
                .andExpect(status().isCreated())
                .andReturn();
        long priceId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(put("/prices/price/{id}", priceId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(newItem.getId(), newStore.getId(), "4.25")))
                .andExpect(status().isOk());

        mockMvc.perform(get("/prices/history")
                        .param("itemId", oldItem.getId().toString())
                        .param("storeId", oldStore.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[1].oldItemId").value(oldItem.getId()))
                .andExpect(jsonPath("$[1].oldStoreId").value(oldStore.getId()))
                .andExpect(jsonPath("$[1].newItemId").value(newItem.getId()))
                .andExpect(jsonPath("$[1].newStoreId").value(newStore.getId()));

        mockMvc.perform(get("/prices/history")
                        .param("itemId", newItem.getId().toString())
                        .param("storeId", newStore.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].eventType").value("UPDATED"));
    }

    @Test
    void createsListsFetchesUpdatesAndDeletesPrice() throws Exception {
        Item firstItem = itemRepository.save(item("Milk"));
        Item secondItem = itemRepository.save(item("Bread"));
        Store firstStore = storeRepository.save(store("Market A"));
        Store secondStore = storeRepository.save(store("Market B"));

        String createRequest = requestJson(firstItem.getId(), firstStore.getId(), "3.49");
        mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createRequest))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.itemId").value(firstItem.getId()))
                .andExpect(jsonPath("$.storeId").value(firstStore.getId()))
                .andExpect(jsonPath("$.price").value(3.49));
        long priceId = priceRepository.findAll().getFirst().getId();

        mockMvc.perform(get("/prices/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].itemId").value(firstItem.getId()));

        mockMvc.perform(get("/prices/price/{id}", priceId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.storeId").value(firstStore.getId()));

        mockMvc.perform(put("/prices/price/{id}", priceId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(secondItem.getId(), secondStore.getId(), "4.25")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.itemId").value(secondItem.getId()))
                .andExpect(jsonPath("$.storeId").value(secondStore.getId()))
                .andExpect(jsonPath("$.price").value(4.25));

        mockMvc.perform(delete("/prices/price/{id}", priceId))
                .andExpect(status().isNoContent());
        assertFalse(priceRepository.existsById(priceId));
    }

    @Test
    void rejectsMissingRelationsDuplicatePairsAndInvalidPrices() throws Exception {
        Item item = itemRepository.save(item("Milk"));
        Store store = storeRepository.save(store("Market"));

        mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(999L, store.getId(), "3.49")))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(item.getId(), store.getId(), "3.49")))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(item.getId(), store.getId(), "4.49")))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/prices/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(item.getId(), store.getId(), "0")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void returnsNotFoundForUnknownPriceOnReadUpdateAndDelete() throws Exception {
        mockMvc.perform(get("/prices/price/{id}", 404L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(ErrorCode.RESOURCE_NOT_FOUND.getCode()))
                .andExpect(jsonPath("$.message").value("The requested Price resource was not found."));
        mockMvc.perform(put("/prices/price/{id}", 404L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson(1L, 1L, "1.00")))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(ErrorCode.RESOURCE_NOT_FOUND.getCode()))
                .andExpect(jsonPath("$.message").value("The requested Price resource was not found."));
        mockMvc.perform(delete("/prices/price/{id}", 404L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(ErrorCode.RESOURCE_NOT_FOUND.getCode()))
                .andExpect(jsonPath("$.message").value("The requested Price resource was not found."));
    }

    @Test
    void returnsNotFoundWhenPriceIdIsOmittedOrRouteDoesNotExist() throws Exception {
        mockMvc.perform(delete("/prices/price/"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(ErrorCode.RESOURCE_NOT_FOUND.getCode()))
                .andExpect(jsonPath("$.message").value("The requested resource was not found."));

        mockMvc.perform(get("/not-a-route"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(ErrorCode.RESOURCE_NOT_FOUND.getCode()));
    }

    private Item item(String name) {
        Item item = new Item();
        item.setName(name);
        return item;
    }

    private Store store(String name) {
        Store store = new Store();
        store.setName(name);
        return store;
    }

    private String requestJson(Long itemId, Long storeId, String price) {
        return """
                {
                  "itemId": %d,
                  "storeId": %d,
                  "price": %s
                }
                """.formatted(itemId, storeId, price);
    }
}
