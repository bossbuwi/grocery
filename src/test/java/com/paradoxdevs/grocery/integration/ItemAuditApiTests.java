package com.paradoxdevs.grocery.integration;

import com.paradoxdevs.grocery.entity.AppUser;
import com.paradoxdevs.grocery.entity.Item;
import com.paradoxdevs.grocery.repository.AppUserRepository;
import com.paradoxdevs.grocery.repository.ItemRepository;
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

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ItemAuditApiTests {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private ItemRepository itemRepository;

    @Test
    void itemCreateAndUpdateRecordAuthenticatedUserAndTimestamps() throws Exception {
        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "item-audit-user",
                                  "password": "StrongPassword123"
                                }
                                """))
                .andExpect(status().isCreated());

        MvcResult loginResult = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "item-audit-user",
                                  "password": "StrongPassword123"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode loginResponse = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginResponse.get("accessToken").asText();
        AppUser user = appUserRepository.findByUsername("item-audit-user").orElseThrow();

        MvcResult createResult = mockMvc.perform(post("/items/item")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Milk",
                                  "barcode": "0001234567890"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.createdDate").isNotEmpty())
                .andExpect(jsonPath("$.updatedDate").isNotEmpty())
                .andReturn();

        JsonNode createdResponse = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long itemId = createdResponse.get("id").asLong();
        Instant createdDate = Instant.parse(createdResponse.get("createdDate").asString());

        mockMvc.perform(get("/items/item/{id}", itemId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.createdDate").value(createdDate.toString()))
                .andExpect(jsonPath("$.updatedDate").isNotEmpty());

        MvcResult listResult = mockMvc.perform(get("/items")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode itemFromList = null;
        for (JsonNode listedItem : objectMapper.readTree(listResult.getResponse().getContentAsString())) {
            if (listedItem.get("id").asLong() == itemId) {
                itemFromList = listedItem;
                break;
            }
        }
        assertNotNull(itemFromList);
        assertEquals(user.getUsername(), itemFromList.get("createdBy").asString());
        assertEquals(user.getUsername(), itemFromList.get("updatedBy").asString());

        Item persistedItem = itemRepository.findById(itemId).orElseThrow();
        assertEquals(user.getUuid(), persistedItem.getCreatedBy());
        assertEquals(user.getUuid(), persistedItem.getUpdatedBy());
        assertNotNull(persistedItem.getCreatedDate());
        assertNotNull(persistedItem.getUpdatedDate());

        MvcResult updateResult = mockMvc.perform(put("/items/item/{id}", itemId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Whole milk",
                                  "barcode": "0001234567890"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Whole milk"))
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.createdDate").value(createdDate.toString()))
                .andExpect(jsonPath("$.updatedDate").isNotEmpty())
                .andReturn();
        JsonNode updatedResponse = objectMapper.readTree(updateResult.getResponse().getContentAsString());
        Instant updatedDate = Instant.parse(updatedResponse.get("updatedDate").asString());
        assertFalse(updatedDate.isBefore(createdDate));

        Item updatedItem = itemRepository.findById(itemId).orElseThrow();
        assertEquals(user.getUuid(), updatedItem.getCreatedBy());
        assertEquals(user.getUuid(), updatedItem.getUpdatedBy());
        assertEquals(createdDate, updatedItem.getCreatedDate());
        assertFalse(updatedItem.getUpdatedDate().isBefore(createdDate));
    }
}
