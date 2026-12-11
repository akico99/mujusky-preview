/* 매장 영상(유튜브 쇼츠) — 메인 #sky_video (PC·모바일 공통)
 * 영상 칸이 가까워지면 유튜브 플레이어를 불러오고, 화면에 보일 때만 소리 없이 자동 재생, 벗어나면 멈춘다.
 * 소리·재생·전체 화면은 유튜브 기본 버튼을 쓴다. 손님이 직접 멈추면 다시 보여도 멈춰 있고,
 * 기기의 '동작 줄이기' 설정이 켜져 있으면 누를 때만 재생한다.
 * 유튜브를 불러오지 못하면 썸네일 위에 '유튜브에서 보기' 버튼을 보여 준다.
 */
(function () {
    var box = document.getElementById('sky_video');
    var holder = document.getElementById('sky_video_player');
    if (!box || !holder) return;
    var VIDEO_ID = holder.getAttribute('data-youtube-id');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduceMotion;   // 손님이 직접 멈춘 상태(다시 보여도 자동 재생 안 함)
    var inView = false;
    var player = null;
    var ready = false;
    var loading = false;
    var autoPausing = false;         // 화면을 벗어나 스크립트가 멈춘 경우

    function showFallback() {
        box.classList.add('is-error');
        box.classList.remove('is-ready');
    }
    // 썸네일은 플레이어가 준비될 때까지만 보여 준다(늦어도 재생 1.5초 뒤 걷음).
    function reveal() {
        box.classList.add('is-ready');
    }
    function play() {
        if (!ready) { load(); return; }   // 준비되면 onReady에서 재생
        player.playVideo();
    }
    function autoPause() {
        if (!ready) return;
        var state = player.getPlayerState();
        if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.BUFFERING) return;
        autoPausing = true;
        player.pauseVideo();
    }
    function createPlayer() {
        player = new YT.Player('sky_video_player', {
            host: 'https://www.youtube-nocookie.com',
            videoId: VIDEO_ID,
            width: '100%',
            height: '100%',
            playerVars: {
                autoplay: 0, mute: 1, controls: 1, loop: 1, playlist: VIDEO_ID, playsinline: 1,
                rel: 0, iv_load_policy: 3, fs: 1, enablejsapi: 1,
                origin: location.origin
            },
            events: {
                onReady: function (e) {
                    ready = true;
                    var iframe = e.target.getIframe();
                    iframe.setAttribute('title', '스카이스키샵 매장 둘러보기 영상');
                    iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
                    iframe.setAttribute('allowfullscreen', '');
                    e.target.mute();   // 자동 재생은 소리 없이(브라우저 정책). 소리는 유튜브 버튼으로 켠다.
                    if (inView && !userPaused && !document.hidden) {
                        e.target.playVideo();
                        setTimeout(reveal, 1500);
                    } else {
                        reveal();
                    }
                },
                onStateChange: function (e) {
                    var S = YT.PlayerState;
                    if (e.data === S.PLAYING) {
                        // 유튜브 재생 버튼으로 다시 재생한 경우도 포함 → 다시 화면에 따라 자동 재생·정지
                        userPaused = false;
                        autoPausing = false;
                        reveal();
                    } else if (e.data === S.PAUSED) {
                        // 화면을 벗어나 자동으로 멈춘 게 아니면 손님이 유튜브 버튼으로 멈춘 것
                        if (!autoPausing) userPaused = true;
                        autoPausing = false;
                    } else if (e.data === S.ENDED) {
                        e.target.seekTo(0, true);
                        e.target.playVideo();
                    }
                },
                onError: showFallback
            }
        });
    }
    function load() {
        if (loading) return;
        loading = true;
        if (window.YT && window.YT.Player) { createPlayer(); return; }
        var previousReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = function () {
            if (previousReady) previousReady();
            createPlayer();
        };
        var script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = showFallback;
        document.head.appendChild(script);
        setTimeout(function () { if (!ready) showFallback(); }, 15000);
    }

    // 플레이어가 뜨기 전에 썸네일을 누르면 바로 불러와 재생
    document.getElementById('sky_video_poster').addEventListener('click', function () {
        userPaused = false;
        play();
    });
    // 첫 화면(슬라이드) 로딩과 겹치지 않게 페이지가 다 뜬 뒤에 지켜보기 시작
    function watch() {
        if (!('IntersectionObserver' in window)) { load(); return; }
        var near = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) { load(); near.disconnect(); }
        }, { rootMargin: '600px 0px' });
        near.observe(box);
        new IntersectionObserver(function (entries) {
            inView = entries[0].isIntersecting;
            if (inView && !userPaused && !document.hidden) play();
            else if (!inView) autoPause();
        }, { threshold: 0.35 }).observe(box.querySelector('.sv_frame'));
    }
    if (document.readyState === 'complete') watch();
    else window.addEventListener('load', watch);
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) autoPause();
        else if (inView && !userPaused) play();
    });
})();
