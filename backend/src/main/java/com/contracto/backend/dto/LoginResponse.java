package com.contracto.backend.dto;

public class LoginResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String username;
    private String email;
    private String role;
    private String status;
    private String aadhaarCard;
    private String contractorId;
    private String mlaId;
    private String assignedTaluka;

    public LoginResponse(String token, Long id, String username, String email, String role, 
                         String status, String aadhaarCard, String contractorId, String mlaId, String assignedTaluka) {
        this.token = token;
        this.id = id;
        this.username = username;
        this.email = email;
        this.role = role;
        this.status = status;
        this.aadhaarCard = aadhaarCard;
        this.contractorId = contractorId;
        this.mlaId = mlaId;
        this.assignedTaluka = assignedTaluka;
    }

    // Getters and Setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAadhaarCard() { return aadhaarCard; }
    public void setAadhaarCard(String aadhaarCard) { this.aadhaarCard = aadhaarCard; }

    public String getContractorId() { return contractorId; }
    public void setContractorId(String contractorId) { this.contractorId = contractorId; }

    public String getMlaId() { return mlaId; }
    public void setMlaId(String mlaId) { this.mlaId = mlaId; }

    public String getAssignedTaluka() { return assignedTaluka; }
    public void setAssignedTaluka(String assignedTaluka) { this.assignedTaluka = assignedTaluka; }
}
