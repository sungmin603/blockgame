# Block Buddy Adventure

절차적 픽셀 그래픽으로 만든 3~5세용 숫자 횡스크롤 게임 MVP입니다. 외부 이미지·CDN·공식 상용 작품 asset을 사용하지 않으며 오프라인에서도 번들 실행이 가능합니다.

## 실행
```bash
npm install
npm run dev
```
브라우저에 표시된 Vite 주소로 접속합니다. 데스크톱은 `←/A`, `→/D`, `↑/W/Space`, `Esc`; touch 기기는 하단 동시 입력 버튼을 사용합니다.

## 검증
```bash
npm run lint
npm run test
npm run build
```

## 구조
- `src/game/characters`: 1~20 정의, cell layout, 절차적 몸/얼굴, factory, 변신 검증
- `src/game/levels`: 6개 데이터 기반 stage
- `src/game/scenes`: 전체 Phaser scene 흐름과 공용 GameScene
- `src/game/systems`: Phaser 비의존 학습/진행 로직
- `src/storage`: version 2 저장, version 1 migration, 손상 복구
- `tests`: 핵심 불변식과 pure logic

현재 1~10은 player 역할 정의가 있고 11~20은 NPC/event 중심입니다. Stage별 고급 변신/rearrange 연출과 상태별 완전한 프레임 애니메이션, coyote/buffer의 정교화, 음악과 음성은 후속 작업입니다.

## 구현 상태
Player의 물리 hitbox는 숫자와 무관하게 고정되며, 보이는 몸만 현재 숫자에 맞는 정확한 Unit Block 수로 다시 그립니다. 블록 수집 전에는 Goal을 완료할 수 없고, ESC로 안전하게 일시정지/재개할 수 있습니다. Coyote time과 jump buffer가 기본 적용됩니다.

보호자 설정 Scene에서 소리, 도움 정도(`full`, `guided`, `light`), 노출 가능한 최대 숫자 범위(1–5, 1–10, 1–20)를 변경할 수 있습니다. 범위는 문제 난이도가 아니라 Gallery·NPC·Event에 노출할 수 있는 최대 숫자를 뜻합니다.
