document.addEventListener('DOMContentLoaded', () => {
    // Clear any existing session when landing on the login page
    sessionStorage.removeItem('pennypilot_currentUser');

    // --- Login Form Handling ---
    const loginForm = document.getElementById('loginForm');
    let isSignUpMode = true;
    
    // UI Elements for toggling
    const toggleModeBtn = document.getElementById('toggleMode');
    const toggleText = document.getElementById('toggleText');
    const submitBtn = document.getElementById('submitBtn');
    const formSubtitle = document.getElementById('formSubtitle');

    if (toggleModeBtn) {
        toggleModeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            isSignUpMode = !isSignUpMode;
            
            if (isSignUpMode) {
                formSubtitle.innerText = 'Create a new account';
                submitBtn.innerText = 'Create Account';
                toggleText.childNodes[0].nodeValue = 'Already have an account? ';
                toggleModeBtn.innerText = 'Sign in';
            } else {
                formSubtitle.innerText = 'Manage your wealth with elegance';
                submitBtn.innerText = 'Sign In';
                toggleText.childNodes[0].nodeValue = "Don't have an account? ";
                toggleModeBtn.innerText = 'Create account';
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value.trim().toLowerCase();
            const password = document.getElementById('password').value;
            
            if (!email || !password) {
                alert('Please fill in all fields.');
                return;
            }
            
            // Basic Multi-User Management
            let users = JSON.parse(localStorage.getItem('pennypilot_users') || '{}');
            
            if (isSignUpMode) {
                if (users[email]) {
                    alert('Email already exists! Please sign in.');
                    return;
                }
                // Register new user
                users[email] = { password: password };
                localStorage.setItem('pennypilot_users', JSON.stringify(users));
                // Automatically log them in after signup
            } else {
                if (!users[email]) {
                    alert('Account not found! Please create an account.');
                    return;
                }
                // User exists, verify password
                if (users[email].password !== password) {
                    alert('Incorrect password!');
                    return;
                }
            }

            // Set current logged-in user session
            sessionStorage.setItem('pennypilot_currentUser', email);
            
            // Add a simple loading effect
            const btn = submitBtn;
            const originalText = btn.innerHTML;
            btn.innerHTML = isSignUpMode ? 'Creating Account...' : 'Authenticating...';
            btn.style.opacity = '0.8';
            
            // Simulate API call delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 800);
        });
    }

    // --- Money Flow Animation Generation ---
    const moneyFlowContainer = document.getElementById('moneyFlow');
    
    if (moneyFlowContainer) {
        const symbols = ['$', '€', '£', '¥', '+100', '-50', '+250', '-20', '+500', '₹', '-100', '+1000', '+$', '-$', '🪙', '💎', '₿'];
        const types = ['income', 'expense', 'neutral'];
        
        // Generate 25 floating items for the background
        for (let i = 0; i < 25; i++) {
            createMoneyItem(symbols, types, moneyFlowContainer);
        }
    }
});

function createMoneyItem(symbols, types, container) {
    const item = document.createElement('div');
    item.classList.add('money-item');
    
    // Randomize content
    const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
    item.innerText = randomSymbol;
    
    // Assign type for color based on content
    if (randomSymbol.startsWith('+')) {
        item.classList.add('income');
    } else if (randomSymbol.startsWith('-')) {
        item.classList.add('expense');
    } else {
        const randomType = types[Math.floor(Math.random() * types.length)];
        item.classList.add(randomType);
    }
    
    // Randomize CSS properties
    const leftPos = Math.random() * 100; // Horizontal position
    const duration = 12 + Math.random() * 25; // Animation duration
    const delay = Math.random() * -20; // Negative delay to start immediately at different heights
    const size = 1 + Math.random() * 3; // Font size (1rem to 4rem)
    
    item.style.left = `${leftPos}%`;
    item.style.animationDuration = `${duration}s`;
    item.style.animationDelay = `${delay}s`;
    item.style.fontSize = `${size}rem`;
    
    // Maximum visibility - no blur
    item.style.filter = `none`;
    
    // Very high opacity to make it extremely visible
    item.style.opacity = (0.6 + Math.random() * 0.4).toString(); 
    item.style.textShadow = '0 0 20px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.4)'; // Intense glow
    
    container.appendChild(item);
}
