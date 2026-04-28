const currentUser = sessionStorage.getItem('pennypilot_currentUser');

// Redirect to login if not logged in
if (!currentUser && window.location.pathname.includes('dashboard.html')) {
    window.location.href = 'index.html';
}

const SETTINGS_KEY = currentUser ? `pennypilot_settings_${currentUser}` : 'pennypilot_settings';
const TRANSACTIONS_KEY = currentUser ? `pennypilot_transactions_${currentUser}` : 'pennypilot_transactions';

// Data Management
let transactions = [];
let userSettings = { name: currentUser ? currentUser.split('@')[0] : 'User', currency: 'USD' };

// Chart Instances
let expensePieChartInstance = null;
let monthlyBarChartInstance = null;

// DOM Elements
const totalBalanceEl = document.getElementById('totalBalance');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const transactionListEl = document.getElementById('transactionList');
const allTransactionListEl = document.getElementById('allTransactionList');
const investmentsListEl = document.getElementById('investmentsList');
const analyticsTransactionListEl = document.getElementById('analyticsTransactionList');
const goldTotalEl = document.getElementById('goldTotal');
const silverTotalEl = document.getElementById('silverTotal');
const cryptoTotalEl = document.getElementById('cryptoTotal');
const dashboardInvestmentsTotalEl = document.getElementById('dashboardInvestmentsTotal');
const weekIncomeEl = document.getElementById('weekIncome');
const weekExpenseEl = document.getElementById('weekExpense');
const monthIncomeEl = document.getElementById('monthIncome');
const monthExpenseEl = document.getElementById('monthExpense');
const yearIncomeEl = document.getElementById('yearIncome');
const yearExpenseEl = document.getElementById('yearExpense');

// Settings Elements
const settingsForm = document.getElementById('settingsForm');
const settingName = document.getElementById('settingName');
const settingCurrency = document.getElementById('settingCurrency');
const userNameEls = document.querySelectorAll('.user-name');

// Modal Elements
const modal = document.getElementById('transactionModal');
const openModalBtn = document.getElementById('addTransactionBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const form = document.getElementById('transactionForm');

// Navigation Elements
const navItems = document.querySelectorAll('.nav-item');
const viewSections = document.querySelectorAll('.view-section');
const pageTitleEl = document.getElementById('pageTitle');

// Initialization
function init() {
    // Load Settings
    const storedSettings = localStorage.getItem(SETTINGS_KEY);
    if (storedSettings) {
        userSettings = JSON.parse(storedSettings);
    } else {
        // Default settings for new user
        userSettings = { name: currentUser ? currentUser.split('@')[0] : 'User', currency: 'USD' };
    }

    // Apply initial settings to UI
    settingName.value = userSettings.name;
    settingCurrency.value = userSettings.currency;
    updateUserName(userSettings.name);

    // Load Transactions
    const storedTx = localStorage.getItem(TRANSACTIONS_KEY);
    if (storedTx) {
        transactions = JSON.parse(storedTx);
    } else {
        // Start fresh for new users
        transactions = [];
        saveData();
    }

    setupEventListeners();
    updateUI();
    initMoneyFlow();
}

function initMoneyFlow() {
    const moneyFlowContainer = document.getElementById('moneyFlow');
    if (moneyFlowContainer) {
        // Includes cash, coins, gold, silver, crypto
        const symbols = ['$', '€', '£', '¥', '+100', '-50', '+250', '-20', '+500', '₹', '-100', '+1000', '+$', '-$', '🪙', '💎', '₿', '📈', '📊'];
        const types = ['income', 'expense', 'neutral'];

        // Generate 35 floating items for the dashboard background
        for (let i = 0; i < 35; i++) {
            const item = document.createElement('div');
            item.classList.add('money-item');

            // Randomize content
            const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
            item.innerText = randomSymbol;

            // Assign type for color based on content
            if (randomSymbol.startsWith('+') || randomSymbol === '📈' || randomSymbol === '💎') {
                item.classList.add('income');
            } else if (randomSymbol.startsWith('-') || randomSymbol === '📊') {
                item.classList.add('expense');
            } else {
                const randomType = types[Math.floor(Math.random() * types.length)];
                item.classList.add(randomType);
            }

            // Randomize CSS properties
            const leftPos = Math.random() * 100;
            const duration = 15 + Math.random() * 30; // 15s to 45s
            const delay = Math.random() * -30; // Start immediately
            const size = 1.5 + Math.random() * 4; // 1.5rem to 5.5rem

            item.style.left = `${leftPos}%`;
            item.style.animationDuration = `${duration}s`;
            item.style.animationDelay = `${delay}s`;
            item.style.fontSize = `${size}rem`;

            // Maximum visibility - no blur
            item.style.filter = `none`;

            // Very high opacity to make it extremely visible
            item.style.opacity = (0.6 + Math.random() * 0.4).toString();
            item.style.textShadow = '0 0 20px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.4)'; // Intense glow

            moneyFlowContainer.appendChild(item);
        }
    }
}

function updateUserName(name) {
    userNameEls.forEach(el => el.innerText = name);
    // Update avatar letter
    const avatarEls = document.querySelectorAll('.avatar');
    avatarEls.forEach(el => el.innerText = name.charAt(0).toUpperCase());
    
    // Show user email
    const displayUserEmail = document.getElementById('displayUserEmail');
    if (displayUserEmail && currentUser) {
        displayUserEmail.innerText = currentUser;
    }
}

// Global Currency Formatter
function formatMoneyPlain(amount) {
    // Plain text formatter for charts
    try {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: userSettings.currency }).format(amount);
    } catch (e) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }
}

function formatMoney(amount) {
    const plain = formatMoneyPlain(amount);
    // Wrap currency symbols (e.g. $, €, ₹) in a styled span. 
    // Matches leading or trailing non-digit/non-word characters.
    return plain.replace(/^([^\d\sA-Za-z]+)/, '<span class="currency-symbol">$1</span>')
                .replace(/([^\d\sA-Za-z]+)$/, '<span class="currency-symbol">$1</span>');
}

// Event Listeners Setup
function setupEventListeners() {
    // Settings event
    if (settingsForm) {
        settingsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            userSettings.name = settingName.value || 'User';
            userSettings.currency = settingCurrency.value || 'USD';

            localStorage.setItem(SETTINGS_KEY, JSON.stringify(userSettings));

            // Apply changes immediately
            updateUserName(userSettings.name);
            updateUI(); // Re-render with new currency

            // Visual feedback
            const btn = settingsForm.querySelector('button');
            const origText = btn.innerText;
            btn.innerText = 'Saved!';
            btn.style.background = 'var(--success)';
            setTimeout(() => {
                btn.innerText = origText;
                btn.style.background = '';
            }, 2000);
        });
    }

    // Modal events
    openModalBtn.addEventListener('click', () => {
        modal.classList.add('active');
        // Pre-select category based on current view
        const currentTitle = pageTitleEl.innerText;
        const categorySelect = document.getElementById('category');
        if (currentTitle === 'Investments') {
            categorySelect.value = 'gold';
            document.querySelector('.modal-header h2').innerText = 'New Investment';
        } else {
            categorySelect.value = 'food';
            document.querySelector('.modal-header h2').innerText = 'New Transaction';
        }
    });

    closeModalBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        form.reset();
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            form.reset();
        }
    });

    form.addEventListener('submit', handleAddTransaction);

    // Export PDF Event
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', () => {
            // Use the native, ultra-reliable print dialog which supports 'Save as PDF'
            // This perfectly captures all charts, icons, and fonts without errors.
            window.print();
        });
    }

    // Navigation events
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // Handle active class
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Handle views
            const targetViewId = item.getAttribute('data-target');

            viewSections.forEach(section => {
                if (section.id === targetViewId) {
                    section.classList.remove('hidden');
                } else {
                    section.classList.add('hidden');
                }
            });

            // Update page title & button text
            const targetName = item.querySelector('span').innerText;
            const addBtnText = document.getElementById('addBtnText');

            if (targetName === 'Dashboard') {
                pageTitleEl.innerText = 'Overview';
                if (addBtnText) addBtnText.innerText = 'Add Transaction';
            } else if (targetName === 'Investments') {
                pageTitleEl.innerText = 'Investments';
                if (addBtnText) addBtnText.innerText = 'Add Investment';
            } else {
                pageTitleEl.innerText = targetName;
                if (addBtnText) addBtnText.innerText = 'Add Transaction';
            }
        });
    });
}

function handleAddTransaction(e) {
    e.preventDefault();

    const type = document.querySelector('input[name="type"]:checked').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const description = document.getElementById('description').value;
    const category = document.getElementById('category').value;

    if (isNaN(amount) || description.trim() === '') return;

    const transaction = {
        id: Date.now(),
        type,
        amount,
        description,
        category,
        date: new Date().toISOString()
    };

    // Add to the beginning of the array
    transactions.unshift(transaction);
    saveData();
    updateUI();

    // Close & Reset
    modal.classList.remove('active');
    form.reset();
}

window.deleteTransaction = function (id) {
    transactions = transactions.filter(t => t.id !== id);
    saveData();
    updateUI();
}

function saveData() {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
}

function updateUI() {
    let balance = 0;
    let income = 0;
    let expense = 0;

    let goldBal = 0;
    let silverBal = 0;
    let cryptoBal = 0;

    let weekInc = 0, weekExp = 0;
    let monthInc = 0, monthExp = 0;
    let yearInc = 0, yearExp = 0;

    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    transactions.forEach(t => {
        const tDate = new Date(t.date);
        // Investments always accumulate the total value logged
        const isInvestment = ['gold', 'silver', 'crypto'].includes(t.category);

        if (t.category === 'gold') goldBal += t.amount;
        if (t.category === 'silver') silverBal += t.amount;
        if (t.category === 'crypto') cryptoBal += t.amount;

        // Income and Expense handle cash balance (only for non-investments)
        if (!isInvestment) {
            if (t.type === 'income') {
                income += t.amount;
                balance += t.amount;
                if (tDate >= startOfWeek) weekInc += t.amount;
                if (tDate >= startOfMonth) monthInc += t.amount;
                if (tDate >= startOfYear) yearInc += t.amount;
            } else {
                expense += t.amount;
                balance -= t.amount;
                if (tDate >= startOfWeek) weekExp += t.amount;
                if (tDate >= startOfMonth) monthExp += t.amount;
                if (tDate >= startOfYear) yearExp += t.amount;
            }
        }
    });

    totalBalanceEl.innerHTML = formatMoney(balance);
    if (balance < 0) {
        totalBalanceEl.style.color = 'var(--danger)';
    } else {
        totalBalanceEl.style.color = 'var(--text-primary)';
    }
    
    totalIncomeEl.innerHTML = `+${formatMoney(income)}`;
    totalExpenseEl.innerHTML = `-${formatMoney(expense)}`;

    if (goldTotalEl) goldTotalEl.innerHTML = formatMoney(goldBal);
    if (silverTotalEl) silverTotalEl.innerHTML = formatMoney(silverBal);
    if (cryptoTotalEl) cryptoTotalEl.innerHTML = formatMoney(cryptoBal);
    if (dashboardInvestmentsTotalEl) dashboardInvestmentsTotalEl.innerHTML = formatMoney(goldBal + silverBal + cryptoBal);

    if (weekIncomeEl) weekIncomeEl.innerHTML = formatMoney(weekInc);
    if (weekExpenseEl) weekExpenseEl.innerHTML = formatMoney(weekExp);
    if (monthIncomeEl) monthIncomeEl.innerHTML = formatMoney(monthInc);
    if (monthExpenseEl) monthExpenseEl.innerHTML = formatMoney(monthExp);
    if (yearIncomeEl) yearIncomeEl.innerHTML = formatMoney(yearInc);
    if (yearExpenseEl) yearExpenseEl.innerHTML = formatMoney(yearExp);

    generateAIPrediction();

    renderTransactions();
    renderAnalytics();
}

function generateAIPrediction() {
    const aiPredictionEl = document.getElementById('aiPredictionContent');
    if (!aiPredictionEl) return;

    if (transactions.length === 0) {
        aiPredictionEl.innerHTML = `<p>Not enough data for AI prediction. Please add some transactions to get personalized financial forecasting.</p>`;
        return;
    }

    let currentMonthInc = 0;
    let currentMonthExp = 0;
    let categoriesExp = {};

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const currentDay = Math.max(1, now.getDate());

    transactions.forEach(t => {
        const isInvestment = ['gold', 'silver', 'crypto'].includes(t.category);
        const tDate = new Date(t.date);
        
        if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
            if (!isInvestment) {
                if (t.type === 'income') {
                    currentMonthInc += t.amount;
                } else if (t.type === 'expense') {
                    currentMonthExp += t.amount;
                    if (!categoriesExp[t.category]) categoriesExp[t.category] = 0;
                    categoriesExp[t.category] += t.amount;
                }
            }
        }
    });

    const daysRemaining = daysInMonth - currentDay;
    const dailyAvgExp = currentMonthExp / currentDay;
    const projectedExp = currentMonthExp + (dailyAvgExp * daysRemaining);
    
    let topCategory = '';
    let topCategoryAmount = 0;
    for (const [cat, amt] of Object.entries(categoriesExp)) {
        if (amt > topCategoryAmount) {
            topCategoryAmount = amt;
            topCategory = cat;
        }
    }

    let predictionHTML = '';

    if (currentMonthExp === 0 && currentMonthInc === 0) {
        predictionHTML = `<p>Log your income and expenses this month to activate AI predictions.</p>`;
    } else {
        predictionHTML += `<p style="margin-bottom: 12px; color: var(--text-primary);"><strong><ion-icon name="analytics-outline" style="vertical-align: middle; margin-right: 5px; color: #3b82f6;"></ion-icon> Trend Analysis:</strong> You are spending an average of <strong>${formatMoney(dailyAvgExp)}</strong> per day. At this rate, your projected expenses for this month will be <strong>${formatMoney(projectedExp)}</strong>.</p>`;
        
        if (projectedExp > currentMonthInc && currentMonthInc > 0) {
            predictionHTML += `<p style="margin-bottom: 12px; color: #ef4444;"><strong><ion-icon name="warning-outline" style="vertical-align: middle; margin-right: 5px;"></ion-icon> Deficit Warning:</strong> Your projected expenses exceed your current income. You are on track for a deficit of <strong>${formatMoney(projectedExp - currentMonthInc)}</strong>.</p>`;
        } else if (currentMonthInc > 0 && projectedExp <= currentMonthInc) {
            predictionHTML += `<p style="margin-bottom: 12px; color: #10b981;"><strong><ion-icon name="checkmark-circle-outline" style="vertical-align: middle; margin-right: 5px;"></ion-icon> On Track:</strong> Your projected expenses are below your income. You are projected to save <strong>${formatMoney(currentMonthInc - projectedExp)}</strong>!</p>`;
        } else if (currentMonthInc === 0 && currentMonthExp > 0) {
            predictionHTML += `<p style="margin-bottom: 12px; color: #f59e0b;"><strong><ion-icon name="alert-circle-outline" style="vertical-align: middle; margin-right: 5px;"></ion-icon> Notice:</strong> You have logged expenses but no income yet this month.</p>`;
        }

        if (topCategory) {
            predictionHTML += `<p style="color: var(--text-primary);"><strong><ion-icon name="cut-outline" style="vertical-align: middle; margin-right: 5px; color: #f59e0b;"></ion-icon> Optimization Insight:</strong> Your highest spending area is <span style="text-transform: capitalize; color: #a855f7; font-weight: 600;">${topCategory}</span> (${formatMoney(topCategoryAmount)}). Consider setting a budget for this category to maximize savings.</p>`;
        }
    }

    aiPredictionEl.innerHTML = predictionHTML;
}

function createTransactionHTML(t) {
    const isIncome = t.type === 'income';
    let iconName = 'cart-outline';
    if (isIncome) {
        iconName = 'cash-outline';
    } else {
        switch (t.category) {
            case 'food': iconName = 'restaurant-outline'; break;
            case 'transport': iconName = 'car-outline'; break;
            case 'utilities': iconName = 'flash-outline'; break;
            case 'entertainment': iconName = 'film-outline'; break;
            case 'shopping': iconName = 'bag-handle-outline'; break;
            case 'gold': iconName = 'diamond-outline'; break;
            case 'silver': iconName = 'prism-outline'; break;
            case 'crypto': iconName = 'logo-bitcoin'; break;
            default: iconName = 'cart-outline';
        }
    }

    const dateStr = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const categoryLabel = t.category.charAt(0).toUpperCase() + t.category.slice(1);

    const item = document.createElement('div');
    item.className = 'transaction-item';
    item.innerHTML = `
        <div class="t-info">
            <div class="t-icon ${t.type}">
                <ion-icon name="${iconName}"></ion-icon>
            </div>
            <div class="t-details">
                <h4>${t.description}</h4>
                <p>${dateStr} • ${categoryLabel}</p>
            </div>
        </div>
        <div class="t-amount ${t.type}" style="display: flex; align-items: center; gap: 10px;">
            ${isIncome ? '+' : '-'}${formatMoney(t.amount)}
            <ion-icon name="trash-outline" style="cursor:pointer; color: var(--text-secondary); font-size: 1.2rem;" onclick="deleteTransaction(${t.id})" title="Delete"></ion-icon>
        </div>
    `;
    return item;
}

function renderTransactions() {
    // Empty containers
    transactionListEl.innerHTML = '';
    if (allTransactionListEl) allTransactionListEl.innerHTML = '';
    if (investmentsListEl) investmentsListEl.innerHTML = '';
    if (analyticsTransactionListEl) analyticsTransactionListEl.innerHTML = '';

    if (transactions.length === 0) {
        const emptyMsg = '<div class="empty-state">No transactions yet. Add one to get started!</div>';
        transactionListEl.innerHTML = emptyMsg;
        if (allTransactionListEl) allTransactionListEl.innerHTML = emptyMsg;
        if (investmentsListEl) investmentsListEl.innerHTML = '<div class="empty-state">No investments yet</div>';
        if (analyticsTransactionListEl) analyticsTransactionListEl.innerHTML = emptyMsg;
        return;
    }

    // Render Recent 5 (for Dashboard)
    const recentTx = transactions.slice(0, 5);
    recentTx.forEach(t => {
        transactionListEl.appendChild(createTransactionHTML(t));
    });

    // Render All (for Transactions View)
    if (allTransactionListEl) {
        transactions.forEach(t => {
            allTransactionListEl.appendChild(createTransactionHTML(t));
        });
    }

    // Render All (for Analytics View)
    if (analyticsTransactionListEl) {
        transactions.forEach(t => {
            analyticsTransactionListEl.appendChild(createTransactionHTML(t));
        });
    }

    // Render Investments
    if (investmentsListEl) {
        const invTx = transactions.filter(t => ['gold', 'silver', 'crypto'].includes(t.category));
        if (invTx.length === 0) {
            investmentsListEl.innerHTML = '<div class="empty-state">No investments yet</div>';
        } else {
            invTx.forEach(t => {
                investmentsListEl.appendChild(createTransactionHTML(t));
            });
        }
    }
}

function renderAnalytics() {
    const pieCtx = document.getElementById('expensePieChart');
    const barCtx = document.getElementById('monthlyBarChart');
    const pieEmptyState = document.getElementById('pieEmptyState');
    
    if (!pieCtx || !barCtx) return;

    // Process data for Pie Chart (Expenses by Category)
    const expCategoryTotals = {};
    transactions.forEach(t => {
        const isInvestment = ['gold', 'silver', 'crypto'].includes(t.category);
        if (!isInvestment && t.type === 'expense') {
            if (!expCategoryTotals[t.category]) expCategoryTotals[t.category] = 0;
            expCategoryTotals[t.category] += t.amount;
        }
    });

    const pieLabels = Object.keys(expCategoryTotals);
    const pieData = Object.values(expCategoryTotals);

    // Chart.js Default Config adjustments
    Chart.defaults.color = '#94a3b8'; // text secondary
    Chart.defaults.font.family = 'Inter, sans-serif';

    // Destroy existing charts if they exist to prevent memory leaks and visual bugs
    if (expensePieChartInstance) {
        expensePieChartInstance.destroy();
    }

    if (pieLabels.length === 0) {
        pieCtx.style.display = 'none';
        if (pieEmptyState) pieEmptyState.style.display = 'block';
    } else {
        pieCtx.style.display = 'block';
        if (pieEmptyState) pieEmptyState.style.display = 'none';
        
        expensePieChartInstance = new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: pieLabels.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
                datasets: [{
                    data: pieData,
                    backgroundColor: [
                        '#f59e0b', // food
                        '#3b82f6', // transport
                        '#8b5cf6', // utilities
                        '#ec4899', // entertainment
                        '#ef4444', // shopping
                        '#64748b'  // other
                    ],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: '#e2e8f0', // text primary
                            padding: 20,
                            usePointStyle: true,
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed !== null) {
                                    label += formatMoneyPlain(context.parsed);
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });
    }

    // Process data for Bar Chart (Monthly Income vs Expense)
    // We'll show the last 6 months
    const monthlyData = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Initialize last 6 months
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        monthlyData[key] = {
            label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
            income: 0,
            expense: 0
        };
    }

    transactions.forEach(t => {
        const isInvestment = ['gold', 'silver', 'crypto'].includes(t.category);
        if (!isInvestment) {
            const tDate = new Date(t.date);
            const key = `${tDate.getFullYear()}-${tDate.getMonth()}`;
            if (monthlyData[key]) {
                if (t.type === 'income') monthlyData[key].income += t.amount;
                if (t.type === 'expense') monthlyData[key].expense += t.amount;
            }
        }
    });

    const barLabels = [];
    const barIncomeData = [];
    const barExpenseData = [];

    // Extract sorted by key (which preserves chronological order since we inserted them in order)
    Object.values(monthlyData).forEach(data => {
        barLabels.push(data.label);
        barIncomeData.push(data.income);
        barExpenseData.push(data.expense);
    });

    if (monthlyBarChartInstance) {
        monthlyBarChartInstance.destroy();
    }

    monthlyBarChartInstance = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: barLabels,
            datasets: [
                {
                    label: 'Income',
                    data: barIncomeData,
                    backgroundColor: '#10b981', // success
                    borderRadius: 4,
                    barPercentage: 0.6,
                    categoryPercentage: 0.8
                },
                {
                    label: 'Expense',
                    data: barExpenseData,
                    backgroundColor: '#ef4444', // danger
                    borderRadius: 4,
                    barPercentage: 0.6,
                    categoryPercentage: 0.8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    },
                    ticks: {
                        color: '#94a3b8',
                        callback: function(value, index, values) {
                            // Using a simpler format for axis ticks
                            return '$' + value;
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#94a3b8'
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: '#e2e8f0',
                        usePointStyle: true,
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += formatMoneyPlain(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            }
        }
    });
}

function initChatbot() {
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const closeChatbotBtn = document.getElementById('closeChatbotBtn');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotSendBtn = document.getElementById('chatbotSendBtn');
    const chatbotMessages = document.getElementById('chatbotMessages');

    if (chatbotToggle) {
        chatbotToggle.addEventListener('click', () => {
            chatbotWindow.classList.toggle('active');
            if (chatbotWindow.classList.contains('active')) {
                chatbotInput.focus();
            }
        });

        closeChatbotBtn.addEventListener('click', () => {
            chatbotWindow.classList.remove('active');
        });

        const sendChatMessage = () => {
            const text = chatbotInput.value.trim();
            if (!text) return;

            // Add user message
            const userMsgEl = document.createElement('div');
            userMsgEl.className = 'message user-message';
            userMsgEl.innerText = text;
            chatbotMessages.appendChild(userMsgEl);
            
            chatbotInput.value = '';
            chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

            // Simulate AI response based on keywords
            setTimeout(() => {
                const aiMsgEl = document.createElement('div');
                aiMsgEl.className = 'message ai-message';
                
                const lowerText = text.toLowerCase();
                let response = "";

                // Basic intelligence based on app data
                let totalBal = 0, totalInc = 0, totalExp = 0;
                transactions.forEach(t => {
                    const isInvestment = ['gold', 'silver', 'crypto'].includes(t.category);
                    if (!isInvestment) {
                        if (t.type === 'income') { totalInc += t.amount; totalBal += t.amount; }
                        else { totalExp += t.amount; totalBal -= t.amount; }
                    }
                });

                // Greetings
                if (/^(hi|hello|hey|greetings|howdy|yo)/.test(lowerText)) {
                    const greetings = ["Hello there! How can I assist your finances today?", "Hi! I'm PennyAI. What financial data do you need?", "Hey! Ready to look at your budget?"];
                    response = greetings[Math.floor(Math.random() * greetings.length)];
                } 
                // Identity
                else if (lowerText.includes('who are you') || lowerText.includes('what are you') || lowerText.includes('your name')) {
                    response = "I am PennyAI, your personal financial assistant built directly into the PennyPilot dashboard. I analyze your spending and help you save money!";
                }
                else if (lowerText.includes('how are you')) {
                    response = "I'm operating perfectly! All my circuits are focused on optimizing your portfolio. How are you doing today?";
                }
                // Financial Data Questions
                else if (lowerText.includes('balance') || lowerText.includes('how much money') || lowerText.includes('net worth') || lowerText.includes('how much do i have')) {
                    response = `Your current total cash balance is ${formatMoney(totalBal)}.`;
                    if (totalBal < 0) response += " It looks like you're in a deficit. You should check the Analytics tab to see where you can cut back.";
                    else if (totalBal > 0) response += " Great job staying in the green!";
                } 
                else if (lowerText.includes('expense') || lowerText.includes('spent') || lowerText.includes('spending') || lowerText.includes('outgoings')) {
                    response = `You have spent a total of ${formatMoney(totalExp)} so far. Check the Analytics tab for a detailed category breakdown!`;
                } 
                else if (lowerText.includes('income') || lowerText.includes('earned') || lowerText.includes('salary') || lowerText.includes('make')) {
                    response = `Your total recorded income is ${formatMoney(totalInc)}. Keep up the good work!`;
                } 
                else if (lowerText.includes('investment') || lowerText.includes('crypto') || lowerText.includes('gold') || lowerText.includes('silver') || lowerText.includes('portfolio')) {
                    response = `You can track your Gold, Silver, and Crypto investments in the Investments tab. Diversifying your portfolio is a great way to build long-term wealth.`;
                } 
                else if (lowerText.includes('save') || lowerText.includes('budget') || lowerText.includes('advice') || lowerText.includes('help me') || lowerText.includes('tips')) {
                    response = "To save more, I recommend looking at your highest spending category in the Analytics tab. Try setting a strict budget for that specific category next month. Also, automatically moving 20% of your income to investments can accelerate your wealth generation!";
                }
                else if (lowerText.includes('thank')) {
                    response = "You're very welcome! I'm always here to help you manage your money.";
                }
                else if (lowerText.includes('bye') || lowerText.includes('goodbye') || lowerText.includes('see ya')) {
                    response = "Goodbye! Have a prosperous day. I'll be here when you return.";
                }
                // Simple Math/Calculator
                else if (lowerText.includes('+') || lowerText.includes('-') || lowerText.includes('*') || lowerText.includes('/')) {
                    try {
                        const mathMatch = text.match(/[0-9]+(\s)?[\+\-\*\/](\s)?[0-9]+/);
                        if (mathMatch) {
                            const result = Function('"use strict";return (' + mathMatch[0] + ')')();
                            response = `The answer to your calculation is ${result}.`;
                        } else {
                            response = "I couldn't quite parse that math equation. Try formatting it simply, like '500 + 250'.";
                        }
                    } catch(e) {
                        response = "That looks like math, but I had trouble calculating it safely.";
                    }
                }
                // Jokes
                else if (lowerText.includes('joke') || lowerText.includes('funny') || lowerText.includes('laugh')) {
                    const jokes = [
                        "Why did the coin go to the therapist? Because it had too much cents!",
                        "What's a banker's favorite instrument? A loan arranger!",
                        "Why is money called dough? Because we all knead it!",
                        "Where do fish keep their money? In the river bank!"
                    ];
                    response = jokes[Math.floor(Math.random() * jokes.length)];
                }
                // Fallback for ALL other general conversation questions
                else {
                    const fallbacks = [
                        `That's an interesting question about "${text}"! While my primary expertise is in managing your PennyPilot portfolio, I'm always here to chat. Want to check your latest balance?`,
                        "I'm an AI specialized exclusively in personal finance. I might not know the exact answer to that, but I can definitely tell you how much you spent on food this month!",
                        "I'm still learning about general topics, but I'm a total expert at crunching your financial numbers. Try asking me about your budget or investments!",
                        "As a financial AI, my circuits are mainly tuned to money management. Would you like a summary of your recent transactions instead?",
                        "Fascinating! I'm best at providing insights on your expenses and income though. How is your budget holding up this week?",
                        "I'm not programmed with the answer to that just yet. But if you ask me 'How much money do I have?', I can tell you instantly!"
                    ];
                    response = fallbacks[Math.floor(Math.random() * fallbacks.length)];
                }

                aiMsgEl.innerText = response;
                chatbotMessages.appendChild(aiMsgEl);
                chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
            }, 700); // Slight delay for realism
        };

        chatbotSendBtn.addEventListener('click', sendChatMessage);
        chatbotInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendChatMessage();
        });
    }
}

// Start application
document.addEventListener('DOMContentLoaded', () => {
    init();
    initChatbot();
});
