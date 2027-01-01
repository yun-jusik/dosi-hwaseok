# 도시화석 지도

도시 해설가 윤주식(임장연구소)이 걷고 기록한 도시화석 지도입니다.

- `index.html` 쉬운 지도(첫 화면), `walk/` 쉬운 지도의 코드와 자료
- `full.html` 자세한 지도(장소 376곳, 검색·분류·도장·메모), `map.kml` 장소와 코스 자료, `photos/` 사진
- `public-bootstrap.js` 안에 `map.kml`과 같은 내용이 들어 있습니다. 장소를 바꿀 때는 두 파일을 함께 바꿉니다.
- `dilkusha/` 딜쿠샤 산책 (구글 지도 위 코스와 그림 지도)
- `static.css` 서버가 있어야 되는 단추(후기·좋아요·의견·통계)를 숨깁니다.

바로 열기: `?walk=dilkusha`를 주소 뒤에 붙이면 딜쿠샤 산책이 열립니다.

길 자료: © OpenStreetMap contributors, Overture Maps

## 그림 산책 화면 (`cute/`)

- `cute.js`, `cute.css`: 코스 지점을 그림 표시와 넘기는 카드로 보여 줍니다.
- `번호.webp`: 지점마다 그린 그림입니다. `cute.js`의 `ICON`에 장소 이름·좌표와 그림 이름이 짝지어 있습니다.
- 새 장소는 짝이 없으면 분류 그림(`k-*.webp`)이 자동으로 나옵니다.
- 되돌리려면 `full.html`에서 `cute/cute.css`와 `cute/cute.js` 줄을 지우면 됩니다.

## 쉬운 지도 (`walk/`)

- 화면은 셋입니다. 코스 고르기 → 걷기 → 사진과 이야기.
- `data.js`: 코스 10개와 지점 100곳. `t`는 이름, `d`는 한 줄 설명이며 한국어·영어·일본어·중국어 순서입니다. `x`는 한국어 원문입니다.
- 지점이 없거나 하나뿐인 잠실·여의도·성수 코스는 `full.html`에만 있습니다.
- 예전 주소(`?walk=`, `#place=`, `#plan=`)는 `full.html`로 자동으로 넘어갑니다. `#course=`는 쉬운 지도에서 열립니다.
- 바로 열기: `#walk=9&stop=3`, 언어 고정: `?lang=en`
- 되돌리려면 `index.html`을 지우고 `full.html`의 이름을 `index.html`로 바꿉니다.
