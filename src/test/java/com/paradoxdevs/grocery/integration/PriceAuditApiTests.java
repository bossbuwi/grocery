package com.paradoxdevs.grocery.integration;

import com.paradoxdevs.grocery.entity.AppUser;
import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.entity.Price;
import com.paradoxdevs.grocery.entity.Store;
import com.paradoxdevs.grocery.repository.AppUserRepository;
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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PriceAuditApiTests {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private PriceRepository priceRepository;

    @Autowired
    private PriceHistoryRepository priceHistoryRepository;

    @Test
    void priceAuditAndHistoryResponsesReturnUsernamesAndStoreUuids() throws Exception {
        String token = login("price-audit-user");
        AppUser user = appUserRepository.findByUsername("price-audit-user").orElseThrow();
        Item item = itemRepository.save(item("Milk"));
        Store store = storeRepository.save(store("Market"));

        MvcResult createResult = mockMvc.perform(post("/prices/price")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(priceRequest(item.getId(), store.getId(), "3.49")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.createdDate").isNotEmpty())
                .andExpect(jsonPath("$.updatedDate").isNotEmpty())
                .andReturn();
        long priceId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(put("/prices/price/{id}", priceId)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(priceRequest(item.getId(), store.getId(), "4.25")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.price").value(4.25));

        mockMvc.perform(get("/prices/history")
                        .header("Authorization", bearer(token))
                        .param("itemId", item.getId().toString())
                        .param("storeId", store.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].changedBy").value(user.getUsername()))
                .andExpect(jsonPath("$[1].changedBy").value(user.getUsername()))
                .andExpect(jsonPath("$[1].oldPrice").value(3.49))
                .andExpect(jsonPath("$[1].newPrice").value(4.25));

        Price persistedPrice = priceRepository.findById(priceId).orElseThrow();
        assertEquals(user.getUuid(), persistedPrice.getCreatedBy());
        assertEquals(user.getUuid(), persistedPrice.getUpdatedBy());
        assertNotNull(persistedPrice.getCreatedDate());
        assertNotNull(persistedPrice.getUpdatedDate());
        var persistedEvents = priceHistoryRepository.findAll();
        assertEquals(2, persistedEvents.size());
        assertEquals(user.getUuid(), persistedEvents.getFirst().getChangedBy());
    }

    private String login(String username) throws Exception {
        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "%s",
                                  "password": "StrongPassword123"
                                }
                                """.formatted(username)))
                .andExpect(status().isCreated());

        MvcResult result = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "%s",
                                  "password": "StrongPassword123"
                                }
                                """.formatted(username)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode response = objectMapper.readTree(result.getResponse().getContentAsString());
        return response.get("accessToken").asString();
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }

    private String priceRequest(Long itemId, Long storeId, String amount) {
        return """
                {
                  "itemId": %d,
                  "storeId": %d,
                  "price": %s
                }
                """.formatted(itemId, storeId, amount);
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
}
