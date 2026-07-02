package com.contracto.backend.controller;

import com.contracto.backend.model.Bid;
import com.contracto.backend.model.Expense;
import com.contracto.backend.model.ProgressUpdate;
import com.contracto.backend.repository.BidRepository;
import com.contracto.backend.repository.ExpenseRepository;
import com.contracto.backend.repository.ProgressUpdateRepository;
import com.contracto.backend.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/contractor")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ContractorController {

    @Autowired
    BidRepository bidRepository;

    @Autowired
    ExpenseRepository expenseRepository;

    @Autowired
    ProgressUpdateRepository progressUpdateRepository;

    @PostMapping("/submit-bid")
    public ResponseEntity<?> submitBid(@RequestBody Map<String, Object> payload) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        if (userDetails.getContractorId() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: You do not possess a valid Contractor License ID."));
        }

        Long workId = Long.valueOf(payload.get("workId").toString());
        
        if (bidRepository.existsByWorkIdAndContractorId(workId, userDetails.getContractorId())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: You have already submitted a bid for this project!"));
        }

        Bid bid = new Bid();
        bid.setWorkId(workId);
        bid.setContractorId(userDetails.getContractorId());
        bid.setContractorName(userDetails.getDisplayName());
        bid.setAmountBid(Double.valueOf(payload.get("amountBid").toString()));
        bid.setProposalDetails(payload.get("proposalDetails").toString());
        bid.setDocumentReport(payload.get("documentReport").toString());

        bidRepository.save(bid);

        return ResponseEntity.ok(Map.of("message", "Bid proposal submitted successfully!", "bid", bid));
    }

    @PostMapping("/log-expense")
    public ResponseEntity<?> logExpense(@RequestBody Map<String, Object> payload) {
        Long workId = Long.valueOf(payload.get("workId").toString());
        String materialName = payload.get("materialName").toString();
        Double amount = Double.valueOf(payload.get("amount").toString());

        Expense expense = new Expense();
        expense.setWorkId(workId);
        expense.setMaterialName(materialName);
        expense.setAmount(amount);
        expense.setDate(LocalDate.now());

        expenseRepository.save(expense);

        return ResponseEntity.ok(Map.of("message", "Material expense item logged in real-time!", "expense", expense));
    }

    @PostMapping("/upload-progress")
    public ResponseEntity<?> uploadProgress(@RequestBody Map<String, Object> payload) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Long workId = Long.valueOf(payload.get("workId").toString());
        Integer weekNumber = Integer.valueOf(payload.get("weekNumber").toString());
        String imageUrl = payload.get("imageUrl") != null ? payload.get("imageUrl").toString() : "";
        String statusDescription = payload.get("statusDescription").toString();

        ProgressUpdate update = new ProgressUpdate();
        update.setWorkId(workId);
        update.setReporterRole("contractor");
        update.setReporterName(userDetails.getDisplayName());
        update.setWeekNumber(weekNumber);
        update.setImageUrl(imageUrl);
        update.setStatusDescription(statusDescription);
        update.setTimestamp(LocalDateTime.now());

        progressUpdateRepository.save(update);

        return ResponseEntity.ok(Map.of("message", "Weekly progression report compiled into PDF!", "report", update));
    }
}
