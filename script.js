
document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("theme") || "light";
  document.body.className = savedTheme;
  if (themeToggle) {
    themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark");
      const newTheme = document.body.classList.contains("dark") ? "dark" : "light";
      localStorage.setItem("theme", newTheme);
      themeToggle.textContent = newTheme === "dark" ? "☀️" : "🌙";
    });
  }
});


const auth = {
    signup: (email, password) => {
      const users = JSON.parse(localStorage.getItem("users")) || [];

        
        if (users.find(u => u.email === email)) {
            alert("An account with this email already exists!");
            return;
        }

        
        const newUser = {
            email: email,
            password: password, 
            name: email.split('@')[0], 
            currency: "INR" 
        };

        
        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));

        alert("Account created successfully! Please log in.");
        window.location.href = "login.html";
    },

    login: (email, password) => {
        const users = JSON.parse(localStorage.getItem("users")) || [];
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) {
            alert("Invalid credentials!");
            return false;
        }
        localStorage.setItem("user", JSON.stringify(user));
        alert("Login successful!");
        
        
        if (typeof loadDashboard === 'function') loadDashboard();

        window.location.href = "dashboard.html";
    },

    googleLogin: () => {
        
        const user = { email: "googleuser@example.com", name: "Google User", currency: "INR" }; 
        localStorage.setItem("user", JSON.stringify(user));
        alert("Logged in with Google!");
        
        
        if (typeof loadDashboard === 'function') loadDashboard();

        window.location.href = "dashboard.html";
    },

    logout: () => {
        localStorage.removeItem("user");
        window.location.href = "index.html";
    },

    currentUser: () => JSON.parse(localStorage.getItem("user")),
};


const transactionManager = {
    
    getTransactionKey: () => {
        const user = auth.currentUser();
       
        return user ? `transactions_${user.email}` : "transactions_public";
    },

    list: () => {
        const key = transactionManager.getTransactionKey();
        return JSON.parse(localStorage.getItem(key)) || [];
    },

    add: (type, category, amount, description, currency) => {
        
        if (!auth.currentUser()) {
            alert("Please log in to add a transaction.");
            return;
        }

        const transactions = transactionManager.list(); 
        transactions.push({
            id: Date.now(),
            type,
            category,
            amount: Number(amount),
            description,
            currency,
            date: new Date().toISOString(),
        });
        
        
        const key = transactionManager.getTransactionKey();
        localStorage.setItem(key, JSON.stringify(transactions));
    },

    getSummary: () => {
       
      const transactions = transactionManager.list(); 
       let income = 0, expense = 0;
        transactions.forEach(t => {
        if (t.type === "income") income += t.amount;
         else expense += t.amount;
       });
        return { income, expense, balance: income - expense };
    }, 

  del: (id) => {
      const user = auth.currentUser();
       if (!user) {
        alert("Please log in to delete a transaction.");
          return;
         }
 
        const key = transactionManager.getTransactionKey();
        let transactions = transactionManager.list(); 

       const newTransactions = transactions.filter(t => t.id !== Number(id));

      
        localStorage.setItem(key, JSON.stringify(newTransactions));
       
       if (document.getElementById("transactionsBody")) {
         loadDashboard();
        }
     } 
};


const passwordReset = {
    
    SIMULATED_OTP: "1234", 
    TARGET_USER_EMAIL: null,

    initiatePasswordReset: (email) => {
        const users = JSON.parse(localStorage.getItem("users")) || [];
        const userExists = users.some(u => u.email === email);

        if (!userExists) {
            alert("No account found with that email address.");
            return false;
        }

        passwordReset.TARGET_USER_EMAIL = email;
        const resetContainer = document.getElementById('resetFlowContainer');
        const resetMessage = document.getElementById('resetMessage');
        const otpInput = document.getElementById('otpInput');
        const verifyOtpBtn = document.getElementById('verifyOtpBtn');

        
        if (resetContainer) resetContainer.style.display = 'block';
        if (otpInput) otpInput.style.display = 'block';
        if (verifyOtpBtn) verifyOtpBtn.style.display = 'block';
        if (resetMessage) resetMessage.textContent = `A simulation code (1234) has been sent to ${email}.`;
        
        
        const loginForm = document.getElementById('loginForm');
        if (loginForm) loginForm.style.display = 'none';

        return true;
    },

    verifyOTP: (otp) => {
        const resetMessage = document.getElementById('resetMessage');
        const newPasswordInput = document.getElementById('newPasswordInput');
        const confirmPasswordInput = document.getElementById('confirmPasswordInput');
        const resetPasswordBtn = document.getElementById('resetPasswordBtn');
        const otpInput = document.getElementById('otpInput');
        const verifyOtpBtn = document.getElementById('verifyOtpBtn');

        if (otp === passwordReset.SIMULATED_OTP) {
            if (resetMessage) resetMessage.textContent = "Code verified! Please set your new password.";
            if (resetMessage) resetMessage.style.color = '#28a745'; 

            
            if (otpInput) otpInput.style.display = 'none';
            if (verifyOtpBtn) verifyOtpBtn.style.display = 'none';
            if (newPasswordInput) newPasswordInput.style.display = 'block';
            if (confirmPasswordInput) confirmPasswordInput.style.display = 'block';
            if (resetPasswordBtn) resetPasswordBtn.style.display = 'block';
            return true;
        } else {
            if (resetMessage) resetMessage.textContent = "Invalid code. Please try again or check the simulation code (1234).";
            if (resetMessage) resetMessage.style.color = '#dc3545'; 
            return false;
        }
    },

    resetPassword: (newPass, confirmPass) => {
        if (!passwordReset.TARGET_USER_EMAIL) return alert("Reset flow error. Please start again.");

        const resetMessage = document.getElementById('resetMessage');
        if (newPass !== confirmPass) {
            if (resetMessage) resetMessage.textContent = "Passwords do not match!";
            if (resetMessage) resetMessage.style.color = '#dc3545';
            return;
        }
        if (newPass.length < 4) {
            if (resetMessage) resetMessage.textContent = "Password must be at least 4 characters long.";
            if (resetMessage) resetMessage.style.color = '#dc3545';
            return;
        }

        let users = JSON.parse(localStorage.getItem("users")) || [];
        const userIndex = users.findIndex(u => u.email === passwordReset.TARGET_USER_EMAIL);

        if (userIndex !== -1) {
            
            users[userIndex].password = newPass;
            localStorage.setItem("users", JSON.stringify(users));

            alert("Password successfully reset! You can now log in.");
            
           
            window.location.reload(); 
        } else {
            alert("Error: User not found during final step.");
        }
    }
}; 


function saveBudget(amount) {
    
    const user = auth.currentUser();
    if (!user) {
        alert("Please log in to set a budget.");
        return;
    }

    
    const budgetAmount = Number(amount);
    if (isNaN(budgetAmount) || budgetAmount < 0) {
        alert("Please enter a valid budget amount.");
        return;
    }

    
    const budgetKey = `budget_${user.email}`;
    localStorage.setItem(budgetKey, JSON.stringify(budgetAmount));
    
    alert("Budget updated successfully!");
    
    
    if (document.getElementById("budgetValue")) {
        loadDashboard();
    }
}


function loadDashboard() {
    const user = auth.currentUser();
    const summary = transactionManager.getSummary();
    
    
    let currencySymbol = "₹";
    if (user && user.currency) {
        currencySymbol = user.currency === "USD" ? "$" : "₹";
    }

    
    let budget = 0;
    if (user) {
        const budgetKey = `budget_${user.email}`;
        budget = JSON.parse(localStorage.getItem(budgetKey)) || 0;
    }
    
   
    const incomeEl = document.getElementById("incomeValue");
    const expenseEl = document.getElementById("expenseValue");
    const balanceEl = document.getElementById("balanceValue");
    const budgetEl = document.getElementById("budgetValue");

    if (incomeEl) incomeEl.textContent = `${currencySymbol}${summary.income.toLocaleString()}`;
    if (expenseEl) expenseEl.textContent = `${currencySymbol}${summary.expense.toLocaleString()}`;
    if (balanceEl) balanceEl.textContent = `${currencySymbol}${summary.balance.toLocaleString()}`;

    
    if (budgetEl) {
        if (budget > 0) {
            const percentSpent = Math.round((summary.expense / budget) * 100);
            
            
            budgetEl.innerHTML = `
                ${percentSpent}% of ${currencySymbol}${budget.toLocaleString()} 
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${Math.min(percentSpent, 100)}%;"></div>
                </div>
            `;
            
           
            if (percentSpent > 100) {
                budgetEl.style.color = '#DC3545'; 
            } else {
                budgetEl.style.color = 'var(--text-color)';
            }

        } else {
            budgetEl.textContent = "No monthly budget set. Click to set one!";
        }
    }
    
    
    
   const transactions = transactionManager.list();
    const tbody = document.getElementById("transactionsBody");
    if (tbody) {
        tbody.innerHTML = ""; 
        if (transactions.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No transactions yet</td></tr>`;
        } else {
            
            transactions.slice(-5).reverse().forEach(t => {
                const row = document.createElement("tr");
                const currency = t.currency || currencySymbol; 
                
                
                row.className = t.type === 'income' ? 'income-row' : 'expense-row';

                row.innerHTML = `
                    <td>${new Date(t.date).toLocaleDateString()}</td>
                    <td>${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</td>
                    <td>${t.category}</td>
                    <td>${currency} ${t.amount.toLocaleString()}</td>
                    <td>${t.description}</td>
                    <td><button style="border:none" class="delete-btn" data-id="${t.id}">🗑️</button></td>
                `;
                tbody.appendChild(row);
            });
                document.querySelectorAll('.delete-btn').forEach(button => {
                button.addEventListener('click', (e) => {
                    const target = e.target.closest('.delete-btn');
                    if (!target) return;
                    
                    const idToDelete = target.dataset.id;
                    
                    if (confirm("Are you sure you want to delete this transaction? This cannot be undone.")) {
                        transactionManager.del(idToDelete);
                    }
                });
            });

        }
    }
}


function loadProfile() {
  const profileContainer = document.getElementById("profileContainer");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    profileContainer.innerHTML = `<p>Please login to view your profile.</p>`;
    return;
  }

  
  profileContainer.innerHTML = `
    <h1>Your Profile</h1>
    <p><strong>Name:</strong> ${user.name || "N/A"}</p>
    <p><strong>Email:</strong> ${user.email}</p>
    <p><strong>Preferred Currency:</strong> ${user.currency || "₹ INR"}</p>
    <button id="editProfileBtn" class="btn">Edit Profile</button>
  `;

 
  document.getElementById("editProfileBtn").addEventListener("click", () => {
    profileContainer.innerHTML = `
      <h1>Edit Profile</h1>
      <form id="editProfileForm">
        <label>Name:</label>
        <input type="text" id="editName" value="${user.name || ""}" required>
        <label>Email:</label>
        <input type="email" id="editEmail" value="${user.email}" required>
        <label>Preferred Currency:</label>
        <select id="editCurrency">
          <option value="INR" ${user.currency === "INR" ? "selected" : ""}>₹ INR</option>
          <option value="USD" ${user.currency === "USD" ? "selected" : ""}>$ USD</option>
        </select>
        <button type="submit" class="btn">Save Changes</button>
      </form>
    `;

    document.getElementById("editProfileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const updatedUser = {
        ...user,
        name: document.getElementById("editName").value,
        email: document.getElementById("editEmail").value,
        currency: document.getElementById("editCurrency").value,
      };

      
      localStorage.setItem("user", JSON.stringify(updatedUser));

      
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const index = users.findIndex(u => u.email === user.email);
      if (index !== -1) {
        users[index] = updatedUser;
        localStorage.setItem("users", JSON.stringify(users));
      }

      alert("Profile updated successfully!");
      loadProfile();
    });
  });
}


document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("profileContainer")) loadProfile();
});



document.addEventListener("DOMContentLoaded", () => {
  const authButton = document.getElementById("authButton");
  const user = auth.currentUser();

  if (authButton) {
    if (user) {
      authButton.textContent = "Logout";
      authButton.addEventListener("click", auth.logout);
    } else {
      authButton.textContent = "Login / Register";
      authButton.addEventListener("click", () => {
        window.location.href = "login.html";
      });
    }
  }
});


document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("transactionForm");
  if (form) {
    form.addEventListener("submit", (e) => {
    e.preventDefault();
     const type = document.getElementById("type").value;
     const category = document.getElementById("category").value;
     const amount = document.getElementById("amount").value;
     const description = document.getElementById("description").value;
     const currency = "₹"; 
     transactionManager.add(type, category, amount, description, currency);
     alert("Transaction added!");
     form.reset();
     loadDashboard();
    });
  }


   const budgetForm = document.getElementById("budgetForm");
  if (budgetForm) {
    budgetForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const amount = document.getElementById("budgetAmount").value;
     saveBudget(amount);
     budgetForm.reset();
   });
  }


  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
     signupForm.addEventListener("submit", (e) => {
     e.preventDefault();
     const name = signupForm.querySelector('input[type="text"]').value;
     const email = signupForm.querySelector('input[type="email"]').value;
     const password = signupForm.querySelector('input[type="password"]').value;
     auth.signup(email, password);
   });
 }
 
  
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
     e.preventDefault();
    const email = loginForm.querySelector('input[type="email"]').value;
    const password = loginForm.querySelector('input[type="password"]').value;
    auth.login(email, password);
   });

   const googleBtn = loginForm.querySelector(".google-btn");
   if (googleBtn) googleBtn.addEventListener("click", auth.googleLogin);
 }


 if (document.getElementById("incomeValue")) loadDashboard();
 if (document.getElementById("profileData")) loadProfile(); 
  
  const reportsPage = document.querySelector('.reports-container');
  if (reportsPage) {
   renderReports(); 

    const timeframeSelect = document.getElementById('timeframe');
    if (timeframeSelect) {
     timeframeSelect.addEventListener('change', renderReports); 
    }
  }
}); 



let lineChartInstance = null;
let pieChartInstance = null;


function generateColors(num) {
 const colors = ['#007bff', '#28a745', '#dc3545', '#ffc107', '#17a2b8', '#6610f2', '#fd7e14', '#e83e8c'];
 return colors.slice(0, num);
}

function processTransactionsForReports(timeframe) {
 const transactions = transactionManager.list().sort((a, b) => new Date(a.date) - new Date(b.date));
 const dataMap = new Map();

 
 const getGroupKey = (date) => {
const d = new Date(date);
 switch (timeframe) {
 case 'weekly':
  
   const tempDate = new Date(d); 
      const startOfWeek = new Date(tempDate.setDate(tempDate.getDate() - tempDate.getDay()));
        return `Week of ${startOfWeek.toLocaleDateString()}`;
       case 'monthly':
 
 return `${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
 case 'yearly':
 
 return `${d.getFullYear()}`;
 default:
return 'N/A';
 }
 };

 
 transactions.forEach(t => {
const key = getGroupKey(t.date);
if (!dataMap.has(key)) {
dataMap.set(key, { income: 0, expense: 0 });
 }

 const data = dataMap.get(key);
   if (t.type === 'income') {
   data.income += t.amount;
} else {
 data.expense += t.amount;
 }
 });


 const labels = Array.from(dataMap.keys());
 const incomeData = labels.map(key => dataMap.get(key).income);
 const expenseData = labels.map(key => dataMap.get(key).expense);


 const categoryMap = new Map();
 transactions.filter(t => t.type === 'expense').forEach(t => {
 const currentAmount = categoryMap.get(t.category) || 0;
 categoryMap.set(t.category, currentAmount + t.amount);
 });

 const pieLabels = Array.from(categoryMap.keys());
 const pieData = pieLabels.map(key => categoryMap.get(key));

 return {
 lineChart: { labels, incomeData, expenseData },
 pieChart: { labels: pieLabels, data: pieData }
 };
}

function renderReports() {
 const user = auth.currentUser();
 if (!user) {
 alert("Please log in to view reports.");
 
 return;
 }

 const timeframeEl = document.getElementById('timeframe');
 const timeframe = timeframeEl ? timeframeEl.value : 'monthly';
 const { lineChart, pieChart } = processTransactionsForReports(timeframe);
 const currencySymbol = user.currency === "USD" ? "$" : "₹";


 const noDataMessage = document.getElementById('noDataMessage');
 const hasData = pieChart.data.reduce((sum, val) => sum + val, 0) > 0;
 
 if (noDataMessage) {
 noDataMessage.style.display = hasData ? 'none' : 'block';
 document.getElementById('pieChart').style.display = hasData ? 'block' : 'none';
 }


 const ctxLine = document.getElementById('lineChart'); if (ctxLine) {
 
 if (lineChartInstance) lineChartInstance.destroy();

 lineChartInstance = new Chart(ctxLine, {
 type: 'line',
data: {
 labels: lineChart.labels,
 datasets: [
 {
 label: 'Income',
 data: lineChart.incomeData,
borderColor: '#28a745', 
backgroundColor: 'rgba(40, 167, 69, 0.1)',
 tension: 0.3,
fill: true
 },
{
 label: 'Expense',
 data: lineChart.expenseData,
borderColor: '#dc3545', 
 backgroundColor: 'rgba(220, 53, 69, 0.1)',
 tension: 0.3,
 fill: true
}
 ]
 },
options: {
 responsive: true,
 maintainAspectRatio: false,
scales: {
 y: {
 beginAtZero: true,
 title: { display: true, text: `Amount (${currencySymbol})` }
       }
     }
 }
});
 }


 
 const ctxPie = document.getElementById('pieChart');
if (ctxPie && hasData) {
   if (pieChartInstance) pieChartInstance.destroy();

  const backgroundColors = generateColors(pieChart.labels.length);

   pieChartInstance = new Chart(ctxPie, {
        type: 'pie',
        data: {
        labels: pieChart.labels,
        datasets: [{
         data: pieChart.data,
        backgroundColor: backgroundColors,
       hoverOffset: 4
      }]
     },
    options: {
    responsive: true,
     maintainAspectRatio: false,
    plugins: {
     legend: {
       position: 'bottom',
       }
      }
    }
   });
  }
}


