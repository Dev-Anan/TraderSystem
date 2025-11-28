import { initAuth, login, logout, getCurrentUser } from './auth.js';
import {
    createTrade,
    updateTrade,
    getTrades,
    getTrade,
    getTradeStats,
    SETUP_TYPES,
    TIMEFRAMES,
    EXIT_REASONS,
    EMOTIONS,
    TRADE_DIRECTIONS
} from './trades.js';

// State
let currentUser = null;
let currentStep = 1;
let currentTradeId = null;
let editMode = false;

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const appScreen = document.getElementById('appScreen');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userEmail = document.getElementById('userEmail');

const newTradeBtn = document.getElementById('newTradeBtn');
const tradeModal = document.getElementById('tradeModal');
const closeModal = document.getElementById('closeModal');
const prevStepBtn = document.getElementById('prevStepBtn');
const nextStepBtn = document.getElementById('nextStepBtn');
const saveTradeBtn = document.getElementById('saveTradeBtn');

const tradeList = document.getElementById('tradeList');
const statusFilter = document.getElementById('statusFilter');
const setupFilter = document.getElementById('setupFilter');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initAuth(handleUserStateChange);
    setupEventListeners();
    populateDropdowns();
    setupCalculators();
});

function handleUserStateChange(user) {
    currentUser = user;
    if (user) {
        loginScreen.style.display = 'none';
        appScreen.style.display = 'block';
        userEmail.textContent = user.email;
        loadDashboard();
        loadTrades();
    } else {
        loginScreen.style.display = 'flex';
        appScreen.style.display = 'none';
    }
}

function setupEventListeners() {
    loginBtn.addEventListener('click', async () => {
        try {
            await login();
        } catch (error) {
            alert('Login failed: ' + error.message);
        }
    });

    logoutBtn.addEventListener('click', async () => {
        await logout();
    });

    newTradeBtn.addEventListener('click', () => {
        openTradeModal();
    });

    closeModal.addEventListener('click', () => {
        closeTradeModal();
    });

    prevStepBtn.addEventListener('click', () => {
        goToStep(currentStep - 1);
    });

    nextStepBtn.addEventListener('click', () => {
        if (validateStep(currentStep)) {
            if (currentStep < 3) {
                goToStep(currentStep + 1);
            }
        }
    });

    saveTradeBtn.addEventListener('click', async () => {
        if (validateStep(3)) {
            await saveTrade();
        }
    });

    statusFilter.addEventListener('change', () => loadTrades());
    setupFilter.addEventListener('change', () => loadTrades());

    // Close modal on outside click
    tradeModal.addEventListener('click', (e) => {
        if (e.target === tradeModal) {
            closeTradeModal();
        }
    });
}

function populateDropdowns() {
    // Trade Directions
    const directionSelect = document.getElementById('direction');
    TRADE_DIRECTIONS.forEach(dir => {
        const option = document.createElement('option');
        option.value = dir;
        option.textContent = dir;
        directionSelect.appendChild(option);
    });

    // Setup Types
    const setupTypeSelect = document.getElementById('setupType');
    SETUP_TYPES.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        setupTypeSelect.appendChild(option);

        // Also add to filter
        const filterOption = document.createElement('option');
        filterOption.value = type;
        filterOption.textContent = type;
        setupFilter.appendChild(filterOption);
    });

    // Timeframes
    const timeframeSelect = document.getElementById('timeframe');
    TIMEFRAMES.forEach(tf => {
        const option = document.createElement('option');
        option.value = tf;
        option.textContent = tf;
        timeframeSelect.appendChild(option);
    });

    // Exit Reasons
    const exitReasonSelect = document.getElementById('exitReason');
    EXIT_REASONS.forEach(reason => {
        const option = document.createElement('option');
        option.value = reason;
        option.textContent = reason;
        exitReasonSelect.appendChild(option);
    });

    // Emotions
    const emotionSelect = document.getElementById('emotionDuring');
    EMOTIONS.forEach(emotion => {
        const option = document.createElement('option');
        option.value = emotion;
        option.textContent = emotion;
        emotionSelect.appendChild(option);
    });
}

function setupCalculators() {
    // R/R Ratio Calculator
    const entryInput = document.getElementById('entryPlan');
    const slInput = document.getElementById('stopLoss');
    const tp1Input = document.getElementById('takeProfit1');
    const rrDisplay = document.getElementById('rrRatio');

    const calculateRR = () => {
        const entry = parseFloat(entryInput.value) || 0;
        const sl = parseFloat(slInput.value) || 0;
        const tp1 = parseFloat(tp1Input.value) || 0;

        if (entry && sl && tp1) {
            const risk = Math.abs(entry - sl);
            const reward = Math.abs(tp1 - entry);
            const rr = risk > 0 ? (reward / risk).toFixed(2) : 0;
            rrDisplay.textContent = `${rr}: 1`;
        } else {
            rrDisplay.textContent = '-';
        }
    };

    entryInput.addEventListener('input', calculateRR);
    slInput.addEventListener('input', calculateRR);
    tp1Input.addEventListener('input', calculateRR);

    // P&L Calculator
    const actualEntryInput = document.getElementById('actualEntry');
    const exitPriceInput = document.getElementById('exitPrice');
    const positionSizeInput = document.getElementById('positionSize');
    const pnlAmountInput = document.getElementById('pnlAmount');
    const pnlPercentInput = document.getElementById('pnlPercent');

    const calculatePnL = () => {
        const entry = parseFloat(actualEntryInput.value) || parseFloat(entryInput.value) || 0;
        const exit = parseFloat(exitPriceInput.value) || 0;
        const size = parseFloat(positionSizeInput.value) || 0;

        if (entry && exit && size) {
            const pnl = (exit - entry) * size;
            const pnlPct = ((exit - entry) / entry * 100);
            pnlAmountInput.value = pnl.toFixed(2);
            pnlPercentInput.value = pnlPct.toFixed(2);
        }
    };

    exitPriceInput.addEventListener('input', calculatePnL);
}

async function loadDashboard() {
    try {
        const stats = await getTradeStats(currentUser.uid);
        document.getElementById('totalPnL').textContent = stats.totalPnL > 0 ? `+ ${stats.totalPnL} ` : stats.totalPnL;
        document.getElementById('totalPnL').className = 'stat-value ' + (stats.totalPnL >= 0 ? 'pnl-positive' : 'pnl-negative');
        document.getElementById('winRate').textContent = `${stats.winRate}% `;
        document.getElementById('totalTrades').textContent = stats.totalTrades;
        document.getElementById('activeTrades').textContent = stats.activeTrades;
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

async function loadTrades() {
    try {
        const filters = {
            status: statusFilter.value,
            setupType: setupFilter.value
        };

        const trades = await getTrades(currentUser.uid, filters);
        displayTrades(trades);
    } catch (error) {
        console.error('Error loading trades:', error);
        tradeList.innerHTML = '<p>Error loading trades</p>';
    }
}

function displayTrades(trades) {
    if (trades.length === 0) {
        tradeList.innerHTML = '<p style="text-align: center; color: var(--gray-600); padding: 2rem;">No trades yet. Click "New Trade" to get started!</p>';
        return;
    }

    tradeList.innerHTML = trades.map(trade => `
        <div class="trade-card" onclick="openTradeModal('${trade.id}')">
            <div class="trade-header">
                <div>
                    <div class="trade-symbol">${trade.symbol || 'N/A'}</div>
                    <span class="direction-badge ${trade.direction === 'Buy (Long)' ? 'buy' : 'sell'}">
                        ${trade.direction === 'Buy (Long)' ? '📈 BUY' : '📉 SELL'}
                    </span>
                </div>
                <div class="trade-status status-${trade.status}">${trade.status}</div>
            </div>
            <div class="trade-info">
                <div class="info-item">
                    <div class="info-label">Setup</div>
                    <div class="info-value">${trade.setupType || '-'}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Entry</div>
                    <div class="info-value">${trade.actualEntry || trade.entryPlan || '-'}</div>
                </div>
                ${trade.status === 'closed' ? `
                <div class="info-item">
                    <div class="info-label">P&L</div>
                    <div class="info-value ${trade.pnlAmount >= 0 ? 'pnl-positive' : 'pnl-negative'}">
                        ${trade.pnlAmount > 0 ? '+' : ''}${trade.pnlAmount || 0}
                    </div>
                </div>
                <div class="info-item">
                    <div class="info-label">P&L %</div>
                    <div class="info-value ${trade.pnlPercent >= 0 ? 'pnl-positive' : 'pnl-negative'}">
                        ${trade.pnlPercent > 0 ? '+' : ''}${trade.pnlPercent || 0}%
                    </div>
                </div>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function openTradeModal(tradeId = null) {
    currentTradeId = tradeId;
    editMode = !!tradeId;

    if (tradeId) {
        loadTradeData(tradeId);
    } else {
        resetForm();
        goToStep(1);
    }

    tradeModal.classList.add('active');
}

async function loadTradeData(tradeId) {
    try {
        const trade = await getTrade(tradeId);
        if (!trade) return;

        // Fill form with trade data
        Object.keys(trade).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.value = trade[key] || '';
            }
        });

        // Determine which step to show based on status
        if (trade.status === 'planning') {
            goToStep(1);
        } else if (trade.status === 'active') {
            goToStep(2);
        } else if (trade.status === 'closed') {
            goToStep(3);
        }
    } catch (error) {
        console.error('Error loading trade:', error);
    }
}

function closeTradeModal() {
    tradeModal.classList.remove('active');
    resetForm();
}

function resetForm() {
    document.querySelectorAll('.step-content input, .step-content select, .step-content textarea').forEach(el => {
        el.value = '';
    });
    currentTradeId = null;
    editMode = false;
}

function goToStep(step) {
    currentStep = step;

    // Update step indicators
    document.querySelectorAll('.step').forEach((el, index) => {
        el.classList.remove('active', 'completed');
        if (index + 1 < step) {
            el.classList.add('completed');
        } else if (index + 1 === step) {
            el.classList.add('active');
        }
    });

    // Update step content
    document.querySelectorAll('.step-content').forEach((el, index) => {
        el.classList.remove('active');
        if (index + 1 === step) {
            el.classList.add('active');
        }
    });

    // Update buttons
    prevStepBtn.style.display = step > 1 ? 'inline-flex' : 'none';
    nextStepBtn.style.display = step < 3 ? 'inline-flex' : 'none';
    saveTradeBtn.style.display = step === 3 ? 'inline-flex' : 'none';
}

function validateStep(step) {
    const requiredFields = {
        1: ['symbol', 'direction', 'setupType', 'timeframe', 'entryPlan', 'stopLoss', 'takeProfit1'],
        2: ['actualEntry'],
        3: ['exitPrice', 'exitReason']
    };

    const fields = requiredFields[step] || [];
    for (const fieldId of fields) {
        const element = document.getElementById(fieldId);
        if (element && !element.value) {
            alert(`Please fill in: ${element.previousElementSibling.textContent} `);
            element.focus();
            return false;
        }
    }
    return true;
}

async function saveTrade() {
    try {
        const tradeData = {
            // Step 1
            symbol: document.getElementById('symbol').value,
            direction: document.getElementById('direction').value,
            setupType: document.getElementById('setupType').value,
            timeframe: document.getElementById('timeframe').value,
            entryPlan: parseFloat(document.getElementById('entryPlan').value),
            stopLoss: parseFloat(document.getElementById('stopLoss').value),
            takeProfit1: parseFloat(document.getElementById('takeProfit1').value),
            takeProfit2: parseFloat(document.getElementById('takeProfit2').value) || null,
            positionSize: parseFloat(document.getElementById('positionSize').value) || null,
            riskAmount: parseFloat(document.getElementById('riskAmount').value) || null,
            marketAnalysis: document.getElementById('marketAnalysis').value,
            tradeRationale: document.getElementById('tradeRationale').value,

            // Step 2
            actualEntry: parseFloat(document.getElementById('actualEntry').value),
            entryTime: document.getElementById('entryTime').value,
            emotionDuring: document.getElementById('emotionDuring').value,
            tradeNotes: document.getElementById('tradeNotes').value,

            // Step 3
            exitPrice: parseFloat(document.getElementById('exitPrice').value),
            exitTime: document.getElementById('exitTime').value,
            exitReason: document.getElementById('exitReason').value,
            pnlAmount: parseFloat(document.getElementById('pnlAmount').value) || 0,
            pnlPercent: parseFloat(document.getElementById('pnlPercent').value) || 0,
            whatWentWell: document.getElementById('whatWentWell').value,
            whatToImprove: document.getElementById('whatToImprove').value,
            lessonsLearned: document.getElementById('lessonsLearned').value,

            status: 'closed'
        };

        if (currentTradeId) {
            await updateTrade(currentTradeId, tradeData);
        } else {
            await createTrade(tradeData, currentUser.uid);
        }

        closeTradeModal();
        loadDashboard();
        loadTrades();
        alert('Trade saved successfully!');
    } catch (error) {
        console.error('Error saving trade:', error);
        alert('Error saving trade: ' + error.message);
    }
}

// Make openTradeModal globally accessible
window.openTradeModal = openTradeModal;
