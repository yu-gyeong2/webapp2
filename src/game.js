// 게임 상태 관리 클래스
export class TechnologyGame {
  constructor() {
    this.boardSize = 8; // 8x8 보드
    this.playerPosition = { x: 0, y: 0 }; // 시작 위치
    this.resources = {
      과학: 0,
      금속: 0,
      에너지: 0
    };
    this.technologyCards = [];
    this.requiredTechnologies = [
      { name: '로켓 기술', cost: { 과학: 5, 금속: 3 } },
      { name: '생명 유지 시스템', cost: { 과학: 4, 에너지: 5 } },
      { name: '항법 시스템', cost: { 과학: 3, 금속: 4, 에너지: 3 } },
      { name: '우주선 설계', cost: { 과학: 6, 금속: 5, 에너지: 4 } }
    ];
    this.board = this.generateBoard();
    this.movesRemaining = 20; // 총 이동 횟수
    this.gameWon = false;
  }

  // 게임 보드 생성 (자원 타일 배치)
  generateBoard() {
    const board = [];
    const resourceTypes = ['과학', '금속', '에너지', '기술카드'];
    
    for (let y = 0; y < this.boardSize; y++) {
      board[y] = [];
      for (let x = 0; x < this.boardSize; x++) {
        // 시작 위치는 빈 타일
        if (x === 0 && y === 0) {
          board[y][x] = { type: 'empty', value: 0 };
          continue;
        }
        
        // 목표 위치 (우주여행 출발지)
        if (x === this.boardSize - 1 && y === this.boardSize - 1) {
          board[y][x] = { type: 'goal', value: 0 };
          continue;
        }
        
        // 랜덤하게 자원 타일 배치
        const rand = Math.random();
        if (rand < 0.4) {
          // 일반 자원
          const resourceType = resourceTypes[Math.floor(Math.random() * 3)];
          board[y][x] = { 
            type: 'resource', 
            resourceType: resourceType,
            value: Math.floor(Math.random() * 3) + 1 // 1-3 자원
          };
        } else if (rand < 0.55) {
          // 기술 카드 타일
          board[y][x] = { type: 'techCard', value: 1 };
        } else {
          // 빈 타일
          board[y][x] = { type: 'empty', value: 0 };
        }
      }
    }
    
    return board;
  }

  // 플레이어 이동
  move(direction) {
    if (this.movesRemaining <= 0 || this.gameWon) {
      return { success: false, message: '게임이 종료되었습니다.' };
    }

    const newPos = { ...this.playerPosition };
    
    switch(direction) {
      case 'up':
        if (newPos.y > 0) newPos.y--;
        else return { success: false, message: '보드 밖으로 이동할 수 없습니다.' };
        break;
      case 'down':
        if (newPos.y < this.boardSize - 1) newPos.y++;
        else return { success: false, message: '보드 밖으로 이동할 수 없습니다.' };
        break;
      case 'left':
        if (newPos.x > 0) newPos.x--;
        else return { success: false, message: '보드 밖으로 이동할 수 없습니다.' };
        break;
      case 'right':
        if (newPos.x < this.boardSize - 1) newPos.x++;
        else return { success: false, message: '보드 밖으로 이동할 수 없습니다.' };
        break;
      default:
        return { success: false, message: '잘못된 방향입니다.' };
    }

    this.playerPosition = newPos;
    this.movesRemaining--;

    // 타일 효과 처리
    const tile = this.board[newPos.y][newPos.x];
    let message = '';
    
    if (tile.type === 'resource') {
      this.resources[tile.resourceType] += tile.value;
      message = `${tile.resourceType} ${tile.value}개 획득!`;
      tile.type = 'empty'; // 획득한 타일은 빈 타일로 변경
    } else if (tile.type === 'techCard') {
      this.technologyCards.push('기술 카드');
      message = '기술 카드 획득!';
      tile.type = 'empty';
    } else if (tile.type === 'goal') {
      // 승리 조건 확인
      if (this.checkWinCondition()) {
        this.gameWon = true;
        message = '우주여행 성공! 🚀';
      } else {
        message = '아직 모든 기술을 개발하지 못했습니다.';
      }
    }

    return { 
      success: true, 
      message: message || '이동했습니다.',
      canMove: this.movesRemaining > 0
    };
  }

  // 승리 조건 확인
  checkWinCondition() {
    // 모든 필수 기술 개발 확인
    for (const tech of this.requiredTechnologies) {
      let canAfford = true;
      for (const [resource, cost] of Object.entries(tech.cost)) {
        if (this.resources[resource] < cost) {
          canAfford = false;
          break;
        }
      }
      if (!canAfford) {
        return false;
      }
    }
    
    // 기술 카드도 필요 (최소 3개)
    if (this.technologyCards.length < 3) {
      return false;
    }
    
    return true;
  }

  // 기술 개발 시도
  developTechnology(techName) {
    const tech = this.requiredTechnologies.find(t => t.name === techName);
    if (!tech) {
      return { success: false, message: '존재하지 않는 기술입니다.' };
    }

    // 이미 개발된 기술인지 확인
    if (tech.developed) {
      return { success: false, message: '이미 개발된 기술입니다.' };
    }

    // 자원 확인
    for (const [resource, cost] of Object.entries(tech.cost)) {
      if (this.resources[resource] < cost) {
        return { 
          success: false, 
          message: `${resource} 자원이 부족합니다. (필요: ${cost}, 보유: ${this.resources[resource]})` 
        };
      }
    }

    // 기술 카드 확인
    if (this.technologyCards.length < 1) {
      return { success: false, message: '기술 카드가 부족합니다.' };
    }

    // 자원 소비
    for (const [resource, cost] of Object.entries(tech.cost)) {
      this.resources[resource] -= cost;
    }
    this.technologyCards.pop(); // 기술 카드 1개 소비

    tech.developed = true;
    return { success: true, message: `${techName} 개발 완료!` };
  }

  // 게임 상태 가져오기
  getGameState() {
    return {
      playerPosition: this.playerPosition,
      resources: { ...this.resources },
      technologyCards: this.technologyCards.length,
      requiredTechnologies: this.requiredTechnologies.map(t => ({
        name: t.name,
        cost: t.cost,
        developed: t.developed || false
      })),
      movesRemaining: this.movesRemaining,
      gameWon: this.gameWon,
      board: this.board
    };
  }
}



