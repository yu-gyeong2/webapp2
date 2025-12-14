import './style.css'
import { TechnologyGame } from './game.js'

// 게임 인스턴스 생성
const game = new TechnologyGame();

// UI 업데이트 함수
function updateUI() {
  const state = game.getGameState();
  const app = document.querySelector('#app');
  
  app.innerHTML = `
    <div class="game-container">
      <h1>🚀 우주여행 기술 발달 게임</h1>
      
      <div class="game-info">
        <div class="info-panel">
          <h2>게임 정보</h2>
          <div class="moves">남은 이동 횟수: <span class="highlight">${state.movesRemaining}</span></div>
          <div class="tech-cards">기술 카드: <span class="highlight">${state.technologyCards}개</span></div>
        </div>
        
        <div class="resources-panel">
          <h2>자원</h2>
          <div class="resource-item">
            <span class="resource-icon">🔬</span>
            <span>과학: ${state.resources.과학}</span>
          </div>
          <div class="resource-item">
            <span class="resource-icon">⚙️</span>
            <span>금속: ${state.resources.금속}</span>
          </div>
          <div class="resource-item">
            <span class="resource-icon">⚡</span>
            <span>에너지: ${state.resources.에너지}</span>
          </div>
        </div>
      </div>

      <div class="game-board-container">
        <div class="game-board" id="gameBoard">
          ${renderBoard(state)}
        </div>
      </div>

      <div class="controls">
        <div class="movement-controls">
          <h3>이동</h3>
          <div class="movement-buttons">
            <button id="moveUp" class="move-btn">↑</button>
            <div class="horizontal-buttons">
              <button id="moveLeft" class="move-btn">←</button>
              <button id="moveRight" class="move-btn">→</button>
            </div>
            <button id="moveDown" class="move-btn">↓</button>
          </div>
        </div>
      </div>

      <div class="technologies-panel">
        <h2>필수 기술</h2>
        <div class="technologies-list">
          ${state.requiredTechnologies.map(tech => `
            <div class="tech-item ${tech.developed ? 'developed' : ''}">
              <div class="tech-header">
                <span class="tech-name">${tech.name}</span>
                ${tech.developed ? '<span class="tech-status">✓ 완료</span>' : ''}
              </div>
              <div class="tech-cost">
                ${Object.entries(tech.cost).map(([res, cost]) => 
                  `<span class="cost-item ${state.resources[res] >= cost ? 'affordable' : ''}">
                    ${getResourceIcon(res)} ${res}: ${cost}
                  </span>`
                ).join('')}
                <span class="cost-item ${state.technologyCards >= 1 ? 'affordable' : ''}">
                  🎴 기술카드: 1
                </span>
              </div>
              ${!tech.developed ? `<button class="develop-btn" data-tech="${tech.name}">개발하기</button>` : ''}
            </div>
          `).join('')}
        </div>
      </div>

      ${state.gameWon ? `
        <div class="victory-modal">
          <div class="victory-content">
            <h2>🎉 우주여행 성공! 🎉</h2>
            <p>모든 기술을 개발하고 우주여행에 성공했습니다!</p>
            <button id="restartBtn" class="restart-btn">다시 시작</button>
          </div>
        </div>
      ` : ''}

      ${state.movesRemaining === 0 && !state.gameWon ? `
        <div class="game-over-modal">
          <div class="game-over-content">
            <h2>게임 오버</h2>
            <p>이동 횟수를 모두 사용했습니다.</p>
            <button id="restartBtn" class="restart-btn">다시 시작</button>
          </div>
        </div>
      ` : ''}
    </div>
  `;

  // 이벤트 리스너 등록
  setupEventListeners();
}

// 보드 렌더링
function renderBoard(state) {
  let html = '';
  for (let y = 0; y < game.boardSize; y++) {
    for (let x = 0; x < game.boardSize; x++) {
      const tile = state.board[y][x];
      const isPlayer = state.playerPosition.x === x && state.playerPosition.y === y;
      
      let tileClass = 'tile';
      let tileContent = '';
      
      if (isPlayer) {
        tileClass += ' player';
        tileContent = '👤';
      } else if (tile.type === 'goal') {
        tileClass += ' goal';
        tileContent = '🚀';
      } else if (tile.type === 'resource') {
        tileClass += ' resource';
        tileContent = getResourceIcon(tile.resourceType) + tile.value;
      } else if (tile.type === 'techCard') {
        tileClass += ' tech-card';
        tileContent = '🎴';
      } else {
        tileClass += ' empty';
      }
      
      html += `<div class="${tileClass}" data-x="${x}" data-y="${y}">${tileContent}</div>`;
    }
  }
  return html;
}

// 자원 아이콘 가져오기
function getResourceIcon(resourceType) {
  const icons = {
    '과학': '🔬',
    '금속': '⚙️',
    '에너지': '⚡'
  };
  return icons[resourceType] || '📦';
}

// 이벤트 리스너 설정
function setupEventListeners() {
  // 이동 버튼
  document.getElementById('moveUp')?.addEventListener('click', () => handleMove('up'));
  document.getElementById('moveDown')?.addEventListener('click', () => handleMove('down'));
  document.getElementById('moveLeft')?.addEventListener('click', () => handleMove('left'));
  document.getElementById('moveRight')?.addEventListener('click', () => handleMove('right'));

  // 기술 개발 버튼
  document.querySelectorAll('.develop-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const techName = e.target.dataset.tech;
      const result = game.developTechnology(techName);
      showMessage(result.message, result.success ? 'success' : 'error');
      updateUI();
    });
  });

  // 재시작 버튼
  document.getElementById('restartBtn')?.addEventListener('click', () => {
    restartGame();
  });

  // 키보드 이벤트
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') handleMove('up');
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') handleMove('down');
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') handleMove('left');
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') handleMove('right');
  });
}

// 이동 처리
function handleMove(direction) {
  const result = game.move(direction);
  showMessage(result.message, result.success ? 'info' : 'error');
  updateUI();
}

// 메시지 표시
function showMessage(message, type = 'info') {
  // 기존 메시지 제거
  const existing = document.querySelector('.game-message');
  if (existing) existing.remove();

  const messageEl = document.createElement('div');
  messageEl.className = `game-message ${type}`;
  messageEl.textContent = message;
  document.querySelector('#app').prepend(messageEl);

  setTimeout(() => {
    messageEl.remove();
  }, 3000);
}

// 게임 재시작
function restartGame() {
  // 새로운 게임 인스턴스 생성
  Object.assign(game, new TechnologyGame());
  updateUI();
}

// 초기 UI 렌더링
updateUI();
