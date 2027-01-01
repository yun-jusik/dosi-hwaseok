# 도시화석 지도

도시 해설가 윤주식(임장연구소)이 걷고 기록한 도시화석 지도입니다.

- `index.html` 첫 화면, `map.kml` 장소와 코스 자료, `photos/` 사진
- `public-bootstrap.js` 안에 `map.kml`과 같은 내용이 들어 있습니다. 장소를 바꿀 때는 두 파일을 함께 바꿉니다.
- `dilkusha/` 딜쿠샤 산책 (구글 지도 위 코스와 그림 지도)
- `static.css` 서버가 있어야 되는 단추(후기·좋아요·의견·통계)를 숨깁니다.

바로 열기: `?walk=dilkusha`를 주소 뒤에 붙이면 딜쿠샤 산책이 열립니다.

길 자료: © OpenStreetMap contributors, Overture Maps

## 그림 산책 화면 (`cute/`)

- `cute.js`, `cute.css`: 코스 지점을 그림 표시와 넘기는 카드로 보여 줍니다.
- `번호.webp`: 지점마다 그린 그림입니다. `cute.js`의 `ICON`에 장소 이름·좌표와 그림 이름이 짝지어 있습니다.
- 새 장소는 짝이 없으면 분류 그림(`k-*.webp`)이 자동으로 나옵니다.
- 되돌리려면 `index.html`에서 `cute/cute.css`와 `cute/cute.js` 줄을 지우면 됩니다.
