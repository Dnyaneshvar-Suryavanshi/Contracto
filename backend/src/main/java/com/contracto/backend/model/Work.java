package com.contracto.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "works")
public class Work {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String title;

    @NotBlank
    private String shortDescription;

    @NotBlank
    @Column(columnDefinition = "TEXT")
    private String description;

    @NotBlank
    private String country;

    @NotBlank
    private String state;

    @NotBlank
    private String district;

    @NotBlank
    private String taluka;

    @NotBlank
    private String villageOrCity;

    @NotNull
    private Double fundAssigned;

    // Status: "proposed" | "bidding" | "assigned" | "completed"
    @NotBlank
    private String status = "proposed";

    @NotBlank
    private String proposedByMlaId;

    private String assignedContractorId;

    @Column(columnDefinition = "TEXT")
    private String selectionBasis;

    // Constructors
    public Work() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getShortDescription() { return shortDescription; }
    public void setShortDescription(String shortDescription) { this.shortDescription = shortDescription; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getTaluka() { return taluka; }
    public void setTaluka(String taluka) { this.taluka = taluka; }

    public String getVillageOrCity() { return villageOrCity; }
    public void setVillageOrCity(String villageOrCity) { this.villageOrCity = villageOrCity; }

    public Double getFundAssigned() { return fundAssigned; }
    public void setFundAssigned(Double fundAssigned) { this.fundAssigned = fundAssigned; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getProposedByMlaId() { return proposedByMlaId; }
    public void setProposedByMlaId(String proposedByMlaId) { this.proposedByMlaId = proposedByMlaId; }

    public String getAssignedContractorId() { return assignedContractorId; }
    public void setAssignedContractorId(String assignedContractorId) { this.assignedContractorId = assignedContractorId; }

    public String getSelectionBasis() { return selectionBasis; }
    public void setSelectionBasis(String selectionBasis) { this.selectionBasis = selectionBasis; }
}
