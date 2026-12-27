# 동심결 · GitHub Pages 분리형 사이트

## GitHub Pages 공개
1. `index.html`, 나머지 10개 페이지 HTML, `css/`, `js/`, `data/`, `assets/`를 **저장소 최상위**에 업로드합니다.
2. GitHub 저장소 Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.
3. 공개 주소는 보통 `https://계정명.github.io/저장소명/`입니다. 배포까지 잠시 걸릴 수 있습니다.
4. `editors/` 폴더는 업로드하지 마세요. 컴퓨터에만 보관하세요.

## 수정 및 배포
1. 로컬에서 `editors/열기.html`을 열고 해당 페이지 편집기로 이동합니다.
2. 기존 편집 기능으로 텍스트/이미지를 수정합니다.
3. **HTML 저장 버튼**을 누르면 해당 페이지의 `페이지명.js` 수정 파일이 다운로드됩니다. (버튼은 기존 문구를 유지할 수 있지만, 결과물은 JS 파일입니다.)
4. 다운로드된 파일을 **로컬의** `data/overrides/페이지명.js`에 복사하여 덮어씁니다. 다음에 편집기를 열 때 변경 사항이 유지됩니다.
5. GitHub 저장소의 같은 경로 `data/overrides/페이지명.js`만 교체하면 공개 사이트에 적용됩니다.
6. `palace.html`은 세계관 데이터와 공유하므로 수정 파일명이 `world.js`입니다.

## 주의 사항
- 처음 공개할 때는 `assets/` 폴더의 이미지도 모두 업로드해야 합니다. GitHub 웹 업로드의 파일 개수 제한 때문에 Git CLI/GitHub Desktop이 편리합니다.
- 브라우저 편집기에서 **새로 올린 이미지**는 다운로드되는 JS 파일 안에 포함됩니다. 큰 이미지를 자주 교체하면 파일 크기가 커질 수 있습니다.
- **프로로그** 버튼은 기존 `궁정만화_뷰어.html`로 연결됩니다. 해당 파일은 이 원본 ZIP에 포함되지 않았으므로 별도 업로드하거나 링크를 수정해야 합니다.
- 웹폰트는 Google Fonts 인터넷 연결이 필요합니다.
- 수정 파일을 저장하기 전에 편집기를 닫으면 수정 내용은 유지되지 않습니다.
- 이 패키지는 정적 HTML 사이트로서 서버/로그인이 필요하지 않습니다.

## 공개 파일명
- 성장과 스탯: `stat.html` (내부 페이지 ID는 `growth`, 수정 데이터는 `data/overrides/growth.js` 유지)
- NPC: `npc.html` (내부 페이지 ID는 `royal`, 수정 데이터는 `data/overrides/royal.js` 유지)
- 편집기 파일도 `editors/stat.html`, `editors/npc.html`로 변경했습니다.
- GitHub의 예전 `growth.html`, `royal.html` 파일은 삭제하세요.
