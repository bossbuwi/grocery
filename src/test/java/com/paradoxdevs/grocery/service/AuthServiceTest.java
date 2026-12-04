package com.paradoxdevs.grocery.service;

import com.paradoxdevs.grocery.api.request.LoginRequest;
import com.paradoxdevs.grocery.api.request.RegisterRequest;
import com.paradoxdevs.grocery.entity.AppUser;
import com.paradoxdevs.grocery.repository.AppUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;

import java.sql.SQLException;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    private AppUserRepository appUserRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtEncoder jwtEncoder;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                appUserRepository,
                passwordEncoder,
                authenticationManager,
                jwtEncoder,
                900
        );
    }

    @Test
    void registerPropagatesDatabaseConstraintViolation() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("user");
        request.setPassword("StrongPassword123");
        DataIntegrityViolationException databaseException = new DataIntegrityViolationException(
                "duplicate username",
                new SQLException(
                        "ERROR: duplicate key value violates unique constraint \"uk_app_users_username\"\n"
                                + "Detail: Key (username)=(user) already exists.",
                        "23505"
                )
        );
        when(appUserRepository.existsByUsername("user")).thenReturn(false);
        when(passwordEncoder.encode("StrongPassword123")).thenReturn("encoded");
        when(appUserRepository.saveAndFlush(any())).thenThrow(databaseException);

        DataIntegrityViolationException thrown = assertThrows(
                DataIntegrityViolationException.class,
                () -> authService.register(request)
        );

        assertSame(databaseException, thrown);
    }

    @Test
    void appUserProvidesOnlyTheUserRoleAuthority() {
        AppUser appUser = new AppUser();

        assertEquals(
                List.of(new SimpleGrantedAuthority("ROLE_USER")),
                appUser.getAuthorities()
        );
    }

    @Test
    void loginSeparatesRolesAndAuthenticationMethodClaims() {
        LoginRequest request = new LoginRequest();
        request.setUsername("user");
        request.setPassword("StrongPassword123");

        Authentication authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("user");
        UUID userUuid = UUID.randomUUID();
        AppUser appUser = new AppUser();
        appUser.setUuid(userUuid);
        when(authentication.getPrincipal()).thenReturn(appUser);
        List<GrantedAuthority> authorities = List.of(
                new SimpleGrantedAuthority("ROLE_USER"),
                new SimpleGrantedAuthority("ROLE_ADMIN"),
                new SimpleGrantedAuthority("FACTOR_PASSWORD")
        );
        when(authentication.getAuthorities()).thenAnswer(invocation -> authorities);
        when(authenticationManager.authenticate(any())).thenReturn(authentication);

        Jwt encodedJwt = mock(Jwt.class);
        when(encodedJwt.getTokenValue()).thenReturn("encoded-token");
        when(jwtEncoder.encode(any(JwtEncoderParameters.class))).thenReturn(encodedJwt);

        authService.login(request);

        ArgumentCaptor<JwtEncoderParameters> parametersCaptor =
                ArgumentCaptor.forClass(JwtEncoderParameters.class);
        verify(jwtEncoder).encode(parametersCaptor.capture());
        assertEquals(
                userUuid.toString(),
                parametersCaptor.getValue().getClaims().getClaim("uuid")
        );
        assertEquals(
                List.of("ROLE_USER", "ROLE_ADMIN"),
                parametersCaptor.getValue().getClaims().getClaim("roles")
        );
        assertEquals(
                List.of("pwd"),
                parametersCaptor.getValue().getClaims().getClaim("amr")
        );
        assertNull(parametersCaptor.getValue().getClaims().getClaim("scope"));
    }
}
