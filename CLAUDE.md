# 크쇼 공연 랜딩

공연마다 폴더 하나예요. 지금은 이우곤 팬미팅(`leewoogon/`) 하나이고 주소는 https://kshow.live-text.app/leewoogon 이에요.
빌드가 없는 정적 페이지예요. 답은 한국어로 해 주세요.

## 어디를 고치나

| 고칠 것 | 파일 |
|---|---|
| 글, 날짜, 가격, Q&A, 예매 안내, 회사 정보 | `leewoogon/data/event.js` |
| 색, 글꼴, 간격 | `leewoogon/css/tokens.css` (안 되면 `theme.css`) |
| 사진 | `leewoogon/img/` 에 같은 이름의 WebP로 덮어쓰기 |
| 쇼츠 목록 | `leewoogon/data/event.js` 의 `contents.items` + 썸네일 `leewoogon/img/shorts/영상ID.webp` |
| 화면 순서와 구조 | `leewoogon/index.html`, `leewoogon/qna.html` |
| 카톡 미리보기 제목, 설명, 그림 | 두 html 맨 위 `og:` 줄과 `img/og.jpg`(1200×630) |

글을 고칠 때는 거의 다 `event.js` 하나면 돼요.

## 어떻게 나가나

1. 파일을 고쳐 main에 push해요.
2. 서버가 1분마다 이 저장소를 확인해서 바뀐 파일을 받아요.
3. 1~2분 뒤 https://kshow.live-text.app/leewoogon 을 새로고침해서 바뀐 걸 확인해요.

- 따로 배포할 건 없어요. 5분이 지나도 안 바뀌면 서버 담당에게 알려요.
- js 파일에 문법 오류가 있거나 `index.html`, `qna.html`, `event.js` 가 빠진 커밋은 서버가 안 받고 전 화면을 그대로 둬요. js를 고쳤으면 push하기 전에 `node --check 파일` 로 봐요.
- 잘못 올렸으면 되돌리는 커밋(`git revert`)을 push해요. 똑같이 1~2분 뒤 돌아와요. 강제 push는 하지 않아요.
- `/leewoogon` 말고 다른 주소는 크쇼 홈페이지이고 이 저장소에 없어요.

## 지킬 것

- 이 저장소는 누구나 볼 수 있어요. 발표 전 공연, 계약 조건, 관객 명단, 비밀번호나 키는 커밋 메시지에도 적지 않아요. 한 번 올라간 건 지워도 기록에 남아요.
- 파일 주소는 늘 `/leewoogon/` 으로 시작하게 써요. `img/a.jpg` 처럼 쓰면 실제 주소에서 그림이 안 떠요.
- 사진은 WebP로 넣어요. 메인(`woogon-hero.webp`)은 품질 90, 소개 사진과 쇼츠 썸네일은 82예요. JPG나 PNG를 받으면 픽셀 크기는 그대로 두고 바꿔서 넣어요. 카톡 미리보기 `og.jpg` 만 JPG로 둬요.
- 쇼츠 썸네일은 파일 이름이 유튜브 영상 ID와 똑같아야 하고(대소문자까지) 확장자는 `.webp` 여야 해요. 다르면 그림이 안 떠요. 크기는 540×960이에요.
- css나 js를 고쳤으면 html 두 장의 `?v=…` 숫자를 새 값으로 바꿔요. 안 바꾸면 전에 본 사람에게 옛 화면이 남을 수 있어요.
- 같은 내용이 두 곳에 있어요. 가격, 매수, 환불 마감, 날짜를 고치면 `event.js` 안을 검색해서 예매 안내(`guide.booking`, `guide.refund`)와 Q&A(`guide.qna`)를 같이 고쳐요. 이벤터스 행사 페이지와도 맞아야 해요.
- 공연명, 일시, 장소, 주소, 가격은 `index.html` 에도 있어요. 맨 위 `ld+json` 블록과 처음 보이는 글자예요. 검색엔진이 읽는 곳이라 `event.js` 를 고치면 똑같이 고쳐요. `tagline` 은 이제 화면에 안 나와요(부제는 `subtitle` 과 `title` 로 만들어요).
- 확인 안 된 숫자나 조건은 지어내지 말고 물어봐요.
- push하면 1~2분 뒤 손님에게 보여요. push하기 전에 무엇이 바뀌는지 알려 주고 허락을 받아요.

## 미리 보기

```bash
npx serve -l 3077 .
```

브라우저에서 http://localhost:3077/leewoogon/ 을 열어요. 휴대폰 폭(375px)으로 공연 상세와 Q&A를 둘 다 봐요.

## 예매 열기 (12/28 월 오후 8시 예정)

이벤터스 행사 주소가 나오고 오픈 시각이 확정되면 `leewoogon/data/event.js` 세 곳을 고쳐서 **미리** push해 둬요. 오후 8시가 되면 버튼이 저절로 '예매하기'로 바뀌고 1/15 낮 12시에 '판매 종료'가 돼요.

```js
"sale": {
  "override": null,                              // "before" 를 null 로
  "opensAt": "2026-12-28T20:00:00+09:00",        // null 을 오픈 시각으로
  ...
"payment": { "eventusUrl": "https://event-us.kr/…" }   // 이벤터스 행사 주소
```

- 이벤터스 주소가 비어 있으면 시각이 지나도 버튼은 안 열려요.
- 페이지를 미리 열어 둔 사람도 오픈·마감 시각이 되면 버튼이 저절로 바뀌어요. 다만 이 세 곳을 push하기 전에 열어 둔 사람은 한 번 새로고침해야 해요.
- 급히 닫을 때는 `override` 를 `"closed"`(판매 종료), 매진이면 `"sold_out"` 으로 바꿔요.
- 오픈 시각이 바뀌면 `sale.openLabel` 과 예매 안내의 '예매 시작' 줄도 같이 고쳐요.

## 새 공연 만들기

`leewoogon/` 폴더를 새 이름으로 복사하고 파일 안의 `/leewoogon` 을 전부 새 이름으로 바꿔요. 새 주소는 서버 설정에도 넣어야 열려요(서버 담당).
