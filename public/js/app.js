import { auth, db } from './firebase-config.js';

import { initAuth, login, logout, getCurrentUser } from './auth.js';
import { getMetadata, addEntry, getEntries } from './firestore.js';

// --- UI Helpers ---
function $(id) { return document.getElementById(id); }

function showToast(msg, timeout = 4000) {
    const el = $('toast');
    el.textContent = msg;
    el.style.opacity = '1';
    setTimeout(() => el.style.opacity = '0', timeout);
}

function toggleLoginScreen(show) {
    $('login-screen').style.display = show ? 'flex' : 'none';
    $('app-content').style.display = show ? 'none' : 'block';
}

function populateSelect(id, arr, labelKey = 'name') {
    const sel = $(id);
    if (!sel) return;
    // Keep first option (-- select --)
    while (sel.children.length > 1) sel.removeChild(sel.lastChild);

    if (Array.isArray(arr)) {
        arr.forEach(item => {
            const val = item.name || item.OptionName || item.SystemName || item.EmotionName || item;
            const opt = document.createElement('option');
            opt.value = val;
            opt.text = val;
            sel.appendChild(opt);
        });
    }
}

function renderCards(items) {
    const container = $('cards');
    container.innerHTML = '';

    if (!items || items.length === 0) {
        container.innerHTML = '<div style="grid-column:1/-1; color:#6b7280; text-align:center; padding:20px;">ไม่พบรายการ</div>';
        return;
    }

    const frag = document.createDocumentFragment();
    items.forEach(it => {
        const card = document.createElement('div');
        card.className = 'card';

        // Color strip
        // Note: In real app, we might want to fetch color from Emotion metadata if not stored in entry
        if (it.ColorCode) {
            card.style.borderLeft = `6px solid ${it.ColorCode}`;
        }

        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.style.marginBottom = '8px';

        const emotion = document.createElement('strong');
        emotion.textContent = it.Emotion || '-';
        emotion.style.color = '#111827';

        const dt = document.createElement('small');
        dt.style.color = '#6b7280';
        // Format date nicely
        try {
            const dateObj = it.createdAt ? it.createdAt.toDate() : new Date(it.dateTime);
            dt.textContent = dateObj.toLocaleDateString('th-TH', {
                year: '2-digit', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });
        } catch (e) {
            dt.textContent = it.DateTime || '';
        }

        header.appendChild(emotion);
        header.appendChild(dt);
        card.appendChild(header);

        const sit = document.createElement('div');
        sit.style.color = '#374151';
        sit.style.fontSize = '14px';
        sit.style.marginBottom = '8px';
        sit.style.display = '-webkit-box';
        sit.style.webkitLineClamp = '3';
        sit.style.webkitBoxOrient = 'vertical';
        sit.style.overflow = 'hidden';
        sit.textContent = it.Situation || '';
        card.appendChild(sit);

        const tagRow = document.createElement('div');
        const tags = (it.Tag || '').toString().split(',').map(t => t.trim()).filter(Boolean);
        tags.forEach(t => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = t;
            tagRow.appendChild(span);
        });
        card.appendChild(tagRow);

        const sys = document.createElement('div');
        sys.style.marginTop = 'auto';
        sys.style.paddingTop = '8px';
        sys.style.color = '#9ca3af';
        sys.style.fontSize = '12px';
        sys.textContent = 'System: ' + (it.TradingSystem || '-');
        card.appendChild(sys);

        frag.appendChild(card);
    });
    container.appendChild(frag);
}

// --- App Logic ---

let appData = {
    tags: [],
    systems: [],
    emotions: [],
    filters: []
};

async function loadMetadata() {
    // Parallel fetch
    const [tags, systems, emotions, filters] = await Promise.all([
        getMetadata('tags'),
        getMetadata('tradingSystems'),
        getMetadata('emotions'),
        getMetadata('filterOptions')
    ]);

    appData = { tags, systems, emotions, filters };

    // Populate dropdowns
    populateSelect('filterEmotionTheme', filters, 'OptionName');
    populateSelect('inputEmotionTheme', filters, 'OptionName');
    populateSelect('filterTradingSystem', systems, 'SystemName');
    populateSelect('inputTradingSystem', systems, 'SystemName');
    populateSelect('inputEmotion', emotions, 'EmotionName');
}

async function loadEntries() {
    const user = getCurrentUser();
    if (!user) return;

    const loading = $('loadingIndicator');
    loading.style.display = 'inline-flex';

    try {
        const params = {
            searchText: $('searchInput').value.trim(),
            tag: '', // simplified for now
            emotionTheme: $('filterEmotionTheme').value,
            tradingSystem: $('filterTradingSystem').value
        };

        const entries = await getEntries(params, user.uid);
        renderCards(entries);
    } catch (e) {
        showToast('Error loading entries: ' + e.message);
    } finally {
        loading.style.display = 'none';
    }
}

async function handleAddEntry() {
    const user = getCurrentUser();
    if (!user) return;

    const btn = $('btnAdd');
    const situation = $('inputSituation').value.trim();
    const emotion = $('inputEmotion').value.trim();

    if (!situation) { showToast('กรุณากรอก Situation'); return; }
    if (!emotion) { showToast('กรุณาเลือก Emotion'); return; }

    const entry = {
        EmotionTheme: $('inputEmotionTheme').value,
        Emotion: emotion,
        Tag: $('inputTag').value.trim(),
        TradingSystem: $('inputTradingSystem').value,
        Situation: situation,
        Reflection: $('inputReflection').value.trim(),
        DateTime: new Date().toISOString(),
        // Find color from metadata if possible
        ColorCode: (appData.emotions.find(e => e.EmotionName === emotion) || {}).Color || '#ddd'
    };

    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
        const res = await addEntry(entry, user.uid);
        if (res.success) {
            $('addResult').textContent = 'Saved! ID: ' + res.id;
            setTimeout(() => $('addResult').textContent = '', 3000);

            // Clear form
            $('inputSituation').value = '';
            $('inputReflection').value = '';
            $('inputTag').value = '';

            // Refresh list
            loadEntries();
        }
    } catch (e) {
        showToast('Error saving: ' + e.message);
    } finally {
        btn.disabled = false;
        btn.textContent = 'บันทึก';
    }
}

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    // Event Listeners
    $('btnLogin').addEventListener('click', async () => {
        try {
            await login();
        } catch (e) {
            showToast('Login failed');
        }
    });

    $('btnLogout').addEventListener('click', async () => {
        await logout();
        toggleLoginScreen(true);
    });

    $('btnSearch').addEventListener('click', loadEntries);
    $('btnAdd').addEventListener('click', handleAddEntry);

    $('searchInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') loadEntries();
    });

    // Auth State Listener
    initAuth(async (user) => {
        if (user) {
            // Logged in
            $('userAvatar').src = user.photoURL || '';
            toggleLoginScreen(false);

            // Load initial data
            await loadMetadata();
            await loadEntries();
        } else {
            // Logged out
            toggleLoginScreen(true);
        }
    });
});
