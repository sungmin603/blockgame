# Block Buddy Adventure

외부 이미지·CDN·상용 작품 Asset 없이 Phaser primitive로 그리는 3~~5세용 숫자 횡스크롤 게임입니다. 1~~20 숫자 친구, 6개 학습 Stage, Gallery, 보호자 설정, 저장, Desktop/Touch 조작을 제공합니다.

## 요구 환경

- Node.js 20 이상
- npm 11 이상 권장

## 설치 및 실행

```bash
npm install
npm run dev
```

Vite가 출력한 로컬 주소를 엽니다. Production 확인은 `npm run build` 후 `npm run preview -- --host 0.0.0.0`으로 실행합니다.

## 조작

- 이동: `←/A`, `→/D`
- 점프: `↑/W/Space`
- 일시정지: `Esc`
- Touch 기기: 화면 하단의 왼쪽, 오른쪽, 점프 버튼을 동시에 사용할 수 있습니다.
- 낙하해도 Game Over가 없으며 마지막 안전 지점으로 돌아옵니다.

## 학습 Stage

1. 블록을 하나씩 더해 1에서 3으로 변신합니다.
2. Dot Frame과 같은 수량의 숫자 친구를 찾습니다.
3. 1~~5 발판을 차례로 밟고 6~~10 순서를 관찰합니다.
4. 5와 추가 블록을 보며 6~10으로 자랍니다.
5. 1+9부터 5+5까지 여러 조합으로 열 칸 다리를 만듭니다.
6. 11, 12, 16, 18, 20 친구를 만나고 큰 숫자 Parade를 봅니다.

오답은 실패로 처리하지 않고 흔들림, 정답 Pulse, 다시 세기 안내를 제공합니다. Stage 완료 후 Cameo, Combine, Train, Birthday 중 하나의 관람형 Event가 표시됩니다.

## 설정과 저장

보호자 설정에서 Sound, Assist Level(`full`, `guided`, `light`), 노출 범위(1–5, 1–10, 1–20)를 선택합니다. 진행, 해금 Stage, 발견 숫자, Sticker, 본 Event와 설정은 version 2 localStorage에 저장되며 손상 데이터와 version 1 저장을 안전하게 복구합니다.

## 검증

```bash
npm run lint
npm run test
npm run build
```

Browser Screenshot 도구는 별도 Chrome 실행 파일과 실행 중인 개발 서버가 필요합니다.

```bash
npm run dev -- --port 4173
CHROME_PATH=/usr/bin/google-chrome GAME_URL=http://127.0.0.1:4173 npm run screenshot
```

Screenshot, Playwright report, build output, `node_modules`는 Git에 포함되지 않습니다.

## 구조

- `src/game/challenges`: Stage별 실제 상호작용
- `src/game/characters`: 1~20 정의, 정확한 Cell Layout, 절차적 Renderer와 Factory
- `src/game/events`: 관람형 Event Registry와 Presenter
- `src/game/levels`: 6개 Data-driven Stage
- `src/game/scenes`: Phaser Scene Flow와 공용 GameScene
- `src/game/systems`: Phaser 비의존 학습·진행·입력 보정 로직
- `src/storage`: SaveData v2, v1 Migration, Validation
- `tests`: Pure Logic과 Data 불변식 Test
