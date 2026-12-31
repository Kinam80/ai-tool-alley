/* ============================================================
   AI Tool Alley — runtime configuration (no rebuild needed)

   ── Gumroad 결제 URL 4개 ────────────────────────────────────
   아래 checkout 의 값이 Gumroad 상품 URL 이면, 해당 등급의 빈 자리
   모달에서 [신청하기 ↗] 버튼이 곧바로 Gumroad 결제 페이지(새 탭)로
   연결됩니다. (index.html 수정 불필요)

     signboard → 간판 ($15/mo)   https://hancum.gumroad.com/l/ai-tool-alley-signboard
     poster    → 포스터 ($39/mo) https://hancum.gumroad.com/l/ai-tool-alley-poster
     rooftop   → 옥상 LED ($99/mo) https://hancum.gumroad.com/l/ai-tool-alley-rooftop?slot_id=roof-01
     founding  → 창업자 명판 ($79 1회) https://hancum.gumroad.com/l/ai-tool-alley-founding

   옥상(rooftop)은 자리가 roof-01 하나뿐이라 slot_id=roof-01 을 미리 채웁니다.
   값이 "TBD" 로 되돌리면 버튼을 누를 때 "온라인 결제 준비 중" 안내가 표시됩니다.
   ============================================================ */
window.ALLEY_CONFIG = {
  checkout: {
    signboard: "https://hancum.gumroad.com/l/ai-tool-alley-signboard",
    poster: "https://hancum.gumroad.com/l/ai-tool-alley-poster",
    rooftop: "https://hancum.gumroad.com/l/ai-tool-alley-rooftop?slot_id=roof-01",
    founding: "https://hancum.gumroad.com/l/ai-tool-alley-founding"
  },

  /* 결제 URL 이 TBD 일 때 모달에 보여 줄 신청 문의 (hancum.com 공개 문의 주소) */
  contact_email: "hancum2080@gmail.com",

  /* 선택: 문의 안내 문구를 바꾸고 싶을 때 */
  pending_note: "온라인 결제는 아직 준비 중입니다. 열리면 이 버튼이 Gumroad 결제 페이지로 연결됩니다.",

  /* ============================================================
     실시간 슬롯 API (켜짐)
     ------------------------------------------------------------
     페이지 로드 시 원격 API → ./ads.json → 내장 스냅샷 순으로
     데이터를 읽습니다. 결제·환불·만료는 서버(api.hancum.com)가
     처리하고 이 사이트는 새로고침마다 그 결과를 그대로 그립니다.
       ads_api: "https://api.hancum.com/api/alley/ads.json"
     · 응답은 ads.json 호환 { version, site, tiers, slots(41) }.
       래퍼(data 등)·별칭 필드·빈 필드는 관대하게 보정합니다.
     · 응답에 buyer_email·sale_id 가 섞여 와도 화면에는 보관·표시하지 않습니다.
     · 실패·타임아웃·형식 불일치 시 ./ads.json → 내장 스냅샷 순으로 폴백합니다.
     · 끄려면 ads_api 를 "" 로 비우면 됩니다(원격 요청 0).
     ============================================================ */
  ads_api: "https://api.hancum.com/api/alley/ads.json",
  ads_api_timeout_ms: 4000,
  ads_api_retries: 1
};
