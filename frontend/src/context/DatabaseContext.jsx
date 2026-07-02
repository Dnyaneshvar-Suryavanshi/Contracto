import React, { createContext, useState, useEffect } from 'react';

export const DatabaseContext = createContext();

// Mock Geographical Hierarchy (for frontend selectors)
export const geoHierarchy = {
  India: {
    Maharashtra: {
      Pune: {
        Haveli: ['Hadapsar', 'Wagholi', 'Loni Kalbhor'],
        Mulshi: ['Hinjawadi', 'Pirangut', 'Lavasa']
      },
      Mumbai: {
        Kurla: ['Bandra', 'Kurla East', 'Ghatkopar']
      }
    },
    Karnataka: {
      'Bangalore Urban': {
        'Bangalore East': ['Whitefield', 'Bellandur', 'Marathahalli'],
        'Bangalore South': ['Jayanagar', 'Electronic City', 'BTM Layout']
      }
    }
  }
};

export const DatabaseProvider = ({ children }) => {
  const API_URL = "http://localhost:8080/api";

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('contracto_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('contracto_token') || null;
  });

  // Global lists representing the "current query data"
  const [works, setWorks] = useState([]);
  const [bids, setBids] = useState([]);
  const [progressUpdates, setProgressUpdates] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]); // Used by Admin for user lists/MLA review

  // Helper to construct request headers
  const getHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  // Sync token and current user to local storage
  useEffect(() => {
    if (token) {
      localStorage.setItem('contracto_token', token);
    } else {
      localStorage.removeItem('contracto_token');
    }
  }, [token]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('contracto_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('contracto_current_user');
    }
  }, [currentUser]);

  // Auth Operations
  const registerUser = async (username, email, password, aadhaarCard) => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, aadhaarCard })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Registration failed." };
      }
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  const loginUser = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Invalid credentials." };
      }
      setToken(data.token);
      setCurrentUser(data);
      return { success: true, user: data };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  const logoutUser = () => {
    setToken(null);
    setCurrentUser(null);
  };

  // User: request contractor status change
  const requestContractorStatus = async (userId) => {
    try {
      const res = await fetch(`${API_URL}/auth/request-contractor/${userId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        // Sync local status
        setCurrentUser(prev => ({ ...prev, status: 'pending_contractor' }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin: Approve Contractor
  const approveContractor = async (userId) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/approve-contractor/${userId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        // Refresh users list
        fetchPendingContractors();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin: Add/Assign MLA
  const assignMla = async (userId, taluka) => {
    try {
      const res = await fetch(`${API_URL}/admin/assign-mla`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ userId, taluka })
      });
      return res.ok;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Admin: Deactivate/Suspend MLA
  const suspendMla = async (mlaId) => {
    try {
      const res = await fetch(`${API_URL}/admin/suspend-mla/${mlaId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      return res.ok;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // MLA: Propose Work
  const proposeWork = async (title, shortDescription, description, country, state, district, taluka, villageOrCity, fundAssigned) => {
    try {
      const res = await fetch(`${API_URL}/mla/propose-work`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ title, shortDescription, description, country, state, district, taluka, villageOrCity, fundAssigned })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Failed to propose project." };
      }
      return { success: true, work: data.work };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  // Admin: Move Proposed Work to Bidding Phase
  const openWorkForBidding = async (workId) => {
    try {
      const res = await fetch(`${API_URL}/admin/open-bidding/${workId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      return res.ok;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Contractor: Submit Bid
  const submitBid = async (workId, amountBid, proposalDetails, documentReport) => {
    try {
      const res = await fetch(`${API_URL}/contractor/submit-bid`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ workId, amountBid, proposalDetails, documentReport })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Bidding failed." };
      }
      return { success: true, bid: data.bid };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  // Admin: Award Contract
  const assignContract = async (workId, contractorId, selectionBasis) => {
    try {
      const res = await fetch(`${API_URL}/admin/assign-contract`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ workId, contractorId, selectionBasis })
      });
      return res.ok;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Contractor/MLA: Upload Progression update
  const uploadProgressReport = async (workId, weekNumber, imageUrl, statusDescription) => {
    try {
      const rolePath = currentUser.role === 'mla' ? 'mla' : 'contractor';
      const res = await fetch(`${API_URL}/${rolePath}/upload-progress`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ workId, weekNumber, imageUrl, statusDescription })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Failed to upload progression." };
      }
      return { success: true, report: data.report };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  // Contractor: Log material expense
  const logExpense = async (workId, materialName, amount) => {
    try {
      const res = await fetch(`${API_URL}/contractor/log-expense`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ workId, materialName, amount })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Failed to log expense." };
      }
      return { success: true, expense: data.expense };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  // Citizen: File complaint
  const fileComplaint = async (workId, title, description) => {
    try {
      const res = await fetch(`${API_URL}/public/complaint`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ workId, title, description })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || "Failed to log complaint." };
      }
      return { success: true, complaint: data.complaint };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  // Admin: Resolve complaint
  const resolveComplaint = async (complaintId) => {
    try {
      const res = await fetch(`${API_URL}/admin/resolve-complaint/${complaintId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      return res.ok;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Public: Load works by location selection
  const fetchWorks = async (country, state, district, taluka, villageOrCity) => {
    try {
      let url = `${API_URL}/public/works?country=${encodeURIComponent(country)}&state=${encodeURIComponent(state)}&district=${encodeURIComponent(district)}&taluka=${encodeURIComponent(taluka)}`;
      if (villageOrCity) {
        url += `&villageOrCity=${encodeURIComponent(villageOrCity)}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setWorks(data);
      }
    } catch (err) {
      console.error("Failed to load works from REST API: ", err);
    }
  };

  // Public: Load detailed elements for the selected work
  const fetchWorkDetails = async (workId) => {
    try {
      const [bidsRes, progressRes, expensesRes, complaintsRes] = await Promise.all([
        fetch(`${API_URL}/public/bids/${workId}`),
        fetch(`${API_URL}/public/progress/${workId}`),
        fetch(`${API_URL}/public/expenses/${workId}`),
        fetch(`${API_URL}/public/complaints/${workId}`)
      ]);

      if (bidsRes.ok) setBids(await bidsRes.json());
      if (progressRes.ok) setProgressUpdates(await progressRes.json());
      if (expensesRes.ok) setExpenses(await expensesRes.json());
      if (complaintsRes.ok) setComplaints(await complaintsRes.json());
    } catch (err) {
      console.error("Failed to load project details from REST API: ", err);
    }
  };

  // Public: Load active MLA for selected taluka
  const fetchMlaByTaluka = async (taluka) => {
    try {
      const res = await fetch(`${API_URL}/public/mla-by-taluka/${encodeURIComponent(taluka)}`);
      if (res.ok) {
        const data = await res.json();
        return data.id ? data : null;
      }
      return null;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // Admin: Load pending contractor license applications
  const fetchPendingContractors = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/pending-contractors`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data); // In REST app, "users" state holds pending applicants inside admin dashboard
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin: Trigger high volume data generation
  const generateVolumeDataset = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/generate-volume`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, message: data.message };
      }
      return { success: false, message: "Volume generation failed." };
    } catch (err) {
      return { success: false, message: "Server connection failed." };
    }
  };

  return (
    <DatabaseContext.Provider
      value={{
        users,
        works,
        bids,
        progressUpdates,
        expenses,
        complaints,
        currentUser,
        token,
        registerUser,
        loginUser,
        logoutUser,
        requestContractorStatus,
        approveContractor,
        assignMla,
        suspendMla,
        proposeWork,
        openWorkForBidding,
        submitBid,
        assignContract,
        uploadProgressReport,
        logExpense,
        fileComplaint,
        resolveComplaint,
        fetchWorks,
        fetchWorkDetails,
        fetchMlaByTaluka,
        fetchPendingContractors,
        generateVolumeDataset
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
};
