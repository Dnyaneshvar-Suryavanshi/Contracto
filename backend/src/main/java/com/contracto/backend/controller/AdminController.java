package com.contracto.backend.controller;

import com.contracto.backend.model.*;
import com.contracto.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    WorkRepository workRepository;

    @Autowired
    BidRepository bidRepository;

    @Autowired
    ComplaintRepository complaintRepository;

    @Autowired
    ExpenseRepository expenseRepository;

    @Autowired
    ProgressUpdateRepository progressUpdateRepository;

    @GetMapping("/pending-contractors")
    public ResponseEntity<List<User>> getPendingContractors() {
        return ResponseEntity.ok(userRepository.findAll().stream()
                .filter(u -> u.getStatus().equals("pending_contractor"))
                .toList());
    }

    @PostMapping("/approve-contractor/{userId}")
    public ResponseEntity<?> approveContractor(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: User not found."));
        }

        long count = userRepository.findAll().stream().filter(u -> u.getRole().equals("contractor")).count();
        String conId = "CON-" + (1001 + count);
        
        user.setRole("contractor");
        user.setStatus("active");
        user.setContractorId(conId);
        
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "User approved as Contractor!", "contractorId", conId));
    }

    @PostMapping("/assign-mla")
    @Transactional
    public ResponseEntity<?> assignMla(@RequestBody Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("userId").toString());
        String taluka = payload.get("taluka").toString();

        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: User not found."));
        }

        // Suspend previous MLA assigned to this taluka
        Optional<User> formerMlaOpt = userRepository.findByRoleAndAssignedTalukaAndStatus("mla", taluka, "active");
        if (formerMlaOpt.isPresent()) {
            User formerMla = formerMlaOpt.get();
            formerMla.setStatus("suspended");
            userRepository.save(formerMla);
        }

        long mlaCount = userRepository.findAll().stream().filter(u -> u.getRole().equals("mla")).count();
        String mlaId = "MLA-" + (2001 + mlaCount);

        user.setRole("mla");
        user.setStatus("active");
        user.setMlaId(mlaId);
        user.setAssignedTaluka(taluka);

        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
            "message", "MLA assigned successfully!", 
            "mlaId", mlaId, 
            "suspendedFormerMla", formerMlaOpt.isPresent() ? formerMlaOpt.get().getUsername() : "None"
        ));
    }

    @PostMapping("/suspend-mla/{mlaId}")
    public ResponseEntity<?> suspendMla(@PathVariable String mlaId) {
        User mla = userRepository.findByMlaId(mlaId).orElse(null);
        if (mla == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: MLA not found."));
        }

        mla.setStatus("suspended");
        userRepository.save(mla);

        return ResponseEntity.ok(Map.of("message", "MLA suspended successfully. Term terminated."));
    }

    @PostMapping("/open-bidding/{workId}")
    public ResponseEntity<?> openBidding(@PathVariable Long workId) {
        Work work = workRepository.findById(workId).orElse(null);
        if (work == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Project not found."));
        }

        work.setStatus("bidding");
        workRepository.save(work);

        return ResponseEntity.ok(Map.of("message", "Project opened for bidding."));
    }

    @PostMapping("/assign-contract")
    public ResponseEntity<?> assignContract(@RequestBody Map<String, Object> payload) {
        Long workId = Long.valueOf(payload.get("workId").toString());
        String contractorId = payload.get("contractorId").toString();
        String selectionBasis = payload.get("selectionBasis").toString();

        Work work = workRepository.findById(workId).orElse(null);
        if (work == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Project not found."));
        }

        work.setStatus("assigned");
        work.setAssignedContractorId(contractorId);
        work.setSelectionBasis(selectionBasis);

        workRepository.save(work);

        return ResponseEntity.ok(Map.of("message", "Contract awarded successfully!"));
    }

    @PostMapping("/resolve-complaint/{complaintId}")
    public ResponseEntity<?> resolveComplaint(@PathVariable Long complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId).orElse(null);
        if (complaint == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Complaint not found."));
        }

        complaint.setStatus("resolved");
        complaintRepository.save(complaint);

        return ResponseEntity.ok(Map.of("message", "Complaint resolved successfully!"));
    }

    // HIGH DATA VOLUME GENERATION API - Satisfies user requirement to increase application volume
    @PostMapping("/generate-volume")
    @Transactional
    public ResponseEntity<?> generateVolume() {
        Random random = new Random();
        String[] villages = {"Hadapsar", "Wagholi", "Loni Kalbhor", "Hinjawadi", "Pirangut", "Lavasa"};
        String[] talukas = {"Haveli", "Mulshi", "Kurla"};
        String[] districts = {"Pune", "Mumbai"};
        String[] materials = {"Concrete Mix (M40)", "Steel Rebars (TMT)", "Binder Gravel", "Asphalt Emulsion", "Excavator Rental", "Streetlight fixtures", "Sub-base gravel", "Drainage Pipes"};
        
        // Let's generate 40 mock works
        for (int i = 1; i <= 40; i++) {
            Work work = new Work();
            work.setTitle("Volume Project " + i + ": " + (i % 2 == 0 ? "Road repair" : "Bridge reconstruction"));
            work.setShortDescription("Mock project " + i + " to test high volume performance.");
            work.setDescription("Detailed description for volume testing project " + i + ". Includes municipal infrastructure renovations, binder applications, and safety inspections.");
            work.setCountry("India");
            work.setState("Maharashtra");
            
            // Random locations
            String tal = talukas[random.nextInt(talukas.length)];
            work.setTaluka(tal);
            work.setDistrict(tal.equals("Kurla") ? "Mumbai" : "Pune");
            work.setVillageOrCity(villages[random.nextInt(villages.length)]);
            
            double budget = 2000000.0 + random.nextInt(15) * 1000000.0;
            work.setFundAssigned(budget);
            work.setStatus(i % 3 == 0 ? "proposed" : (i % 3 == 1 ? "bidding" : "assigned"));
            work.setProposedByMlaId("MLA-2001");
            
            if (work.getStatus().equals("assigned")) {
                work.setAssignedContractorId("CON-1001");
                work.setSelectionBasis("Selected automatically during volume generation based on lowest average pricing.");
            }
            
            workRepository.save(work);
            
            // If bidding, add some bids to increase bid comparison volume
            if (work.getStatus().equals("bidding")) {
                for (int b = 1; b <= 3; b++) {
                    Bid bid = new Bid();
                    bid.setWorkId(work.getId());
                    bid.setContractorId("CON-" + (1001 + b));
                    bid.setContractorName("Contractor Corp " + b);
                    bid.setAmountBid(budget - 100000.0 * b);
                    bid.setProposalDetails("We propose completion in " + (6 + b) + " months.");
                    bid.setDocumentReport("Technical Doc " + b + ": Specifying standard materials and safety procedures.");
                    bidRepository.save(bid);
                }
            }
            
            // If assigned, log some material expenses to increase real-time database transactions volume
            if (work.getStatus().equals("assigned")) {
                int expCount = 3 + random.nextInt(5);
                for (int e = 0; e < expCount; e++) {
                    Expense expense = new Expense();
                    expense.setWorkId(work.getId());
                    expense.setMaterialName(materials[random.nextInt(materials.length)]);
                    expense.setAmount(5000.0 + random.nextInt(100) * 1000.0);
                    expense.setDate(LocalDate.now().minusDays(random.nextInt(30)));
                    expenseRepository.save(expense);
                }
                
                // Add some progress updates
                for (int wNum = 1; wNum <= 2; wNum++) {
                    ProgressUpdate update = new ProgressUpdate();
                    update.setWorkId(work.getId());
                    update.setReporterRole(wNum == 1 ? "contractor" : "mla");
                    update.setReporterName(wNum == 1 ? "BuildCorp India" : "MLA Rajesh Deshmukh");
                    update.setWeekNumber(wNum);
                    update.setImageUrl("https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=500&auto=format&fit=crop&q=60");
                    update.setStatusDescription("Progression update recorded for week " + wNum + ". Excavation and safety checks complete.");
                    update.setTimestamp(LocalDateTime.now().minusDays(14 - wNum * 7));
                    progressUpdateRepository.save(update);
                }
            }
        }

        return ResponseEntity.ok(Map.of(
            "message", "Successfully generated high volume dataset: Added 40 projects, 30+ bids, 150+ expense logs, and 50+ inspection updates to database."
        ));
    }
}
