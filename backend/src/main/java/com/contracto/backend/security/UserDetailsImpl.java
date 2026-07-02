package com.contracto.backend.security;

import com.contracto.backend.model.User;
import com.fasterxml.jackson.annotation.JsonIgnore;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Collection;
import java.util.Collections;
import java.util.Objects;

public class UserDetailsImpl implements UserDetails {

    private Long id;
    private String username;
    private String email;
    
    @JsonIgnore
    private String password;
    private String aadhaarCard;
    private String role;
    private String status;
    private String contractorId;
    private String mlaId;
    private String assignedTaluka;

    private Collection<? extends GrantedAuthority> authorities;

    public UserDetailsImpl(Long id, String username, String email, String password, 
                            String aadhaarCard, String role, String status, 
                            String contractorId, String mlaId, String assignedTaluka,
                            Collection<? extends GrantedAuthority> authorities) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
        this.aadhaarCard = aadhaarCard;
        this.role = role;
        this.status = status;
        this.contractorId = contractorId;
        this.mlaId = mlaId;
        this.assignedTaluka = assignedTaluka;
        this.authorities = authorities;
    }

    public static UserDetailsImpl build(User user) {
        GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().toUpperCase());

        return new UserDetailsImpl(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getPassword(),
                user.getAadhaarCard(),
                user.getRole(),
                user.getStatus(),
                user.getContractorId(),
                user.getMlaId(),
                user.getAssignedTaluka(),
                Collections.singletonList(authority)
        );
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() { return authorities; }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getAadhaarCard() { return aadhaarCard; }
    public String getRole() { return role; }
    public String getStatus() { return status; }
    public String getContractorId() { return contractorId; }
    public String getMlaId() { return mlaId; }
    public String getAssignedTaluka() { return assignedTaluka; }

    @Override
    public String getPassword() { return password; }

    @Override
    public String getUsername() { return email; } // Authentication uses email as username in Spring Security

    public String getDisplayName() { return username; } // Actual user's name

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return !Objects.equals(status, "suspended"); }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return true; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        UserDetailsImpl user = (UserDetailsImpl) o;
        return Objects.equals(id, user.id);
    }
}
