/**
 * Canbed 짧은 링크 변환기 (Google Apps Script)
 * canva.link 짧은 링크를 받아 원래의 canva.com/design/... 주소를 JSON으로 돌려줌
 *
 * 배포 방법
 * 1. https://script.google.com 에서 '새 프로젝트' 생성 → 이 파일 내용을 Code.gs에 붙여넣고 저장
 * 2. 오른쪽 위 '배포' → '새 배포' → 유형 선택(톱니바퀴) '웹 앱'
 *    - 다음 사용자 인증 정보로 실행: 나
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 3. '배포' 클릭 → 권한 승인 → 표시된 웹 앱 URL(https://script.google.com/macros/s/.../exec) 복사
 * 4. index.html 의 RESOLVER_URL = '' 따옴표 안에 그 URL 붙여넣기
 *
 * 확인: 브라우저 주소창에 아래처럼 입력해 {"url":"https://www.canva.com/design/..."} 가 나오면 정상
 *   (웹 앱 URL)?url=https://canva.link/xxxxxxxx
 */
function doGet(e) {
  var shortUrl = String((e && e.parameter && e.parameter.url) || '').trim();
  var result = { url: '' };

  // canva.link 주소만 처리 (다른 사이트 접속용 프록시로 악용되는 것 방지)
  if (/^https:\/\/(www\.)?canva\.link\/[A-Za-z0-9_-]+\/?$/.test(shortUrl)) {
    try {
      var current = shortUrl;
      // 리디렉션을 최대 5번까지 따라가며 canva.com/design 주소가 나오면 멈춤
      for (var i = 0; i < 5; i++) {
        var res = UrlFetchApp.fetch(current, { followRedirects: false, muteHttpExceptions: true });
        var headers = res.getAllHeaders();
        var location = headers['Location'] || headers['location'];
        if (!location) break;
        current = location;
        if (/^https:\/\/(www\.)?canva\.com\/design\//.test(current)) {
          result.url = current;
          break;
        }
      }
    } catch (err) {
      result.error = 'fetch_failed';
    }
  } else {
    result.error = 'not_canva_link';
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
