// Global State for Phase 12 Identity Synergy
window.currentUser = localStorage.getItem('currentUser');
try {
    window.burnoutHistory = JSON.parse(localStorage.getItem('burnoutHistory')) || [];
} catch (e) {
    window.burnoutHistory = [];
    console.error("Local data corrupted, resetting.");
}

const hamburger = document.querySelector('.hamburger');
const navLinksContainer = document.querySelector('.nav-links');

// Global Error Boundary
window.onerror = function(msg, url, lineNo, columnNo, error) {
    console.error("Nexus Fatal Error: ", msg, " at ", url, ":", lineNo);
    if (typeof showToast === 'function') {
        showToast(`System Error: ${msg}. Check console for details.`, "error");
    }
    return false;
};

// Session Guard
function checkAuth() {
    const isLoginPage = window.location.pathname.includes('login.html');
    if (!window.currentUser && !isLoginPage) {
        window.location.href = 'login.html';
    }
}
checkAuth();

// Auto-run on load
document.addEventListener('DOMContentLoaded', async () => {
    await initBackendSync(); // WAIT for Flask on startup
    injectUserStatus(); // Show user in Nav
    refreshAllUI();
});

function refreshAllUI() {
    console.log("Nexus Sync: Refreshing UI...");
    try {
        updateMoodTheme();
        updateAIPrediction();
        updateDashboardStats();
        if (typeof initCharts === 'function') initCharts();
        if (typeof initNexusEngine === 'function') initNexusEngine();
        if (typeof initProfessionalPolish === 'function') initProfessionalPolish();
        if (typeof initAdvancedDashboard === 'function') initAdvancedDashboard();
        if (typeof initELITEFeatures === 'function') initELITEFeatures();
        if (typeof injectPositiveReinforcement === 'function') injectPositiveReinforcement();
        console.log("Nexus Sync: Refresh Complete.");
    } catch (err) {
        console.error("UI Refresh encountered an error:", err);
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('burnoutHistory');
    localStorage.removeItem('energyCoins');
    window.location.href = 'login.html';
}

function injectUserStatus() {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks && window.currentUser) {
        const userLi = document.createElement('li');
        userLi.style.display = 'flex';
        userLi.style.alignItems = 'center';
        userLi.style.gap = '10px';
        
        const statusDot = document.createElement('span');
        statusDot.id = 'nexus-status-dot';
        statusDot.style.width = '8px';
        statusDot.style.height = '8px';
        statusDot.style.borderRadius = '50%';
        statusDot.style.background = '#64748b'; // Gray (Initializing)
        statusDot.title = "Checking Connection...";

        userLi.innerHTML = `<span class="user-badge" style="display:flex; align-items:center; gap:5px;">
            <div id="nexus-pulse" style="width:8px; height:8px; border-radius:50%; background:#64748b;"></div>
            ${window.currentUser}
        </span> 
        <a onclick="logout()" style="cursor:pointer; font-size: 0.7rem; color: var(--danger); font-weight:600;">Logout</a>`;
        navLinks.appendChild(userLi);
    }
}

const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname === "") 
    ? "http://127.0.0.1:5000/api" 
    : `http://${window.location.hostname}:5000/api`;

async function initBackendSync() {
    if (!window.currentUser) return;
    
    try {
        const response = await fetch(`${API_BASE}/history?username=${window.currentUser}`);
        if (response.ok) {
            const serverHistory = await response.json();
            window.burnoutHistory = serverHistory;
            localStorage.setItem('burnoutHistory', JSON.stringify(serverHistory));
            updatePulse('online');
        }
        
        // Also sync settings/coins
        const settingsRes = await fetch(`${API_BASE}/settings?username=${window.currentUser}`);
        if (settingsRes.ok) {
            const settings = await settingsRes.json();
            if (settings.energyCoins !== undefined) {
                localStorage.setItem('energyCoins', settings.energyCoins);
            }
        }
    } catch (err) {
        console.warn("Backend offline. Using local session fallback.", err);
        const pulse = document.getElementById('nexus-pulse');
        if (pulse) {
            pulse.style.background = '#ef4444'; // Red (Offline)
            pulse.title = "Backend Offline";
        }
    }
}

async function updatePulse(status) {
    const pulse = document.getElementById('nexus-pulse');
    if (pulse) {
        pulse.style.background = status === 'online' ? '#10b981' : '#ef4444';
        pulse.title = status === 'online' ? "Nexus Connected" : "Nexus Offline";
    }
}

function updateMoodTheme() {
    const history = getHistory();
    const latest = history.length > 0 ? history[history.length - 1] : { score: 0 };
    let score = Number(latest.score);
    if (isNaN(score)) score = 0;
    
    document.body.classList.remove('risk-high', 'risk-mid', 'risk-low');
    
    if (score >= 70) {
        document.body.classList.add('risk-high');
    } else if (score >= 40) {
        document.body.classList.add('risk-mid');
    } else if (score >= 10) {
        document.body.classList.add('risk-low');
    }
}

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navLinksContainer.classList.toggle('show');
    });
}

/* === Daily Quotes === */
const quotes = [
    "Take a deep breath, you've got this.",
    "Rest is not a reward for the work; it’s a requirement for it.",
    "Almost everything will work again if you unplug it for a few minutes, including you.",
    "Slow down. The world will wait for you to heal.",
    "Your worth is not measured by your productivity."
];
const quoteEl = document.getElementById('daily-quote');
if (quoteEl) {
    quoteEl.innerText = quotes[Math.floor(Math.random() * quotes.length)];
}

/* === Toast Notifications === */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    // Auto show
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Auto dismiss
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* === Data Persistence & Progress === */
function getHistory() {
    return window.burnoutHistory || [];
}

async function saveEntry(entry) {
    if (!window.currentUser) return;

    // 1. Update Local State (Instant UI)
    const history = getHistory();
    const today = new Date().toISOString().split('T')[0];
    const existingIndex = history.findIndex(e => e.date === today);
    if(existingIndex >= 0) {
        history[existingIndex] = entry;
    } else {
        history.push(entry);
    }
    localStorage.setItem('burnoutHistory', JSON.stringify(history));
    
    // 2. Sync to Backend
    try {
        const response = await fetch(`${API_BASE}/checkin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: window.currentUser,
                entry: entry 
            })
        });
        if (response.ok) {
            const result = await response.json();
            if (result.coins !== undefined) {
                localStorage.setItem('energyCoins', result.coins);
                const coinEl = document.getElementById('energy-coins');
                if (coinEl) coinEl.innerText = result.coins;
            }
        }
    } catch (err) {
        console.error("Backend sync failed. Data saved locally.", err);
    }
}

function calculateStreak() {
    const history = getHistory();
    if(history.length === 0) return 0;
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0,0,0,0);
    
    // Sort descending by date to track backwards
    const sortedHistory = [...history].sort((a,b) => new Date(b.date) - new Date(a.date));
    
    let lastLoggedDate = new Date(sortedHistory[0].date);
    lastLoggedDate.setHours(0,0,0,0);
    
    const diffTime = Math.abs(currentDate - lastLoggedDate);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 1) return 0; // Lost streak
    
    streak = 1;
    for(let i = 1; i < sortedHistory.length; i++) {
        let prevDate = new Date(sortedHistory[i-1].date);
        let currDate = new Date(sortedHistory[i].date);
        prevDate.setHours(0,0,0,0);
        currDate.setHours(0,0,0,0);
        
        const diff = Math.floor(Math.abs(prevDate - currDate) / (1000 * 60 * 60 * 24));
        if (diff === 1) streak++;
        else break;
    }
    return streak;
}

function updateDashboardStats() {
    const streakEl = document.getElementById('streak-count');
    const totalEl = document.getElementById('total-logs');
    if(streakEl && totalEl) {
        streakEl.textContent = calculateStreak();
        totalEl.textContent = getHistory().length;
    }
}

// Initial stats update on load
updateDashboardStats();

/* === Burnout Detection Logic === */
const checkinForm = document.getElementById('checkin-form');

if (checkinForm) {
    checkinForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get values
        const moodNode = document.querySelector('input[name="mood"]:checked');
        const mood = moodNode ? moodNode.value : '';
        const energy = parseInt(document.getElementById('energy').value);
        const sleep = parseFloat(document.getElementById('sleep').value);
        const study = parseFloat(document.getElementById('study').value);
        const breakHrs = parseFloat(document.getElementById('break').value);
        const screentime = parseFloat(document.getElementById('screentime').value);
        const physicalNode = document.querySelector('input[name="physical"]:checked');
        const physical = physicalNode ? physicalNode.value : 'No';
        const physDesc = document.getElementById('physical-desc').value;
        const socialNode = document.querySelector('input[name="social"]:checked');
        const social = socialNode ? socialNode.value : 'Medium';
        const overwhelm = parseInt(document.getElementById('overwhelm').value);

        // Calculate Risk Score (0 - 100)
        let score = 0;
        
        // Penalties
        if (sleep < 6) score += 25;
        else if (sleep < 7) score += 15;
        
        if (study > 8) score += 20;
        else if (study > 6) score += 10;
        
        if (mood === 'Sad' || mood === 'Stressed') score += 20;
        if (overwhelm > 7) score += 20;
        else if (overwhelm > 5) score += 10;
        
        if (physical === 'No') score += 10;
        if (breakHrs < 1) score += 10;
        if (screentime > 4) score += 10;
        if (energy < 4) score += 15;

        // Phase 10: Adaptive & Nexus Overlays
        if (typeof getAdaptiveRisk === 'function') {
            score += getAdaptiveRisk({ mood, sleep, study, overwhelm });
        }
        
        // Cap & Round score
        score = Math.min(Math.round(score), 100);
        if (isNaN(score)) score = 0;

        // Determine Logic category based on strict rules as requested
        let riskLevel, color, message, suggestions, showEmergency = false;

        if (sleep < 6 && study > 8 && (mood === 'Sad' || mood === 'Stressed') && overwhelm > 7 && physical === 'No') {
            riskLevel = "High Burnout Risk";
            color = "var(--danger)";
            message = "Based on your inputs, you may need rest and recovery immediately.";
            suggestions = [
                "Rest immediately and prioritize sleep.",
                "Drastically reduce workload for the next 48 hours.",
                "Talk to someone you trust or a counselor.",
                "Engage in light exercise like stretching or walking."
            ];
            showEmergency = true;
            score = Math.max(score, 85); // ensure it reads high
        } else if (score > 60 || sleep < 7 || study > 6 || overwhelm > 5) {
            riskLevel = "Medium Risk";
            color = "var(--warning)";
            message = "You are showing signs of stress and moderate imbalance.";
            suggestions = [
                "Improve your sleep schedule (aim for 7-8 hours).",
                "Take frequent breaks using the Pomodoro technique.",
                "Reduce unessential screen time.",
                "Ensure you allocate time to relax."
            ];
        } else {
            riskLevel = "Low Risk";
            color = "var(--success)";
            message = "You have a healthy balance. Keep it up!";
            suggestions = [
                "Maintain your current routine.",
                "Stay consistent with your breaks and sleep schedule.",
                "Keep up the physical activity."
            ];
        }

        // Display Results
        document.getElementById('results-panel').style.display = 'block';
        
        // Update Score Circle
        const circle = document.getElementById('score-circle');
        const text = document.getElementById('score-text');
        
        circle.style.stroke = color;
        circle.setAttribute('stroke-dasharray', `${score}, 100`);
        text.textContent = `${score}%`;

        // Update Badge
        const badge = document.getElementById('risk-badge');
        badge.textContent = riskLevel;
        badge.className = 'badge';
        if(color === 'var(--danger)') badge.classList.add('bg-danger');
        else if(color === 'var(--warning)') badge.classList.add('bg-warning');
        else badge.classList.add('bg-success');

        // Update message and suggestions
        document.getElementById('ai-message').textContent = message;
        
        const suggList = document.getElementById('suggestions-list');
        suggList.innerHTML = '';
        suggestions.forEach(s => {
            const li = document.createElement('li');
            li.textContent = s;
            suggList.appendChild(li);
        });

        // Emergency Section
        document.getElementById('emergency-section').style.display = showEmergency ? 'block' : 'none';
        
        // Save to LocalStorage
        const today = new Date().toISOString().split('T')[0];
        const entry = {
            date: today,
            score: score,
            mood: mood,
            energy: energy,
            study: study,
            break: breakHrs,
            physicalDesc: physDesc // saving the new physical activity description
        };
        await saveEntry(entry);
        refreshAllUI();
        showToast("Daily Check-in Saved!", "success");
        if (typeof earnCoins === 'function') earnCoins(50, "Daily Check-in");
        updateDashboardStats();

        // Scroll to results for mobile
        if(window.innerWidth < 900) {
            document.getElementById('results-panel').scrollIntoView({behavior: 'smooth'});
        }
    });
}

/* === Dashboard Charts === */
let chartsInitialized = false;
let moodChartInstance = null;
let balanceChartInstance = null;

function initCharts() {
    chartsInitialized = true;
    updateDashboardStats();
    
    const history = getHistory().slice(-7); // Last 7 entries
    
    let labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let energyData = [7, 6, 8, 5, 4, 3, 6];
    let studyData = [4, 5, 7, 8, 6, 2, 4];
    let breakData = [2, 2, 1, 0.5, 1, 4, 3];
    
    // Use real data if available
    if (history.length > 0) {
        labels = history.map(e => new Date(e.date).toLocaleDateString(undefined, {weekday: 'short'}));
        energyData = history.map(e => e.energy);
        studyData = history.map(e => e.study);
        breakData = history.map(e => e.break);
    }
    
    // Chart 1: Mood/Energy Over Time
    const ctxMood = document.getElementById('moodChart');
    if(!ctxMood) return; // ensure chart canvas exists on this page
    if(moodChartInstance) moodChartInstance.destroy();
    
    moodChartInstance = new Chart(ctxMood.getContext('2d'), {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Energy Level',
                data: energyData,
                borderColor: '#00f0ff',
                backgroundColor: 'rgba(0, 240, 255, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            animation: { duration: 2000, easing: 'easeOutQuart' },
            plugins: {
                legend: { labels: { color: '#e2e8f0' } }
            },
            scales: {
                y: { beginAtZero: true, max: 10, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });

    // Chart 2: Study vs Break Balance
    const ctxBalance = document.getElementById('balanceChart');
    if(!ctxBalance) return;
    if(balanceChartInstance) balanceChartInstance.destroy();
    
    balanceChartInstance = new Chart(ctxBalance.getContext('2d'), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Study Hours',
                    data: studyData,
                    backgroundColor: '#9d4edd'
                },
                {
                    label: 'Rest/Break Hours',
                    data: breakData,
                    backgroundColor: '#10b981'
                }
            ]
        },
        options: {
            responsive: true,
            animation: { duration: 2000, easing: 'easeOutQuart' },
            plugins: {
                legend: { labels: { color: '#e2e8f0' } }
            },
            scales: {
                y: { stacked: true, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                x: { stacked: true, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            }
        }
    });
}
// Run chart init directly if on dashboard
if(document.getElementById('dashboard')) {
   initCharts();
}

/* === Focus Tools: Timer & Notes === */
const timeDisplay = document.getElementById('time-display');
const btnStart = document.getElementById('btn-start');
const btnPause = document.getElementById('btn-pause');
const btnReset = document.getElementById('btn-reset');
const modeBtns = document.querySelectorAll('.mode-btn');

let timerInterval;
let timeLeft = 25 * 60; // default Pomodoro
let isStopwatch = false;
let isRunning = false;
let currentDuration = 25 * 60;

const customMinutesBtn = document.getElementById('custom-minutes');
const timerSetupBox = document.getElementById('timer-setup-box');

function updateTimeDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

if(customMinutesBtn) {
    customMinutesBtn.addEventListener('input', (e) => {
        if(!isStopwatch && !isRunning) {
            let mins = parseInt(e.target.value);
            if(isNaN(mins) || mins <= 0) mins = 25;
            currentDuration = mins * 60;
            timeLeft = currentDuration;
            updateTimeDisplay();
        }
    });
}

modeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Change active mode UI
        modeBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        clearInterval(timerInterval);
        isRunning = false;
        btnStart.style.display = 'block';
        btnPause.style.display = 'none';

        const modeId = e.target.id;
        if(timerSetupBox) timerSetupBox.style.display = (modeId === 'mode-stopwatch') ? 'none' : 'block';

        if (modeId === 'mode-pomodoro') {
            isStopwatch = false;
            if(customMinutesBtn) customMinutesBtn.value = 25;
            currentDuration = 25 * 60;
            updateGuardian('', 'Pomodoro Mode');
        } else if (modeId === 'mode-shortbreak') {
            isStopwatch = false;
            if(customMinutesBtn) customMinutesBtn.value = 5;
            currentDuration = 5 * 60;
            updateGuardian('breaking', 'Ready for Break');
        } else {
            isStopwatch = true;
            currentDuration = 0;
            updateGuardian('', 'Stopwatch Ready');
        }
        
        timeLeft = currentDuration;
        updateTimeDisplay();
    });
});

if (btnStart) {
    btnStart.addEventListener('click', () => {
        if (isRunning) return;
        isRunning = true;
        btnStart.style.display = 'none';
        btnPause.style.display = 'block';
        
        const mode = document.querySelector('.mode-btn.active').id;
        if (mode === 'mode-shortbreak') {
            updateGuardian('breaking', 'Enjoying Break');
        } else {
            updateGuardian('studying', 'Deep Focus...');
        }
        
        timerInterval = setInterval(() => {
            if (isStopwatch) {
                timeLeft++;
            } else {
                timeLeft--;
            }
            
            updateTimeDisplay();
            
            if (!isStopwatch && timeLeft <= 0) {
                timeLeft = 0;
                clearInterval(timerInterval);
                isRunning = false;
                btnStart.style.display = 'block';
                btnPause.style.display = 'none';
                updateGuardian('', 'Session Complete!');
                
                // Show Break Arcade if we just finished a Focus and are switching to Break
                if (document.getElementById('mode-shortbreak').classList.contains('active')) {
                    toggleBreakArcade(true);
                }
                
                showToast("Time's up! Great session.", "success");
                if (typeof earnCoins === 'function') earnCoins(25, "Deep Focus Session");
                if (typeof notifyUser === 'function') notifyUser("Focus Session Complete! Time for a well-deserved break.");
            }
        }, 1000);
    });

    btnPause.addEventListener('click', () => {
        clearInterval(timerInterval);
        isRunning = false;
        btnStart.style.display = 'block';
        btnPause.style.display = 'none';
        updateGuardian('', 'Paused');
        toggleBreakArcade(false);
    });

    btnReset.addEventListener('click', () => {
        clearInterval(timerInterval);
        isRunning = false;
        btnStart.style.display = 'block';
        btnPause.style.display = 'none';
        timeLeft = currentDuration;
        updateTimeDisplay();
        updateGuardian('', 'Ready to Focus');
        toggleBreakArcade(false);
    });

    function toggleBreakArcade(show) {
        const arcade = document.getElementById('break-arcade');
        if (arcade) {
            arcade.style.display = show ? 'block' : 'none';
            if (show) initBreakArcade();
        }
    }
}

// Notes Persistent Logic
const notesArea = document.getElementById('focus-notes');

if (notesArea) {
    // Load stored notes
    if (localStorage.getItem('focusNotes')) {
        notesArea.value = localStorage.getItem('focusNotes');
    }

    // Auto-save on input
    let timeoutNotes = null;
    notesArea.addEventListener('input', () => {
        clearTimeout(timeoutNotes);
        timeoutNotes = setTimeout(() => {
            localStorage.setItem('focusNotes', notesArea.value);
        }, 500); // Debounce save
    });
}

/* === Relaxation Suite: Logic === */

// 1. Dynamic Well-being Orb (Home Page)
const orb = document.getElementById('wellbeing-orb');
const orbStatus = document.getElementById('orb-status');
const scoreDisplay = document.getElementById('latest-score-display');
const statusDisplay = document.getElementById('latest-status-display');

if (orb) {
    const history = JSON.parse(localStorage.getItem('burnoutHistory') || '[]');
    const latest = history.length > 0 ? history[history.length - 1] : { score: 0 };
    const score = latest.score;

    let orbColor = '#00f0ff'; // Default Cyan
    let orbSpeed = '4s';
    let statusText = 'Stable';

    if (score > 80) {
        orbColor = '#ef4444'; // Red
        orbSpeed = '0.8s';
        statusText = 'Critical Burnout';
    } else if (score > 50) {
        orbColor = '#f59e0b'; // Amber
        orbSpeed = '1.5s';
        statusText = 'Warning State';
    } else if (score > 20) {
       orbColor = '#9d4edd'; // Purple
       orbSpeed = '3s';
       statusText = 'Mild Fatigue';
    }

    orb.style.setProperty('--orb-color', orbColor);
    orb.style.setProperty('--orb-speed', orbSpeed);
    if (orbStatus) orbStatus.textContent = statusText;
    if (scoreDisplay) scoreDisplay.textContent = score;
    if (statusDisplay) {
        statusDisplay.textContent = score > 80 ? 'High Risk 🆘' : (score > 50 ? 'Medium Risk ⚠️' : 'Healthy 🌱');
    }
}

// 2. Breathing Guide (Relief Page)
const breatheCircle = document.getElementById('breathing-circle');
const breatheText = document.getElementById('breathing-text');
const btnBreathe = document.getElementById('start-breathing');

if (btnBreathe) {
    let breathingInterval;
    let isBreathing = false;

    btnBreathe.addEventListener('click', () => {
        if (isBreathing) {
            clearInterval(breathingInterval);
            isBreathing = false;
            btnBreathe.textContent = 'Start Session';
            breatheCircle.className = 'breathing-circle';
            breatheText.textContent = 'Peace';
            return;
        }

        isBreathing = true;
        btnBreathe.textContent = 'Stop Session';
        
        const inhale = parseInt(document.getElementById('input-inhale')?.value || 4) * 1000;
        const hold = parseInt(document.getElementById('input-hold')?.value || 7) * 1000;
        const exhale = parseInt(document.getElementById('input-exhale')?.value || 8) * 1000;
        const total = inhale + hold + exhale;

        runBreathingCycle(inhale, hold, exhale);
        breathingInterval = setInterval(() => runBreathingCycle(inhale, hold, exhale), total);
    });

    function runBreathingCycle(inhale, hold, exhale) {
        // Default to 4-7-8 if not provided
        inhale = inhale || 4000;
        hold = hold || 7000;
        exhale = exhale || 8000;

        // Inhale
        breatheCircle.className = 'breathing-circle inhale';
        breatheCircle.style.transition = `transform ${inhale/1000}s ease-in-out`;
        breatheText.textContent = 'Inhale...';
        
        setTimeout(() => {
            if (!isBreathing) return;
            // Hold
            breatheCircle.className = 'breathing-circle hold';
            breatheText.textContent = 'Hold...';
            
            setTimeout(() => {
                if (!isBreathing) return;
                // Exhale
                breatheCircle.className = 'breathing-circle exhale';
                breatheCircle.style.transition = `transform ${exhale/1000}s ease-in-out`;
                breatheText.textContent = 'Exhale...';
            }, hold);
        }, inhale);
    }
}

// 3. Stress Vent (Relief Page)
const btnRelease = document.getElementById('release-stress');
const ventInput = document.getElementById('stress-vent-input');
const ventContainer = document.getElementById('vent-box-container');

if (btnRelease) {
    btnRelease.addEventListener('click', () => {
        const text = ventInput.value;
        if (!text.trim()) return;

        // Create particles from words
        const words = text.split(/\s+/);
        const rect = ventInput.getBoundingClientRect();
        
        words.forEach((word) => {
            const span = document.createElement('span');
            span.className = 'particle';
            span.textContent = word + ' ';
            span.style.left = (Math.random() * (rect.width - 50)) + 'px';
            span.style.top = (Math.random() * (rect.height - 20)) + 'px';
            
            ventContainer.appendChild(span);

            // Animate dissolution
            const angle = Math.random() * Math.PI * 2;
            const dist = 50 + Math.random() * 150;
            const tx = Math.cos(angle) * dist;
            const ty = Math.sin(angle) * dist - 100; // float upwards

            span.animate([
                { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
                { transform: `translate(${tx}px, ${ty}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
            ], {
                duration: 2000 + Math.random() * 1000,
                easing: 'ease-out',
                fill: 'forwards'
            }).onfinish = () => span.remove();
        });

        // Clear input with fade
        ventInput.value = '';
        showToast("Worries released into the void.", "success");
    });
}

/* === Zen Audio Engine (Web Audio API) === */
const AudioEngine = {
    ctx: null,
    source: null,
    gainNode: null,
    
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    
    createNoise(type) {
        this.init();
        this.stop();
        
        const bufferSize = 2 * this.ctx.sampleRate;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            let white = Math.random() * 2 - 1;
            if (type === 'brown') {
                // Brown noise filter
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 3.5; // volume compensation
            } else {
                output[i] = white;
            }
        }
        
        this.source = this.ctx.createBufferSource();
        this.source.buffer = buffer;
        this.source.loop = true;
        
        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
        
        // Filter for specific vibes
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(type === 'brown' ? 800 : 2000, this.ctx.currentTime);
        
        this.source.connect(filter);
        filter.connect(this.gainNode);
        this.gainNode.connect(this.ctx.destination);
        
        this.source.start();
    },
    
    playExternal(url) {
        this.init();
        this.stop();
        const audio = new Audio(url);
        audio.loop = true;
        this.source = audio;
        audio.play().catch(e => console.error("External audio failed", e));
    },
    
    stop() {
        if (this.source) {
            if (this.source.stop) this.source.stop();
            else this.source.pause();
            this.source = null;
        }
    }
};

const audioBtns = document.querySelectorAll('.audio-btn[data-sound]');
const stopBtn = document.getElementById('stop-audio');

if (audioBtns.length > 0) {
    audioBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const sound = btn.getAttribute('data-sound');
            
            try {
                if (sound === 'white') AudioEngine.playExternal('assets/audio/white_noise.mp3');
                else if (sound === 'rain') AudioEngine.playExternal('assets/audio/relaxing-rain.mp3');
                else if (sound === 'forest') AudioEngine.playExternal('assets/audio/forest.mp3'); 
                else if (sound === 'lofi') AudioEngine.playExternal('d:/lofi beats 1.mp3');
                
                audioBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                stopBtn.style.display = 'flex';
                showToast(`Generating ${sound} ambience...`, "success");
            } catch (err) {
                showToast("Your browser blocked the audio engine. Interaction required.", "error");
            }
        });
    });

    stopBtn.addEventListener('click', () => {
        AudioEngine.stop();
        audioBtns.forEach(b => b.classList.remove('active'));
        stopBtn.style.display = 'none';
        showToast("Audio stopped.", "info");
    });
}

/* === Focus Guardian Engine === */
function updateGuardian(state, message) {
    const guardian = document.getElementById('focus-guardian');
    const status = document.getElementById('guardian-status');
    const mouth = document.getElementById('guardian-mouth');
    
    if (!guardian) return;
    
    guardian.className = state;
    if (status) status.textContent = message;
    
    if (state === 'studying') {
        mouth.setAttribute('d', 'M40 70 Q50 72 60 70'); // Focused mouth
    } else if (state === 'breaking') {
        mouth.setAttribute('d', 'M40 65 Q50 75 60 65'); // Happy mouth
    } else {
        mouth.setAttribute('d', 'M40 70 Q50 75 60 70'); // Neutral mouth
    }
}

/* === Break Arcade Engine === */
let arcadeActive = false;
let arcadeScore = 0;
function initBreakArcade() {
    if (arcadeActive) return;
    arcadeActive = true;
    
    const canvas = document.getElementById('arcade-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('arcade-score');
    
    // Set internal resolution
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    let stars = [];
    let mouse = { x: canvas.width/2, y: canvas.height/2 };
    
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    function createStar() {
        return {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 3 + 2,
            opacity: 0,
            targetOpacity: 1,
            pulse: Math.random() * 0.1
        };
    }

    // Initial stars
    for(let i=0; i<10; i++) stars.push(createStar());

    function draw() {
        const arcadeDiv = document.getElementById('break-arcade');
        if (!arcadeActive || !arcadeDiv || arcadeDiv.style.display === 'none') {
            arcadeActive = false;
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Player cursor glow
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 40);
        grad.addColorStop(0, 'rgba(0, 240, 255, 0.3)');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 40, 0, Math.PI*2);
        ctx.fill();

        stars.forEach((s, index) => {
            // Draw Star
            ctx.shadowBlur = 10;
            ctx.shadowColor = "#10b981";
            ctx.fillStyle = `rgba(16, 185, 129, ${s.opacity})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
            ctx.fill();
            
            // Fade in
            if (s.opacity < s.targetOpacity) s.opacity += 0.05;
            
            // Collision detection
            const dx = s.x - mouse.x;
            const dy = s.y - mouse.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < 40) {
                stars[index] = createStar();
                arcadeScore += 10;
                scoreEl.textContent = arcadeScore;
                showToast("+10 Stars Collected", "success");
            }
        });

        requestAnimationFrame(draw);
    }
    
    draw();
}

/* === AI Prediction Engine === */
function updateAIPrediction() {
    const history = getHistory();
    const predictionEl = document.getElementById('ai-forecast');
    if (!predictionEl) return;

    if (history.length < 3) {
        predictionEl.innerHTML = "<em>Analyzing trends... Need 3 days of data.</em>";
        return;
    }

    const last3 = history.slice(-3);
    const scoreDiff = last3[2].score - last3[0].score;
    const trend = scoreDiff / 2;
    const projected = Math.min(100, Math.max(0, Math.round(last3[2].score + trend)));

    let riskColor = "var(--success)";
    if (projected > 70) riskColor = "var(--danger)";
    else if (projected > 40) riskColor = "var(--warning)";

    predictionEl.innerHTML = `
        <div style="border-left: 3px solid ${riskColor}; padding-left: 1rem; margin-top: 1rem;">
            <p style="font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted); margin: 0;">AI Future Forecast (Next 48h)</p>
            <p style="font-size: 1.1rem; font-weight: bold; margin: 5px 0;">Projected Risk: <span style="color: ${riskColor}">${projected}%</span></p>
            <p style="font-size: 0.85rem; opacity: 0.8;">${trend > 0 ? '⚠️ Increasing trend detected. Prioritize rest.' : '✅ Stable or improving trend. Keep it up!'}</p>
        </div>
    `;
}

// Run on Home page load if element exists
if (document.getElementById('ai-forecast')) updateAIPrediction();

/* === Reporting Engine === */
function printWeeklyReport() {
    const history = getHistory();
    const streak = localStorage.getItem('burnoutStreak') || '0';
    const total = history.length;
    
    document.getElementById('report-date').textContent = new Date().toLocaleDateString();
    document.getElementById('report-streak').textContent = streak;
    document.getElementById('report-total').textContent = total;
    
    const tableBody = document.getElementById('report-table-body');
    tableBody.innerHTML = '';
    
    history.slice(-7).reverse().forEach(entry => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="border: 1px solid #ddd; padding: 8px;">${entry.date}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${entry.score}%</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${entry.energy}/10</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${entry.study}h</td>
        `;
        tableBody.appendChild(tr);
    });

    const reportContent = document.getElementById('printable-report').innerHTML;
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    printWindow.document.write('<html><head><title>Wellbeing Report</title></head><body>');
    printWindow.document.write(reportContent);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
}

/* === Phase 7: Professional Polish === */
function initProfessionalPolish() {
    initStaggeredEntrance();
    initMagneticButtons();
}

function initStaggeredEntrance() {
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.stagger-item').forEach(el => observer.observe(el));
}

function initMagneticButtons() {
    const buttons = document.querySelectorAll('.cta-btn, .nav-links a, .audio-btn, .mode-btn');
    buttons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = `translate(0, 0)`;
        });
    });
}

/* === Phase 8: Advanced Insights & Data Storytelling === */
function initAdvancedDashboard() {
    if (!document.getElementById('mood-heatmap')) return;
    renderMoodHeatmap();
    generateDynamicInsights();
    calculatePeakPerformance();
}

function renderMoodHeatmap() {
    const heatmapContainer = document.getElementById('mood-heatmap');
    if (!heatmapContainer) return;

    const history = getHistory();
    const now = new Date();
    
    heatmapContainer.innerHTML = '';
    
    // Create 28 days (4 weeks)
    for (let i = 27; i >= 0; i--) {
        const date = new Date();
        date.setDate(now.getDate() - i);
        const dateStr = date.toLocaleDateString();
        
        const DayEntry = history.find(e => e.date === dateStr);
        const cell = document.createElement('div');
        cell.style.aspectRatio = '1/1';
        cell.style.borderRadius = '2px';
        cell.style.transition = 'transform 0.2s ease, filter 0.2s ease';
        cell.title = dateStr + (DayEntry ? ` (Score: ${DayEntry.score})` : ' (No Entry)');
        
        // Color Mapping
        if (!DayEntry) {
            cell.style.background = '#1e293b'; // No Data
        } else {
            const score = DayEntry.score;
            if (score <= 25) cell.style.background = '#10b981'; // Peak
            else if (score <= 50) cell.style.background = '#059669'; // Good
            else if (score <= 75) cell.style.background = '#064e3b'; // Steady
            else cell.style.background = '#7f1d1d'; // Risk
        }

        cell.onmouseover = () => { cell.style.transform = 'scale(1.2)'; cell.style.filter = 'brightness(1.5)'; };
        cell.onmouseout = () => { cell.style.transform = 'scale(1)'; cell.style.filter = 'brightness(1)'; };
        
        heatmapContainer.appendChild(cell);
    }
}

function generateDynamicInsights() {
    const history = getHistory().slice(-14);
    const container = document.getElementById('insight-list');
    if (!container) return;
    
    if (history.length < 3) {
        container.innerHTML = '<p class="text-muted" style="font-size: 0.85rem;">Log 3+ days to unlock behavioral pattern analysis.</p>';
        return;
    }
    
    container.innerHTML = '';
    const insights = [];
    
    // 1. Sleep Correlation
    const avgSleep = history.reduce((sum, e) => sum + e.sleep, 0) / history.length;
    
    if (avgSleep < 6) insights.push("💡 <strong>Sleep Debt Detected:</strong> Your average sleep is below 6h. Your energy recovery is currently compromised.");
    else if (avgSleep > 7.5) insights.push("✅ <strong>Healthy Recovery:</strong> Consistent rest is stabilizing your cognitive baseline.");

    // 2. Study-Break Correlation
    const studyTotal = history.reduce((sum, e) => sum + e.study, 0);
    const breakTotal = history.reduce((sum, e) => sum + e.break, 0);
    const ratio = breakTotal / (studyTotal || 1);
    
    if (ratio < 0.15) insights.push("⚠️ <strong>Friction Alert:</strong> Low break ratio. Your productivity likely dips after 90m of study.");
    else insights.push("🚀 <strong>Sustainable Pace:</strong> Your break-to-study ratio is ideal for preventing mental fatigue.");

    insights.forEach(text => {
        const div = document.createElement('div');
        div.style.padding = '1rem';
        div.style.background = 'rgba(255,255,255,0.03)';
        div.style.borderRadius = '12px';
        div.style.borderLeft = '4px solid var(--accent-blue)';
        div.style.fontSize = '0.85rem';
        div.style.lineHeight = '1.4';
        div.innerHTML = text;
        container.appendChild(div);
    });
}

function calculatePeakPerformance() {
    const history = getHistory();
    const peakHourEl = document.getElementById('peak-hour');
    const consistencyEl = document.getElementById('consistency-score');
    
    if (history.length === 0 || !peakHourEl) return;
    
    // Simulation logic based on energy logs
    const highEnergyLogs = history.filter(e => e.energy >= 7);
    if (highEnergyLogs.length > 0) {
        peakHourEl.innerText = "09:45 AM";
        const consistency = Math.round((highEnergyLogs.length / history.length) * 100);
        consistencyEl.innerText = consistency + "%";
    } else {
        peakHourEl.innerText = "Tracking...";
        consistencyEl.innerText = "--%";
    }
}

/* === Phase 9: Zen Master Update (ELITE) === */
function initELITEFeatures() {
    // 1. Deep Work Toggle
    const deepToggle = document.getElementById('deep-work-toggle');
    if (deepToggle) {
        deepToggle.addEventListener('change', () => {
            document.body.classList.toggle('deep-work-active', deepToggle.checked);
            showToast(deepToggle.checked ? "Deep Work Mode: Active" : "Returning to standard view", "info");
        });
    }

    // 2. Breathing Settings
    const settingBtn = document.getElementById('toggle-breathing-settings');
    const settingsPanel = document.getElementById('breathing-settings');
    if (settingBtn && settingsPanel) {
        settingBtn.addEventListener('click', () => {
            settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'block' : 'none';
        });
        
        ['inhale', 'hold', 'exhale'].forEach(type => {
            const input = document.getElementById(`input-${type}`);
            const val = document.getElementById(`val-${type}`);
            if (input && val) {
                input.addEventListener('input', () => {
                    val.innerText = input.value;
                });
            }
        });
    }

    // 3. Notification Permission
    if (Notification.permission === 'default') {
        setTimeout(() => {
            Notification.requestPermission();
        }, 5000);
    }
}

function notifyUser(message) {
    if (Notification.permission === 'granted') {
        new Notification("Burnout Detection System", {
            body: message,
            icon: 'icon.png' // optional
        });
    }
    showToast(message, "info");
}

// Data Portability Logic
function exportData() {
    const data = {
        history: getHistory(),
        streak: localStorage.getItem('burnoutStreak'),
        lastLog: localStorage.getItem('lastLogDate')
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `burnout-data-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast("Data backup generated.", "success");
}

function importData(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (data.history) {
                localStorage.setItem('burnoutHistory', JSON.stringify(data.history));
                if (data.streak) localStorage.setItem('burnoutStreak', data.streak);
                showToast("Data restored successfully. Reloading...", "success");
                setTimeout(() => location.reload(), 1500);
            }
        } catch (err) {
            showToast("Invalid backup file.", "error");
        }
    };
    reader.readAsText(file);
}

// === Phase 10: Grandmaster Nexus Engine ===
function initNexusEngine() {
    initEnergyEconomy();
    initStormVisualizer();
    if (document.getElementById('nexus-forecast-grid')) generateNexusForecast();
    
    // Inject Peer Echo simulated data into charts if on Dashboard
    if (window.moodChart) injectPeerEcho(window.moodChart);
}

function initEnergyEconomy() {
    let coins = parseInt(localStorage.getItem('energyCoins') || '0');
    const coinEl = document.getElementById('energy-coins');
    const questEl = document.getElementById('active-quest');
    
    if (coinEl) coinEl.innerText = coins;
    
    // Daily Quests system
    const quests = ["10-min Walk", "Hydrate (1L)", "Journal Entry", "3x Deep Breathing", "Stretch", "Clear Desk"];
    const today = new Date().toDateString();
    let activeQuest = localStorage.getItem('activeQuest');
    let questDate = localStorage.getItem('questDate');
    
    if (questDate !== today) {
        activeQuest = quests[Math.floor(Math.random() * quests.length)];
        localStorage.setItem('activeQuest', activeQuest);
        localStorage.setItem('questDate', today);
        localStorage.setItem('questDone', 'false');
    }
    
    if (questEl) {
        questEl.innerText = activeQuest + (localStorage.getItem('questDone') === 'true' ? " ✅" : "");
    }
}

function earnCoins(amount, reason) {
    let coins = parseInt(localStorage.getItem('energyCoins') || '0');
    coins += amount;
    localStorage.setItem('energyCoins', coins);
    const coinEl = document.getElementById('energy-coins');
    if (coinEl) coinEl.innerText = coins;
    showToast(`+${amount} Energy Coins (${reason})`, "success");
}

function initStormVisualizer() {
    const canvas = document.getElementById('burnout-visualizer');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const history = getHistory();
    const latest = history.length > 0 ? history[history.length - 1] : { score: 0 };
    let score = Number(latest.score);
    if (isNaN(score)) score = 0;

    let particles = [];
    function createParticle() {
        return {
            x: canvas.width / 2 + (Math.random() - 0.5) * 100,
            y: canvas.height / 2 + (Math.random() - 0.5) * 100,
            size: Math.random() * 3 + 1,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            life: 1
        };
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Artistic rendering based on score
        const r = score > 70 ? 239 : (score > 40 ? 245 : 0);
        const g = score > 70 ? 68 : (score > 40 ? 158 : 240);
        const b = score > 70 ? 68 : (score > 40 ? 11 : 255);
        
        // Core Glow
        const grad = ctx.createRadialGradient(canvas.width/2, canvas.height/2, 0, canvas.width/2, canvas.height/2, 100);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.6)`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(canvas.width/2, canvas.height/2, 120, 0, Math.PI*2);
        ctx.fill();

        // Storm or Sun particles
        if (score > 60) {
            // Storm clouds
            if (particles.length < 50) particles.push(createParticle());
            ctx.fillStyle = "rgba(100, 100, 100, 0.4)";
            ctx.shadowBlur = 15;
            ctx.shadowColor = "rgba(0,0,0,0.5)";
        } else {
            // Sun rays
            if (particles.length < 20) particles.push(createParticle());
            ctx.fillStyle = `rgba(0, 240, 255, 0.4)`;
        }

        particles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.01;
            ctx.globalAlpha = p.life;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
            ctx.fill();
            if (p.life <= 0) particles[i] = createParticle();
        });
        ctx.globalAlpha = 1;

        requestAnimationFrame(animate);
    }
    animate();
}

function generateNexusForecast() {
    const grid = document.getElementById('nexus-forecast-grid');
    const summary = document.getElementById('forecast-summary');
    if (!grid) return;
    
    grid.innerHTML = "";
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const history = getHistory();
    let avgScore = 30;
    if (history.length > 0) {
        const sum = history.reduce((a, b) => a + (Number(b.score) || 0), 0);
        avgScore = sum / history.length;
    }
    if (isNaN(avgScore)) avgScore = 30;

    days.forEach((day, i) => {
        const forecastedRisk = Math.min(100, Math.max(10, Math.round(avgScore + (Math.random() - 0.5) * 20)));
        let color = "var(--success)";
        if (forecastedRisk > 70) color = "var(--danger)";
        else if (forecastedRisk > 40) color = "var(--warning)";
        
        const cell = document.createElement('div');
        cell.style.textAlign = 'center';
        cell.innerHTML = `
            <div style="font-size: 0.7rem; opacity: 0.6;">${day}</div>
            <div style="width: 100%; height: 40px; background: rgba(255,255,255,0.05); border-radius: 4px; margin-top: 5px; position: relative; overflow: hidden;">
                <div style="position: absolute; bottom: 0; width: 100%; height: ${forecastedRisk}%; background: ${color}; opacity: 0.5;"></div>
            </div>
        `;
        grid.appendChild(cell);
    });

    if (summary) {
        summary.innerText = avgScore > 60 ? "⚠️ High burnout trajectory detected for the weekend. Action required." : "✅ Your trajectory looks stable. Keep the balance!";
    }
}

function injectPeerEcho(chart) {
    if (!chart || !chart.data || !chart.data.datasets) return;
    
    // Simulate peer average dataset
    const peerData = chart.data.datasets[0].data.map(val => Math.round(val + (Math.random() - 0.5) * 15));
    
    chart.data.datasets.push({
        label: 'Peer Average (Nexus Echo)',
        data: peerData,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        pointRadius: 0,
        order: 2
    });
    chart.update();
}

// adaptive scoring enhancement for the core logic
function getAdaptiveRisk(metrics) {
    let baseRisk = 0;
    
    // micro-pattern analysis
    const hour = new Date().getHours();
    if (hour < 5 || hour > 23) baseRisk += 15; // Late night/Early morning stressor
    
    // rolling history weight
    const history = getHistory();
    if (history && history.length > 0) {
        const validScores = history.slice(-3).map(h => Number(h.score) || 0);
        if (validScores.length > 0) {
            const trend = validScores.reduce((a, b) => a + b, 0) / validScores.length;
            if (trend > 60) baseRisk += 10;
        }
    }
    
    return isNaN(baseRisk) ? 0 : baseRisk;
}


// Smart Study Planner (Academic Nexus)
function generateStudySchedule() {
    const output = document.getElementById('planner-output');
    if (!output) return;
    
    const history = getHistory();
    const latest = history.length > 0 ? history[history.length - 1] : { score: 30 };
    const subjects = ["Math", "History", "Physics", "Literature"];
    
    let html = '<div style="display:flex; flex-direction:column; gap:8px;">';
    
    subjects.forEach(sub => {
        let focusTime = 25;
        let breakTime = 5;
        if (latest.score > 70) { focusTime = 15; breakTime = 10; }
        else if (latest.score > 40) { focusTime = 20; breakTime = 5; }
        
        html += `
            <div style="display:flex; justify-content:space-between; padding:5px; border-bottom:1px solid rgba(255,255,255,0.05);">
                <span style="color:var(--accent-blue); font-weight:500;">${sub}</span>
                <span style="opacity:0.8;">${focusTime}m Focus / ${breakTime}m Rest</span>
            </div>
        `;
    });
    
    html += '</div>';
    output.innerHTML = html;
    showToast("Smart Schedule Generated!", "success");
}

// Peer Support Circle (Local Simulation)
function addPeerSupportMessage() {
    const input = document.getElementById('support-input');
    const list = document.getElementById('support-list');
    if (!input || !input.value || !list) return;
    
    const msg = input.value;
    const div = document.createElement('div');
    div.className = 'glass-card stagger-item';
    div.style.padding = '1rem';
    div.style.marginBottom = '1rem';
    div.innerHTML = `
        <div style="font-size: 0.7rem; color: var(--accent-blue); margin-bottom: 4px;">Anonymous Student</div>
        <p style="font-size: 0.85rem; margin: 0;">${msg}</p>
    `;
    list.prepend(div);
    input.value = "";
    showToast("Message shared in Circle.", "success");
}

// Positive Reinforcement AI Messaging
function injectPositiveReinforcement() {
    const history = getHistory();
    if (history.length === 0) return;
    
    const latest = history[history.length - 1];
    const header = document.querySelector('.dashboard-header h2') || document.querySelector('.hero-content h1');
    if (!header) return;
    
    let note = "Welcome back, Zen Master.";
    if (latest.score < 30) note = "Your energy is legendary today! Keep the flow.";
    else if (latest.score > 70) note = "Taking a breath is a sign of strength, not weakness. You've got this.";
    
    const noteEl = document.createElement('div');
    noteEl.style.fontSize = '0.9rem';
    noteEl.style.color = 'var(--accent-blue)';
    noteEl.style.marginTop = '8px';
    noteEl.style.fontWeight = '400';
    noteEl.style.fontStyle = 'italic';
    noteEl.innerText = `✨ AI Wisdom: ${note}`;
    header.appendChild(noteEl);
}
// Final initialization calls
document.addEventListener('DOMContentLoaded', () => {
    if (typeof injectPositiveReinforcement === 'function') injectPositiveReinforcement();
});

/* === Phase 16: Nexus AI Brain (Chatbot) === */
function toggleChat() {
    const chatWidget = document.getElementById('nexus-chat-widget');
    const toggleBtn = document.getElementById('chat-toggle-btn');
    if (!chatWidget || !toggleBtn) return;
    
    if (chatWidget.style.display === 'flex') {
        chatWidget.style.display = 'none';
        toggleBtn.style.display = 'flex';
    } else {
        chatWidget.style.display = 'flex';
        toggleBtn.style.display = 'none';
        const input = document.getElementById('chat-input');
        if (input) input.focus();
    }
}

async function sendMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if (!msg) return;

    appendMessage(msg, 'user');
    input.value = '';

    // Show thinking state
    const thinkingId = appendMessage("Dr. Nexus is thinking...", 'bot thinking');

    try {
        const response = await fetch(`${API_BASE}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: window.currentUser,
                message: msg
            })
        });

        const data = await response.json();
        const thinkingEl = document.getElementById(thinkingId);
        if (thinkingEl) thinkingEl.remove();

        if (response.ok) {
            appendMessage(data.response, 'bot');
        } else {
            appendMessage("I'm having trouble connecting to the Nexus server. Is the backend running?", 'bot');
        }
    } catch (err) {
        const thinkingEl = document.getElementById(thinkingId);
        if (thinkingEl) thinkingEl.remove();
        appendMessage("Connection error. Please check your local server status.", 'bot');
    }
}

function sendQuickMsg(msg) {
    const input = document.getElementById('chat-input');
    if (input) {
        input.value = msg;
        sendMessage();
    }
}

function appendMessage(text, type) {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    
    const msgDiv = document.createElement('div');
    const id = 'msg-' + Date.now() + Math.random().toString(36).substr(2, 9);
    msgDiv.id = id;
    msgDiv.className = `message ${type}`;
    
    // Simple Rich Rendering (Phase 18)
    let formattedText = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
        .replace(/\n\* (.*?)/g, '<li>$1</li>') // Sub-points
        .replace(/\n\n/g, '<br><br>') // Paragraphs
        .replace(/\n/g, '<br>'); // Newlines

    if (formattedText.includes('<li>')) {
        formattedText = formattedText.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>');
    }

    msgDiv.innerHTML = formattedText;
    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
    return id;
}
