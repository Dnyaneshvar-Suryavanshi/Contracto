package com.contracto.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 100)
    private String username;

    @NotBlank
    @Size(max = 100)
    @Email
    @Column(unique = true)
    private String email;

    @NotBlank
    @Size(max = 120)
    private String password;

    @NotBlank
    @Size(min = 12, max = 12)
    @Column(unique = true)
    private String aadhaarCard;

    // Role values: "user" | "contractor" | "mla" | "admin"
    @NotBlank
    private String role = "user";

    // Status values: "active" | "pending_contractor" | "suspended"
    @NotBlank
    private String status = "active";

    @Column(unique = true)
    private String contractorId;

    @Column(unique = true)
    private String mlaId;

    private String assignedTaluka;

    // Constructors
    public User() {}

    public User(String username, String email, String password, String aadhaarCard) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.aadhaarCard = aadhaarCard;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getAadhaarCard() { return aadhaarCard; }
    public void setAadhaarCard(String aadhaarCard) { this.aadhaarCard = aadhaarCard; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getContractorId() { return contractorId; }
    public void setContractorId(String contractorId) { this.contractorId = contractorId; }

    public String getMlaId() { return mlaId; }
    public void setMlaId(String mlaId) { this.mlaId = mlaId; }

    public String getAssignedTaluka() { return assignedTaluka; }
    public void setAssignedTaluka(String assignedTaluka) { this.assignedTaluka = assignedTaluka; }
}
