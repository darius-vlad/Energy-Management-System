package com.example.demo.config;

import com.example.demo.security.CustomUserPrincipal;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
public class HeadersAuthenticationFilter extends OncePerRequestFilter {


    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String username = request.getHeader("X-User-Name");
        String rolesHeader = request.getHeader("X-User-Roles");
        String personIdHeader = request.getHeader("X-PERSON-ID");
        System.out.println("--- Inside HeadersAuthenticationFilter ---");
        System.out.println("Request URI: " + request.getRequestURI());
        System.out.println("X-User-Name Header value: '" + username + "'");
        System.out.println("X-User-Roles Header value: '" + rolesHeader + "'");
        System.out.println("Person Id Header " + personIdHeader);
        if (StringUtils.hasText(username) && StringUtils.hasText(rolesHeader)) {
            List<SimpleGrantedAuthority> authorities = Arrays.stream(
                            rolesHeader
                                    .replace("[", "")
                                    .replace("]", "")
                                    .replace("\"", "")
                                    .split(",")
                    )
                    .map(String::trim)
                    .filter(StringUtils::hasText)
                    .map(role -> {

                        if (role.startsWith("ROLE_")) {
                            return new SimpleGrantedAuthority(role);
                        }
                        return new SimpleGrantedAuthority("ROLE_" + role);
                    })
                    .collect(Collectors.toList());


            UUID personId = UUID.fromString(personIdHeader);
            UserDetails userDetails = new CustomUserPrincipal(personId, username, authorities);

            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    userDetails, null, userDetails.getAuthorities()
            );
            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

            SecurityContextHolder.getContext().setAuthentication(authentication);
        } else {
            System.out.println("Headers not found, proceeding without authentication.");
        }

        filterChain.doFilter(request, response);
    }
}
