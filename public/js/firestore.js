import { db } from './firebase-config.js';
import { ref, push, set, get } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// --- Metadata Helpers ---
export async function getMetadata(type) {
    try {
        const snapshot = await get(ref(db, `metadata/${type}`));
        if (snapshot.exists()) {
            return snapshot.val() || [];
        }
        return getDefaults(type);
    } catch (e) {
        console.error(`Error fetching ${type}:`, e);
        return getDefaults(type);
    }
}

function getDefaults(type) {
    if (type === 'tags') return [
        { TagID: 'T001', TagName: 'FOMO' },
        { TagID: 'T002', TagName: 'โลภ' },
        { TagID: 'T003', TagName: 'ไม่มีวินัย' },
        { TagID: 'T004', TagName: 'Breakout' },
        { TagID: 'T005', TagName: 'Pullback' }
    ];
    if (type === 'tradingSystems') return [
        { ID: 'S001', SystemName: 'เทรดวันเดียว' },
        { ID: 'S003', SystemName: 'Breakout' },
        { ID: 'S004', SystemName: 'Pullback' }
    ];
    if (type === 'emotions') return [
        { ID: 'E001', EmotionName: 'FOMO', Theme: 'ก่อนเทรด', Color: '#FECACA' },
        { ID: 'E002', EmotionName: 'กลัว', Theme: 'ขณะเทรด', Color: '#A7D8F0' },
        { ID: 'E003', EmotionName: 'โลภ', Theme: 'ขณะเทรด', Color: '#FDE68A' },
        { ID: 'E005', EmotionName: 'สงบ', Theme: 'หลังเทรด', Color: '#A7E8BD' }
    ];
    if (type === 'filterOptions') return [
        { OptionName: 'ก่อนเทรด' },
        { OptionName: 'ขณะเทรด' },
        { OptionName: 'หลังเทรด' }
    ];
    return [];
}

// --- Entries ---
export async function addEntry(entry, userId) {
    try {
        const entriesRef = ref(db, 'entries');
        const newEntryRef = push(entriesRef);

        await set(newEntryRef, {
            ...entry,
            userId: userId,
            createdAt: Date.now(),
            dateTime: entry.DateTime || new Date().toISOString()
        });

        return { success: true, id: newEntryRef.key };
    } catch (e) {
        console.error("Error adding entry: ", e);
        throw e;
    }
}

export async function getEntries(filters, userId) {
    try {
        const entriesRef = ref(db, 'entries');
        // Simple get without ordering to avoid index requirement
        const snapshot = await get(entriesRef);

        if (!snapshot.exists()) {
            return [];
        }

        let entries = [];
        snapshot.forEach((childSnapshot) => {
            const data = childSnapshot.val();
            if (data.userId === userId) {
                entries.push({ id: childSnapshot.key, ...data });
            }
        });

        // Sort by createdAt desc in memory
        entries.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        // Client-side filtering
        if (filters) {
            if (filters.emotionTheme) {
                entries = entries.filter(r => r.EmotionTheme === filters.emotionTheme);
            }
            if (filters.tradingSystem) {
                entries = entries.filter(r => r.TradingSystem === filters.tradingSystem);
            }
            if (filters.searchText) {
                const searchQ = filters.searchText.toLowerCase();
                entries = entries.filter(r =>
                    (r.Situation && r.Situation.toLowerCase().includes(searchQ)) ||
                    (r.Reflection && r.Reflection.toLowerCase().includes(searchQ)) ||
                    (r.Tag && r.Tag.toLowerCase().includes(searchQ))
                );
            }
            if (filters.tag) {
                const tagQ = filters.tag.toLowerCase();
                entries = entries.filter(r => (r.Tag || '').toLowerCase().includes(tagQ));
            }
        }

        return entries;
    } catch (e) {
        console.error("Error getting entries: ", e);
        throw e;
    }
}
