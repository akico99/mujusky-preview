/* 매장 영상 — 메인 #sky_video (PC·모바일 공통)
 * 영상 파일을 직접 재생한다(유튜브 채널 정보가 나오지 않음).
 * 화면에 보일 때만 소리 없이 자동 재생하고, 벗어나면 멈춘다. 소리·전체 화면·멈춤은 브라우저 기본 버튼을 쓴다.
 * 손님이 직접 멈추면 다시 보여도 멈춰 있고, 기기의 '동작 줄이기' 설정이 켜져 있으면 누를 때만 재생한다.
 * 영상 파일은 처음 화면에 들어올 때 받기 시작한다(preload="none").
 */
(function () {
    var video = document.getElementById('sky_video_player');
    if (!video || !('IntersectionObserver' in window)) return;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduceMotion;   // 손님이 직접 멈춘 상태(다시 보여도 자동 재생 안 함)
    var autoPausing = false;         // 화면을 벗어나 스크립트가 멈춘 경우
    var inView = false;

    function autoPlay() {
        if (!inView || userPaused || document.hidden) return;
        var attempt = video.play();
        // 절전 모드 등으로 자동 재생이 막히면 표지와 재생 버튼이 그대로 보인다.
        if (attempt && attempt.catch) attempt.catch(function () {});
    }
    function autoPause() {
        if (video.paused) return;
        autoPausing = true;
        video.pause();
    }

    video.addEventListener('play', function () {
        // 손님이 재생 버튼을 누른 경우도 포함 → 다시 화면에 따라 자동 재생·정지
        userPaused = false;
    });
    video.addEventListener('pause', function () {
        if (!autoPausing) userPaused = true;
        autoPausing = false;
    });
    new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) autoPlay();
        else autoPause();
    }, { threshold: 0.35 }).observe(video);
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) autoPause();
        else autoPlay();
    });
})();
