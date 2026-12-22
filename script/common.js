// ==================================================
// common.js
// - 공통 파일 include
// - 라이트 / 다크 모드 전환
// - 스크롤 진행바
// - AOS 스크롤 애니메이션
// ==================================================


// 저장된 테마 먼저 적용
document.documentElement.dataset.theme = getSavedTheme();


// 공통 기능 초기화
document.addEventListener('DOMContentLoaded', async function () {
    // 공통 파일 불러오기
    await includeCommonFiles();

    // 공통 기능 실행
    initThemeMode();
    initScrollProgress();
    initAos();

    // 활성화 메뉴
    if (typeof setActiveMenu === 'function') {
        setActiveMenu();
    }
});


// ==================================================
// header / footer include
// ==================================================
async function includeCommonFiles() {
    const elements = document.querySelectorAll('[data-include]');

    if (!elements.length) return;

    for (const el of elements) {
        const file = el.getAttribute('data-include');

        if (!file) continue;

        try {
            const res = await fetch(file);

            if (res.ok) {
                el.innerHTML = await res.text();
            } else {
                console.error('공통 파일 불러오기 실패:', file, res.status);
            }
        } catch (err) {
            console.error('fetch 에러:', file, err);
        }
    }
}


// ==================================================
// 저장된 테마 확인
// ==================================================
function getSavedTheme() {
    try {
        return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
    } catch {
        return 'light';
    }
}


// ==================================================
// 라이트 / 다크 모드 전환
// - 클릭 위치 기준 원형 확산
// - 선택한 테마 저장
// - 접근성 및 브라우저 호환성 대응
// ==================================================
function initThemeMode() {
    const html = document.documentElement;
    const themeBtn = document.querySelector('.toggleBtn');
    const currentTheme = html.dataset.theme;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!themeBtn) return;

    let isChanging = false;

    themeBtn.setAttribute('aria-pressed', currentTheme === 'dark');

    // 테마 적용
    function applyTheme(theme) {
        html.dataset.theme = theme;
        themeBtn.setAttribute('aria-pressed', theme === 'dark');

        try {
            localStorage.setItem('theme', theme);
        } catch (err) {
            console.warn('테마 저장 실패:', err);
        }
    }

    // 테마 버튼 클릭
    themeBtn.addEventListener('click', async function (e) {
        if (isChanging) return;

        const nextTheme = html.dataset.theme === 'dark' ? 'light' : 'dark';

        // 미지원 브라우저 및 모션 최소화 대응
        if (!document.startViewTransition || reduceMotion.matches) {
            applyTheme(nextTheme);
            return;
        }

        // 클릭 좌표 확인
        const rect = themeBtn.getBoundingClientRect();
        const x = e.detail > 0 ? e.clientX : rect.left + rect.width / 2;
        const y = e.detail > 0 ? e.clientY : rect.top + rect.height / 2;

        // 화면 전체를 덮는 원의 반지름 계산
        const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        // 원형 확산 효과에 필요한 CSS 변수
        html.style.setProperty('--themeX', `${x}px`);
        html.style.setProperty('--themeY', `${y}px`);
        html.style.setProperty('--themeRadius', `${radius}px`);

        isChanging = true;
        html.classList.add('is-theme-reveal');

        // 테마 전환
        try {
            const transition = document.startViewTransition(function () {
                applyTheme(nextTheme);
            });

            // 애니메이션이 생략되는 경우 대응
            transition.ready.catch(function () {});

            await transition.finished;

        } catch {
            applyTheme(nextTheme);
        } finally {
            html.classList.remove('is-theme-reveal');
            isChanging = false;
        }
    });
}


// ==================================================
// 스크롤 진행바
// ==================================================
function initScrollProgress() {
    const progressBar = document.querySelector('#header .progressBar');

    if (!progressBar) return;

    // 스크롤 위치 계산
    function updateProgress() {
        const scrollTop = window.scrollY;
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

        progressBar.style.width = Math.min(100, Math.max(0, progress)) + '%';
    }

    // 스크롤 및 화면 크기 변경
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    window.addEventListener('load', updateProgress);

    // 콘텐츠 높이 변경 감지
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(updateProgress);

        observer.observe(document.body);
    }

    // 최초 실행
    updateProgress();
}


// ==================================================
// AOS 스크롤 애니메이션
// ==================================================
function initAos() {
    if (typeof AOS === 'undefined') return;

    AOS.init({
        duration: 600,
        easing: 'ease-out-cubic',
        offset: 60,
        once: true,
        disable: function () {
            return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        }
    });
}