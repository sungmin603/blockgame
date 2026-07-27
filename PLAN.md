# 구현 계획

## 단계
문서와 도구 설정 → 1~20 정의/Layout/절차적 렌더링 → Scene 흐름 → 데이터 기반 6개 Stage → Touch/저장/Gallery/Event → 단위 테스트·lint·build 순으로 구현한다.

## Architecture와 Scene
Phaser `Boot → Preload → Title → StageSelect → Game → Result` 흐름에 Gallery를 병렬로 둔다. 하나의 GameScene이 `LevelDefinition`을 읽으며, 캐릭터 정의·Layout·Renderer·Factory, 학습 pure function, 저장 adapter를 Scene에서 분리한다.

## 데이터 모델
1~20 `NumberCharacterDefinition`, 재사용 가능한 cell layout, union challenge, v2 SaveData, 관람형 NumberEvent를 사용한다. Player는 normalized scale, NPC는 world scale이다.

## 테스트 전략
Phaser 렌더링보다 블록 수 불변식, 판정, 변신, 10 조합, 범위, 해금, 저장 validation/migration을 Vitest로 검증한다. ESLint, strict TypeScript, Vite build로 통합 검증한다.

## 위험과 대응
모바일 AudioContext 정책은 사용자 입력 이후 짧은 tone만 생성한다. 큰 캐릭터의 충돌 불안정은 고정 Player hitbox로 방지한다. 작은 portrait는 회전 권장 안내를 보이되 UI는 canvas 안에 유지한다.

## MVP 이후
Stage별 고유 상호작용과 1~2초 변신 tween, sprite sheet 교체, 음성/다국어, 부모 진행판, JSON editor, PWA/offline cache를 추가한다.

## 현재 구현 진행
+ 안정적인 고정 hitbox와 분리된 절차적 Player visual을 연결했다.
+ 실제 Block 획득 시 숫자와 몸의 Unit Block 수가 함께 변한다.
+ coyote time과 jump input buffer를 순수 상태 머신으로 구현했다.
+ ESC 일시정지/재개와 수집 조건을 만족해야 열리는 Goal을 추가했다.

### Vertical slice: Stage 2
Stage 2 now renders a quantity frame and three procedural number characters, evaluates proximity choices through the pure learning engine, responds to an incorrect choice with a gentle shake and correct-answer pulse, and unlocks the goal only after the matching character is found.
