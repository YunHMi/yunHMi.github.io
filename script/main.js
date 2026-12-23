document.addEventListener('DOMContentLoaded', function () {
    initYounSwiper();
    initSkillAccordion();
    projectFilter();
});


/* 무한 슬라이드 */
function initYounSwiper() {
    const swipers = document.querySelectorAll('.younSwiper');
    const pcCheck = window.matchMedia('(min-width: 769px)');

    swipers.forEach(function (swiper) {
        const wrap = swiper.querySelector('.younSwiper-wrap');

        if (!wrap) return;

        // 슬라이드 복제
        function cloneSlide() {
            if (wrap.querySelector('.cloneSlide')) return;

            const slides = wrap.querySelectorAll('.younSwiper-slide:not(.cloneSlide)');

            slides.forEach(function (slide) {
                const clone = slide.cloneNode(true);

                clone.classList.add('cloneSlide');
                clone.setAttribute('aria-hidden', 'true');
                clone.inert = true;

                wrap.appendChild(clone);
            });
        }

        // 복제 슬라이드 제거
        function removeClone() {
            wrap.querySelectorAll('.cloneSlide').forEach(function (clone) {
                clone.remove();
            });
        }

        // PC / 모바일 상태 변경
        function setSlide() {
            swiper.classList.remove('pc', 'mo', 'stop');

            if (pcCheck.matches) {
                cloneSlide();
                swiper.classList.add('pc');
            } else {
                removeClone();
                swiper.classList.add('mo');
            }
        }

        // 마우스 호버 시 정지
        swiper.addEventListener('mouseenter', function () {
            if (!pcCheck.matches) return;

            swiper.classList.add('stop');
        });

        // 마우스 아웃 시 재생
        swiper.addEventListener('mouseleave', function () {
            if (!pcCheck.matches) return;

            swiper.classList.remove('stop');
        });

        // 최초 실행
        setSlide();

        // 화면 전환 시 재실행
        pcCheck.addEventListener('change', setSlide);
    });
}


/* 스킬 아코디언 */
function initSkillAccordion() {
    const skillList = document.querySelector('.skills .skillList');

    if (!skillList) return;

    const skillItems = skillList.querySelectorAll(':scope > li');
    const animations = new WeakMap();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // AOS 위치 갱신
    function refreshAos() {
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }

    // 상세 영역 열기 및 닫기
    function setSkillState(item, isOpen) {
        const skillBtn = item.querySelector('.skillBtn');
        const skillDetail = item.querySelector('.skillDetail');

        const startHeight = skillDetail.getBoundingClientRect().height;
        const startPadding = skillDetail.hidden ? '0px' : getComputedStyle(skillDetail).paddingBottom;
        const prevAnimation = animations.get(skillDetail);

        // 기존 애니메이션 중단
        if (prevAnimation) {
            prevAnimation.cancel();
            animations.delete(skillDetail);
        }

        // 상태 변경
        item.classList.toggle('active', isOpen);
        skillBtn.setAttribute('aria-expanded', isOpen);
        skillDetail.hidden = false;

        const endHeight = isOpen ? skillDetail.getBoundingClientRect().height : 0;
        const endPadding = isOpen ? getComputedStyle(skillDetail).paddingBottom : '0px';

        // 모션 최소화
        if (reduceMotion.matches || !skillDetail.animate) {
            skillDetail.hidden = !isOpen;
            refreshAos();
            return;
        }

        // 높이 전환
        const animation = skillDetail.animate([
            {
                height: `${startHeight}px`,
                paddingBottom: startPadding
            },
            {
                height: `${endHeight}px`,
                paddingBottom: endPadding
            }
        ], {
            duration: 400,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });

        animations.set(skillDetail, animation);

        // 애니메이션 완료
        animation.onfinish = function () {
            if (animations.get(skillDetail) !== animation) return;

            skillDetail.hidden = !isOpen;
            animations.delete(skillDetail);

            refreshAos();
        };
    }

    // 클릭 이벤트
    skillItems.forEach(function (item) {
        const skillBtn = item.querySelector('.skillBtn');

        if (!skillBtn) return;

        skillBtn.addEventListener('click', function () {
            const isOpen = item.classList.contains('active');

            // 기존 활성화된 항목 닫기
            skillItems.forEach(function (otherItem) {
                if (item !== otherItem && otherItem.classList.contains('active')) {
                    setSkillState(otherItem, false);
                }
            });

            // 현재 항목 전환
            setSkillState(item, !isOpen);
        });
    });
}


/* 프로젝트 카테고리 필터 */
function projectFilter() {
    const btns = document.querySelectorAll('.project-filter button');
    const items = document.querySelectorAll('.project-list .project-item');
    const countText = document.querySelector('.project-count');

    if (!btns.length || !countText) return;

    // 카드 위치 및 프로젝트 개수 설정
    function projectOffset() {
        let count = 0;

        items.forEach(function (item) {
            item.classList.remove('offset');

            if (item.style.display !== 'none') {
                if (count % 2 === 1) {
                    item.classList.add('offset');
                }

                count++;
            }
        });

        countText.textContent = '총 ' + count + '개';
    }

    // 초기 카드 위치 설정
    projectOffset();

    // 카테고리 클릭
    btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const category = btn.dataset.filter;

            // 버튼 활성화
            btns.forEach(function (el) {
                el.classList.remove('active');
                el.setAttribute('aria-pressed', 'false');
            });

            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');

            // 선택한 카테고리 노출
            items.forEach(function (item) {
                const itemCategory = item.dataset.category;

                if (category === 'all' || category === itemCategory) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });

            // 카드 위치 및 개수 재설정
            projectOffset();
        });
    });
}
