package com.contracto.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "bids")
public class Bid {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    private Long workId;

    @NotBlank
    private String contractorId;

    @NotBlank
    private String contractorName;

    @NotNull
    private Double amountBid;

    @NotBlank
    @Column(columnDefinition = "TEXT")
    private String proposalDetails;

    @NotBlank
    @Column(columnDefinition = "TEXT")
    private String documentReport;

    // Constructors
    public Bid() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getWorkId() { return workId; }
    public void setWorkId(Long workId) { this.workId = workId; }

    public String getContractorId() { return contractorId; }
    public void setContractorId(String contractorId) { this.contractorId = contractorId; }

    public String getContractorName() { return contractorName; }
    public void setContractorName(String contractorName) { this.contractorName = contractorName; }

    public Double getAmountBid() { return amountBid; }
    public void setAmountBid(Double amountBid) { this.amountBid = amountBid; }

    public String getProposalDetails() { return proposalDetails; }
    public void setProposalDetails(String proposalDetails) { this.proposalDetails = proposalDetails; }

    public String getDocumentReport() { return documentReport; }
    public void setDocumentReport(String documentReport) { this.documentReport = documentReport; }
}
