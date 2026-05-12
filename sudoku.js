const CONFIG = {
    BOARD_SIZE: 9,
    GRID_SIZE: 3,
    MAX_ERRORS: 3,
    HINTS_PER_GAME: 3,
    DIFFICULTIES: {
        easy: { clues: 40 },
        medium: { clues: 30 },
        hard: { clues: 20 }
    }
};

const FALLBACK_BOARDS = {
    easy: {
        board: [
            [7, 8, 0, 4, 0, 0, 1, 2, 0],
            [6, 0, 0, 0, 7, 5, 0, 0, 9],
            [0, 0, 0, 6, 0, 1, 0, 7, 8],
            [0, 0, 7, 0, 4, 0, 2, 8, 0],
            [0, 0, 1, 0, 5, 0, 7, 0, 0],
            [0, 4, 0, 0, 6, 0, 3, 0, 0],
            [8, 5, 0, 2, 1, 0, 0, 0, 0],
            [9, 0, 4, 0, 3, 0, 0, 0, 5],
            [0, 0, 0, 0, 8, 0, 0, 4, 1]
        ],
        solution: [
            [7, 8, 5, 4, 3, 9, 1, 2, 6],
            [6, 1, 9, 8, 7, 2, 5, 3, 4],
            [4, 2, 3, 1, 6, 5, 9, 7, 8],
            [5, 7, 8, 9, 4, 3, 2, 1, 6],
            [2, 6, 4, 7, 1, 8, 3, 5, 9],
            [3, 9, 1, 5, 2, 6, 4, 8, 7],
            [8, 5, 6, 2, 9, 1, 7, 4, 3],
            [1, 3, 7, 6, 5, 4, 8, 9, 2],
            [9, 4, 2, 3, 8, 7, 6, 2, 5]
        ]
    },
    medium: {
        board: [
            [0, 0, 7, 4, 9, 1, 6, 0, 5],
            [2, 0, 0, 0, 6, 0, 3, 0, 9],
            [0, 0, 0, 0, 0, 7, 0, 1, 0],
            [0, 5, 8, 6, 0, 0, 0, 0, 4],
            [0, 0, 3, 0, 0, 0, 0, 9, 0],
            [0, 0, 6, 2, 0, 0, 1, 8, 7],
            [9, 0, 4, 0, 7, 0, 0, 0, 2],
            [6, 7, 0, 8, 3, 0, 0, 0, 0],
            [8, 1, 0, 0, 4, 5, 0, 0, 0]
        ],
        solution: [
            [3, 8, 7, 4, 9, 1, 6, 2, 5],
            [2, 4, 1, 5, 6, 8, 3, 7, 9],
            [5, 6, 9, 3, 2, 7, 8, 1, 4],
            [7, 5, 8, 6, 1, 2, 9, 4, 3],
            [1, 2, 3, 7, 8, 4, 5, 9, 6],
            [4, 9, 6, 2, 5, 3, 1, 8, 7],
            [9, 3, 4, 1, 7, 6, 2, 5, 8],
            [6, 7, 2, 8, 3, 5, 4, 6, 1],
            [8, 1, 5, 9, 4, 2, 7, 3, 6]
        ]
    },
    hard: {
        board: [
            [0, 0, 0, 0, 0, 0, 0, 1, 2],
            [0, 0, 0, 0, 3, 5, 0, 0, 0],
            [0, 0, 0, 6, 0, 0, 0, 7, 0],
            [7, 0, 0, 0, 0, 0, 3, 0, 0],
            [0, 0, 0, 4, 0, 0, 0, 0, 0],
            [1, 0, 0, 0, 0, 7, 0, 0, 0],
            [0, 0, 0, 5, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 4],
            [4, 2, 0, 0, 0, 0, 0, 0, 0]
        ],
        solution: [
            [8, 3, 5, 4, 1, 6, 9, 2, 7],
            [2, 6, 7, 8, 3, 9, 1, 4, 5],
            [1, 9, 4, 2, 5, 7, 6, 3, 8],
            [5, 7, 8, 1, 4, 2, 3, 9, 6],
            [9, 1, 2, 3, 6, 8, 4, 5, 7],
            [3, 4, 6, 7, 9, 5, 2, 8, 1],
            [7, 8, 9, 5, 2, 1, 8, 6, 3],
            [6, 5, 1, 9, 7, 3, 5, 7, 2],
            [4, 2, 3, 6, 8, 4, 7, 1, 9]
        ]
    }
};

let gameState = {
    board: [],
    solution: [],
    original: [],
    history: [],
    numSelected: null,
    errors: 0,
    maxErrors: CONFIG.MAX_ERRORS,
    hintsUsed: 0,
    completed: false,
    startTime: null,
    isPaused: false
};

let gameStats = {
    gamesPlayed: parseInt(localStorage.getItem('gamesPlayed') || '0'),
    gamesWon: parseInt(localStorage.getItem('gamesWon') || '0'),
    bestTime: parseInt(localStorage.getItem('bestTime') || Infinity)
};

let soundEnabled = localStorage.getItem('soundEnabled') !== 'false';
let timerInterval = null;

window.addEventListener('DOMContentLoaded', initGame);
document.addEventListener('keydown', handleKeyPress);

function initGame() {
    setupThemeToggle();
    setupEventListeners();
    setupModalHandlers();
    loadNewGame();
}

function setupEventListeners() {
    document.getElementById('newGameBtn').addEventListener('click', () => {
        if (confirm('Bắt đầu game mới? (Game hiện tại sẽ bị mất)')) loadNewGame();
    });
    document.getElementById('resetBtn').addEventListener('click', resetGame);
    document.getElementById('hintBtn').addEventListener('click', giveHint);
    document.getElementById('undoBtn').addEventListener('click', undoLastMove);
    document.getElementById('difficulty').addEventListener('change', () => {
        if (confirm('Đổi độ khó? (Game hiện tại sẽ bị mất)')) loadNewGame();
    });
}

function setupThemeToggle() {
    const themeBtn = document.getElementById('themeBtn');
    const soundBtn = document.getElementById('soundBtn');
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    
    if (isDarkMode) {
        document.documentElement.classList.add('dark-mode');
        document.body.classList.add('dark-mode');
        themeBtn.textContent = '☀️ Light';
    }
    
    soundBtn.textContent = soundEnabled ? '🔊 On' : '🔇 Off';
    
    themeBtn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark-mode');
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', isDark);
        themeBtn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
    });
    
    soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        localStorage.setItem('soundEnabled', soundEnabled);
        soundBtn.textContent = soundEnabled ? '🔊 On' : '🔇 Off';
    });
}

function setupModalHandlers() {
    const modal = document.getElementById('statsModal');
    const closeBtn = document.getElementById('closeStats');
    const viewStatsBtn = document.getElementById('viewStatsBtn');
    const resetStatsBtn = document.getElementById('resetStatsBtn');
    
    viewStatsBtn.addEventListener('click', showStats);
    closeBtn.addEventListener('click', () => modal.style.display = 'none');
    resetStatsBtn.addEventListener('click', () => {
        if (confirm('Reset tất cả thống kê?')) {
            gameStats = { gamesPlayed: 0, gamesWon: 0, bestTime: Infinity };
            localStorage.clear();
            showStats();
            playSound('reset');
        }
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });
}

function loadNewGame() {
    try {
        showLoading(true);
        clearTimer();
        
        const difficulty = document.getElementById('difficulty').value;
        const boardData = FALLBACK_BOARDS[difficulty];
        
        if (!boardData) throw new Error('Invalid difficulty');
        
        gameStats.gamesPlayed++;
        gameState.original = JSON.parse(JSON.stringify(boardData.board));
        gameState.board = JSON.parse(JSON.stringify(boardData.board));
        gameState.solution = JSON.parse(JSON.stringify(boardData.solution));
        gameState.history = [];
        gameState.errors = 0;
        gameState.hintsUsed = 0;
        gameState.completed = false;
        gameState.startTime = Date.now();
        gameState.numSelected = null;
        
        updateErrorDisplay();
        updateButtonStates();
        renderBoard();
        renderDigits();
        clearMessage();
        startTimer();
        saveGameStats();
        playSound('start');
        showMessage(`✅ Bắt đầu - Độ khó: ${difficulty.toUpperCase()}`);
        
    } catch (error) {
        showMessage('❌ Lỗi tải game!', true);
        console.error('Load game error:', error);
    } finally {
        showLoading(false);
    }
}

function resetGame() {
    clearTimer();
    gameState.board = JSON.parse(JSON.stringify(gameState.original));
    gameState.history = [];
    gameState.errors = 0;
    gameState.hintsUsed = 0;
    gameState.completed = false;
    gameState.startTime = Date.now();
    gameState.numSelected = null;
    updateErrorDisplay();
    updateButtonStates();
    renderBoard();
    renderDigits();
    startTimer();
    clearMessage();
    playSound('reset');
    showMessage('🔄 Game đã được reset!');
}

function renderBoard() {
    const boardDiv = document.getElementById('board');
    boardDiv.innerHTML = '';
    
    for (let r = 0; r < CONFIG.BOARD_SIZE; r++) {
        for (let c = 0; c < CONFIG.BOARD_SIZE; c++) {
            const tile = createTile(r, c);
            boardDiv.appendChild(tile);
        }
    }
}

function createTile(r, c) {
    const tile = document.createElement('div');
    tile.id = `${r}-${c}`;
    tile.classList.add('tile');
    
    const value = gameState.board[r][c];
    const isOriginal = gameState.original[r][c] !== 0;
    
    if (value !== 0) {
        tile.innerText = value;
        if (isOriginal) {
            tile.classList.add('tile-start');
        } else {
            tile.classList.add('tile-filled');
        }
    }
    
    if (!isOriginal) {
        tile.addEventListener('click', () => selectTile(r, c, tile));
    }
    
    return tile;
}

function renderDigits() {
    const digitsDiv = document.getElementById('digits');
    digitsDiv.innerHTML = '';
    
    for (let i = 1; i <= CONFIG.BOARD_SIZE; i++) {
        const number = document.createElement('div');
        number.classList.add('number');
        number.textContent = i;
        number.addEventListener('click', () => selectNumber(i, number));
        digitsDiv.appendChild(number);
    }
}

function selectNumber(num, element) {
    if (gameState.numSelected) {
        gameState.numSelected.classList.remove('number-selected');
    }
    gameState.numSelected = element;
    element.classList.add('number-selected');
}

function selectTile(r, c, tileElement) {
    if (!gameState.numSelected || gameState.completed) return;
    if (gameState.board[r][c] !== 0) return;
    
    const selectedNum = parseInt(gameState.numSelected.textContent);
    const correctNum = gameState.solution[r][c];
    
    // Save to history for undo
    gameState.history.push({ r, c, value: 0 });
    
    if (selectedNum === correctNum) {
        gameState.board[r][c] = selectedNum;
        tileElement.innerText = selectedNum;
        tileElement.classList.add('tile-filled');
        tileElement.style.animation = 'none';
        setTimeout(() => { tileElement.style.animation = 'pulse 0.5s'; }, 10);
        playSound('correct');
        checkGameCompletion();
    } else {
        gameState.errors++;
        if (gameState.errors >= gameState.maxErrors) {
            gameState.completed = true;
            endGame(false);
            return;
        }
        updateErrorDisplay();
        showMessage(`❌ Sai! Lỗi: ${gameState.errors}/${gameState.maxErrors}`);
        tileElement.style.animation = 'shake 0.3s';
        setTimeout(() => { tileElement.style.animation = ''; }, 300);
        playSound('error');
    }
    updateButtonStates();
}

function checkGameCompletion() {
    const isComplete = gameState.board.every(row => row.every(cell => cell !== 0));
    if (isComplete) {
        gameState.completed = true;
        endGame(true);
    }
}

function endGame(won) {
    clearTimer();
    const elapsedSeconds = Math.floor((Date.now() - gameState.startTime) / 1000);
    
    if (won) {
        gameStats.gamesWon++;
        if (elapsedSeconds < gameStats.bestTime) {
            gameStats.bestTime = elapsedSeconds;
        }
        const timeStr = formatTime(elapsedSeconds);
        showMessage(`🎉 Chúc mừng! Thắng với ${gameState.errors} lỗi trong ${timeStr}!`);
        playSound('win');
    } else {
        showMessage('💀 Game Over! Bạn đã vượt quá số lỗi cho phép.', true);
        playSound('lose');
    }
    
    saveGameStats();
    updateButtonStates();
}

function updateErrorDisplay() {
    document.getElementById('errors').textContent = `${gameState.errors}/${gameState.maxErrors}`;
}

function updateButtonStates() {
    const hintBtn = document.getElementById('hintBtn');
    const undoBtn = document.getElementById('undoBtn');
    hintBtn.disabled = gameState.hintsUsed >= CONFIG.HINTS_PER_GAME || gameState.completed;
    undoBtn.disabled = gameState.history.length === 0 || gameState.completed;
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
        document.getElementById('timer').textContent = formatTime(elapsed);
    }, 100);
}

function clearTimer() {
    if (timerInterval) clearInterval(timerInterval);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function giveHint() {
    if (gameState.hintsUsed >= CONFIG.HINTS_PER_GAME || gameState.completed) return;
    
    let found = false;
    for (let r = 0; r < CONFIG.BOARD_SIZE; r++) {
        for (let c = 0; c < CONFIG.BOARD_SIZE; c++) {
            if (gameState.board[r][c] === 0) {
                gameState.board[r][c] = gameState.solution[r][c];
                const tile = document.getElementById(`${r}-${c}`);
                if (tile) {
                    tile.innerText = gameState.solution[r][c];
                    tile.classList.add('tile-filled');
                    tile.style.opacity = '0.7';
                }
                gameState.hintsUsed++;
                showMessage(`💡 Gợi ý được sử dụng (${gameState.hintsUsed}/${CONFIG.HINTS_PER_GAME})`);
                playSound('hint');
                checkGameCompletion();
                updateButtonStates();
                found = true;
                break;
            }
        }
        if (found) break;
    }
}

function undoLastMove() {
    if (gameState.history.length === 0) return;
    const lastMove = gameState.history.pop();
    gameState.board[lastMove.r][lastMove.c] = lastMove.value;
    const tile = document.getElementById(`${lastMove.r}-${lastMove.c}`);
    if (tile) {
        tile.innerText = lastMove.value || '';
        tile.classList.toggle('tile-filled', lastMove.value !== 0);
    }
    playSound('undo');
    updateButtonStates();
}

function saveGameStats() {
    localStorage.setItem('gamesPlayed', gameStats.gamesPlayed);
    localStorage.setItem('gamesWon', gameStats.gamesWon);
    localStorage.setItem('bestTime', gameStats.bestTime);
}

function showStats() {
    document.getElementById('gamesPlayed').textContent = gameStats.gamesPlayed;
    document.getElementById('gamesWon').textContent = gameStats.gamesWon;
    document.getElementById('bestTime').textContent = gameStats.bestTime === Infinity ? '--:--' : formatTime(gameStats.bestTime);
    const winRate = gameStats.gamesPlayed > 0 ? Math.round((gameStats.gamesWon / gameStats.gamesPlayed) * 100) : 0;
    document.getElementById('winRate').textContent = `${winRate}%`;
    document.getElementById('statsModal').style.display = 'flex';
}

function playSound(type) {
    if (!soundEnabled) return;
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    const sounds = {
        correct: { freq: 800, duration: 0.1 },
        error: { freq: 300, duration: 0.2 },
        hint: { freq: 600, duration: 0.15 },
        reset: { freq: 400, duration: 0.1 },
        start: { freq: 500, duration: 0.2 },
        win: { freq: 1200, duration: 0.3 },
        lose: { freq: 200, duration: 0.3 },
        undo: { freq: 550, duration: 0.1 }
    };
    
    const sound = sounds[type];
    oscillator.frequency.value = sound.freq;
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.duration);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration);
}

function handleKeyPress(e) {
    if (gameState.completed) return;
    
    // Number keys 1-9
    if (e.key >= '1' && e.key <= '9') {
        const num = parseInt(e.key);
        const btn = document.querySelector(`.number:nth-child(${num})`);
        if (btn) selectNumber(num, btn);
        return;
    }
    
    // Ctrl+Z for undo
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        undoLastMove();
        return;
    }
    
    // G for hint
    if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        giveHint();
        return;
    }
}

function showMessage(msg, isError = false) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = msg;
    if (isError) {
        messageDiv.classList.add('message-error');
    } else {
        messageDiv.classList.remove('message-error');
    }
}

function clearMessage() {
    document.getElementById('message').textContent = '';
    document.getElementById('message').classList.remove('message-error');
}

function showLoading(isLoading) {
    document.getElementById('loading').style.display = isLoading ? 'block' : 'none';
}

// Inject animations
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
    }
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
`;
document.head.appendChild(style);

