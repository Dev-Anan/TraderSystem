import { db } from './firebase-config.js';
import { ref, push, set, get, update } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// --- Trade Management ---
export async function createTrade(tradeData, userId) {
    try {
        const tradesRef = ref(db, 'trades');
        const newTradeRef = push(tradesRef);

        await set(newTradeRef, {
            ...tradeData,
            userId: userId,
            status: 'planning',
            createdAt: Date.now(),
            updatedAt: Date.now()
        });

        return { success: true, id: newTradeRef.key };
    } catch (e) {
        console.error("Error creating trade: ", e);
        throw e;
    }
}

export async function updateTrade(tradeId, updates) {
    try {
        const tradeRef = ref(db, `trades/${tradeId}`);
        await update(tradeRef, {
            ...updates,
            updatedAt: Date.now()
        });
        return { success: true };
    } catch (e) {
        console.error("Error updating trade: ", e);
        throw e;
    }
}

export async function getTrades(userId, filters = {}) {
    try {
        const tradesRef = ref(db, 'trades');
        const snapshot = await get(tradesRef);

        if (!snapshot.exists()) {
            return [];
        }

        let trades = [];
        snapshot.forEach((childSnapshot) => {
            const data = childSnapshot.val();
            if (data.userId === userId) {
                trades.push({ id: childSnapshot.key, ...data });
            }
        });

        // Sort by createdAt desc
        trades.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        // Apply filters
        if (filters.status) {
            trades = trades.filter(t => t.status === filters.status);
        }
        if (filters.setupType) {
            trades = trades.filter(t => t.setupType === filters.setupType);
        }
        if (filters.symbol) {
            const searchQ = filters.symbol.toLowerCase();
            trades = trades.filter(t => (t.symbol || '').toLowerCase().includes(searchQ));
        }

        return trades;
    } catch (e) {
        console.error("Error getting trades: ", e);
        throw e;
    }
}

export async function getTrade(tradeId) {
    try {
        const tradeRef = ref(db, `trades/${tradeId}`);
        const snapshot = await get(tradeRef);

        if (snapshot.exists()) {
            return { id: tradeId, ...snapshot.val() };
        }
        return null;
    } catch (e) {
        console.error("Error getting trade: ", e);
        throw e;
    }
}

// --- Analytics ---
export async function getTradeStats(userId) {
    try {
        const trades = await getTrades(userId);
        const closedTrades = trades.filter(t => t.status === 'closed');

        if (closedTrades.length === 0) {
            return {
                totalTrades: 0,
                winRate: 0,
                totalPnL: 0,
                avgWin: 0,
                avgLoss: 0,
                profitFactor: 0
            };
        }

        const wins = closedTrades.filter(t => (t.pnlAmount || 0) > 0);
        const losses = closedTrades.filter(t => (t.pnlAmount || 0) < 0);

        const totalPnL = closedTrades.reduce((sum, t) => sum + (t.pnlAmount || 0), 0);
        const totalWinAmount = wins.reduce((sum, t) => sum + (t.pnlAmount || 0), 0);
        const totalLossAmount = Math.abs(losses.reduce((sum, t) => sum + (t.pnlAmount || 0), 0));

        return {
            totalTrades: closedTrades.length,
            winRate: closedTrades.length > 0 ? (wins.length / closedTrades.length * 100).toFixed(1) : 0,
            totalPnL: totalPnL.toFixed(2),
            avgWin: wins.length > 0 ? (totalWinAmount / wins.length).toFixed(2) : 0,
            avgLoss: losses.length > 0 ? (totalLossAmount / losses.length).toFixed(2) : 0,
            profitFactor: totalLossAmount > 0 ? (totalWinAmount / totalLossAmount).toFixed(2) : 0,
            activeTrades: trades.filter(t => t.status === 'active').length
        };
    } catch (e) {
        console.error("Error getting stats: ", e);
        throw e;
    }
}

// --- Setup Types & Metadata ---
export const SETUP_TYPES = [
    'Breakout',
    'Pullback',
    'Reversal',
    'Trend Following',
    'Range Trading',
    'News Trading'
];

export const TIMEFRAMES = [
    '1m', '5m', '15m', '30m',
    '1H', '4H', '1D', '1W'
];

export const EXIT_REASONS = [
    'Hit TP1',
    'Hit TP2',
    'Hit TP3',
    'Hit Stop Loss',
    'Manual Exit - Profit',
    'Manual Exit - Loss',
    'Time-based Exit',
    'News/Event',
    'Changed Mind'
];

export const EMOTIONS = [
    'Calm',
    'Confident',
    'Anxious',
    'Fearful',
    'Excited',
    'FOMO',
    'Greedy',
    'Frustrated',
    'Revenge'
];

export const TRADE_DIRECTIONS = [
    'Buy (Long)',
    'Sell (Short)'
];
