package com.paradoxdevs.grocery.integration;

import com.paradoxdevs.grocery.entity.AppUser;
import com.paradoxdevs.grocery.entity.Store;
import com.paradoxdevs.grocery.repository.AppUserRepository;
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
class StoreAuditApiTests {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Test
    void storeAuditResponsesReturnUsernamesAndDatabaseRetainsUuids() throws Exception {
        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "store-audit-user",
                                  "password": "StrongPassword123"
                                }
                                """))
                .andExpect(status().isCreated());

        MvcResult loginResult = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "store-audit-user",
                                  "password": "StrongPassword123"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode loginResponse = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginResponse.get("accessToken").asString();
        AppUser user = appUserRepository.findByUsername("store-audit-user").orElseThrow();

        MvcResult createResult = mockMvc.perform(post("/stores/store")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Market"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.createdDate").isNotEmpty())
                .andExpect(jsonPath("$.updatedDate").isNotEmpty())
                .andReturn();

        JsonNode createdResponse = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long storeId = createdResponse.get("id").asLong();
        Instant createdDate = Instant.parse(createdResponse.get("createdDate").asString());

        mockMvc.perform(get("/stores/store/{id}", storeId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.createdDate").value(createdDate.toString()));

        MvcResult listResult = mockMvc.perform(get("/stores")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode storeFromList = null;
        for (JsonNode listedStore : objectMapper.readTree(listResult.getResponse().getContentAsString())) {
            if (listedStore.get("id").asLong() == storeId) {
                storeFromList = listedStore;
                break;
            }
        }
        assertNotNull(storeFromList);
        assertEquals(user.getUsername(), storeFromList.get("createdBy").asString());
        assertEquals(user.getUsername(), storeFromList.get("updatedBy").asString());

        Store persistedStore = storeRepository.findById(storeId).orElseThrow();
        assertEquals(user.getUuid(), persistedStore.getCreatedBy());
        assertEquals(user.getUuid(), persistedStore.getUpdatedBy());
        assertNotNull(persistedStore.getCreatedDate());
        assertNotNull(persistedStore.getUpdatedDate());

        MvcResult updateResult = mockMvc.perform(put("/stores/store/{id}", storeId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Updated Market"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Market"))
                .andExpect(jsonPath("$.createdBy").value(user.getUsername()))
                .andExpect(jsonPath("$.updatedBy").value(user.getUsername()))
                .andExpect(jsonPath("$.createdDate").value(createdDate.toString()))
                .andExpect(jsonPath("$.updatedDate").isNotEmpty())
                .andReturn();

        Instant updatedDate = Instant.parse(
                objectMapper.readTree(updateResult.getResponse().getContentAsString())
                        .get("updatedDate").asString()
        );
        assertFalse(updatedDate.isBefore(createdDate));

        Store updatedStore = storeRepository.findById(storeId).orElseThrow();
        assertEquals(user.getUuid(), updatedStore.getCreatedBy());
        assertEquals(user.getUuid(), updatedStore.getUpdatedBy());
        assertEquals(createdDate, updatedStore.getCreatedDate());
        assertFalse(updatedStore.getUpdatedDate().isBefore(createdDate));
    }
}
