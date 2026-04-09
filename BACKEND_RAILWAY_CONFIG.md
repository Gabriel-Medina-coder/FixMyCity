# Configuración de Backend para Railway + Frontend (Web)

## Resumen

El frontend ahora usa **Bearer token en header Authorization** en lugar de depender solo de cookie. Backend ya lee JWT de ambos lugares (cookie + header), así que es **compatible sin cambios obligatorios**. Sin embargo, para optimizar Railway + CORS, se recomienda:

---

## CORS en Spring Security

Asegurate que CORS esté configurado así:

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    
    // Orígenes permitidos (NO usar "*" con credenciales)
    config.setAllowedOrigins(List.of(
        "https://tu-frontend-prod.com",
        "https://tu-otro-dominio.com",
        "http://localhost:5173"  // dev local
    ));
    
    // Métodos HTTP
    config.setAllowedMethods(List.of(
        "GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"
    ));
    
    // Headers permitidos (importante para Authorization)
    config.setAllowedHeaders(List.of(
        "Authorization",
        "Content-Type",
        "X-Requested-With"
    ));
    
    // Exponer headers
    config.setExposedHeaders(List.of(
        "Set-Cookie",
        "Authorization"
    ));
    
    // CRÍTICO para cookies
    config.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return source;
}
```

---

## Login Endpoint (Opcional mejora)

Si quieres que el frontend lea token TAMBIÉN de cookie (para mobile apps), mejora el endpoint de login:

```java
import org.springframework.http.ResponseCookie;
import org.springframework.http.HttpHeaders;

@PostMapping("/login")
public ResponseEntity<?> login(
        @Valid @RequestBody LoginRequest request,
        HttpServletResponse httpResponse) {

    AuthResponse authResponse = authService.login(request);

    // Cookie httpOnly + secure (cross-site seguro)
    ResponseCookie cookie = ResponseCookie.from("jwt", authResponse.getToken())
            .httpOnly(true)
            .secure(true)           // Railway usa HTTPS
            .path("/")
            .maxAge(60 * 15)        // 15 min
            .sameSite("None")       // Cross-site
            .build();

    httpResponse.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

    // Devuelve token en JSON (para web + mobile)
    return StandardResponse.toStandardResponse(
            HttpStatus.OK,
            "Inicio de sesión exitoso",
            authResponse
    );
}
```

---

## Logout Endpoint (Importante)

Asegurate de limpiar la cookie correctamente:

```java
@PostMapping("/logout")
public ResponseEntity<?> logout(HttpServletResponse httpResponse) {
    // Borra cookie con los mismos atributos que login
    ResponseCookie cookie = ResponseCookie.from("jwt", "")
            .httpOnly(true)
            .secure(true)
            .path("/")
            .maxAge(0)              // Expira inmediatamente
            .sameSite("None")
            .build();

    httpResponse.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

    return StandardResponse.toStandardResponse(
            HttpStatus.OK,
            "Logout exitoso",
            null
    );
}
```

---

## JWT Filter (Dual Read)

Tu filter JWT debe leer token de ambos lugares:

```java
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            // 1. Intenta leer desde Authorization header
            String token = extractTokenFromHeader(request);
            
            // 2. Si no está, intenta desde cookie
            if (token == null) {
                token = extractTokenFromCookie(request);
            }
            
            if (token != null && validateToken(token)) {
                // Procesar autenticación
                // ...
            }
        } catch (Exception e) {
            // Log error
        }
        
        filterChain.doFilter(request, response);
    }

    private String extractTokenFromHeader(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }

    private String extractTokenFromCookie(HttpServletRequest request) {
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("jwt".equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }
}
```

---

## En Railway

1. **Variables de entorno** (si usas CORS dinámico):
   ```
   ALLOWED_ORIGINS=https://tu-frontend.com,http://localhost:5173
   ```

2. **HTTPS automático:** Railway proxy termina SSL, así que `secure=true` y `sameSite=None` funcionan correctamente.

3. **Redeploy:** Después de cambios, haz deploy normal:
   ```bash
   git push
   ```

---

## Resumen de Compatibilidad

| Escenario | Frontend (Web) | Backend (Dual) | Status |
|-----------|----------------|----------------|--------|
| Token en localStorage | ✅ Envía Bearer | ✅ Lee Bearer | ✅ Funciona |
| Token en cookie | ✅ Almacena | ✅ Lee cookie | ✅ Compatible |
| Mobile app (Bearer) | N/A | ✅ Lee Bearer | ✅ Compatible |
| Mobile app (Cookie) | N/A | ✅ Lee cookie | ✅ Compatible |

---

## ¿Necesito hacer cambios obligatorios?

**No.** Backend ya soporta Bearer (ya lo usas para mobile). Frontend ahora también.

**Lo recomendado:** Asegurar que CORS esté bien configurado según lo arriba (es lo más crítico en Railway).


