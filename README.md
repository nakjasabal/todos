# Todos

HTML / CSS / JavaScript 파일 세 개만으로 만든 할 일 목록 앱입니다.
빌드 도구도, 프레임워크도, 백엔드도 없습니다. 데이터는 브라우저의 **localStorage**에 저장됩니다.

## 배포 주소 (GitHub Pages)

**<https://nakjasabal.github.io/todos/>**

- 저장소: <https://github.com/nakjasabal/todos>
- 이 폴더(`src/exercise/nakjasabal/day02/todos`)가 원본이고, 같은 파일들을 위 저장소의
  루트에 올려 GitHub Pages로 서비스합니다.

## 기능

- 할 일 추가 / 완료 체크 / 삭제
- 항목을 **더블클릭**하면 그 자리에서 수정 (Enter 저장, Esc 취소, 내용을 비우면 삭제)
- 필터: 전체 / 진행 중 / 완료
- 완료 항목 한 번에 비우기, 남은 개수 표시
- 새로고침해도 유지 (localStorage), 여러 탭을 열어두면 서로 동기화
- 라이트/다크 테마 자동 전환 (`prefers-color-scheme`)

## 실행

정적 파일뿐이라 `index.html`을 브라우저로 바로 열어도 동작합니다.

```bash
# 그냥 열기
xdg-open index.html      # macOS: open index.html

# 또는 로컬 서버로
python3 -m http.server 5500   # http://127.0.0.1:5500/
```

## 파일 구성

```
index.html   화면 구조 (입력 폼 · 필터 · 목록 · 푸터)
style.css    레이아웃과 테마 (색상은 :root CSS 변수)
app.js       상태 관리, localStorage 입출력, 렌더링
```

## 저장 방식

`localStorage`의 `todos.v1` 키 하나에 배열을 JSON으로 넣습니다.

```json
[{ "id": "m2h9x1a3b7", "text": "장보기", "done": false, "createdAt": 1756530000000 }]
```

- 브라우저·기기별로 따로 저장됩니다. 다른 PC나 시크릿 창에서는 목록이 비어 있습니다.
- 브라우저 저장 데이터를 지우면 할 일도 함께 사라집니다.

## GitHub Pages 배포

`nakjasabal/todos` 저장소 **루트**에 `index.html`·`style.css`·`app.js`를 두고 push한 뒤,

1. 저장소 → **Settings → Pages**
2. **Source**: `Deploy from a branch`
3. **Branch**: `main` / `/ (root)` → Save

1~2분 뒤 위 주소로 열립니다. 경로는 모두 상대경로라 하위 경로(`/todos/`)에서도 그대로 동작합니다.
