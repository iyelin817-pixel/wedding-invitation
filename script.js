// ★ 결혼식 날짜 및 시간 설정 (연, 월, 일, 시, 분)
const WEDDING_YEAR = 2027;
const WEDDING_MONTH = 4;
const WEDDING_DAY = 10;
const WEDDING_HOUR = 14; // 오후 1시 = 13
const WEDDING_MINUTE = 30;

// ★ 인트로 자동 종료 시간 (밀리초, 2400 = 2.4초)
const INTRO_DURATION = 2400;

document.addEventListener("DOMContentLoaded", () => {
  initIntroOverlay();
  initScrollDissolve();
  renderCalendar(WEDDING_YEAR, WEDDING_MONTH, WEDDING_DAY);
  initCountdown(WEDDING_YEAR, WEDDING_MONTH, WEDDING_DAY, WEDDING_HOUR, WEDDING_MINUTE);
  initGallery();
  initAccordion();
  initCopyAndShare();
  initContactModal();
});

// 0. 인트로 디졸브 아웃 → 100vh 히어로 디졸브 인
function initIntroOverlay() {
  const overlay = document.getElementById("introOverlay");
  if (!overlay) {
    document.body.classList.remove("intro-active");
    document.body.classList.add("hero-revealed");
    return;
  }

  let closed = false;
  const closeIntro = () => {
    if (closed) return;
    closed = true;
    overlay.classList.add("fade-out");
    document.body.classList.remove("intro-active");
    document.body.classList.add("hero-revealed");

    setTimeout(() => {
      overlay.remove();
    }, 1350);
  };

  const timer = setTimeout(closeIntro, INTRO_DURATION);

  overlay.addEventListener("click", () => {
    clearTimeout(timer);
    closeIntro();
  });
}

// 1. 스크롤 시네마틱 디졸브
function initScrollDissolve() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".dissolve, .dissolve-photo").forEach((el) => {
    observer.observe(el);
  });

  const galleryGrid = document.getElementById("galleryGrid");
  if (galleryGrid) {
    const galleryItems = galleryGrid.querySelectorAll(".gallery-item");
    const galleryObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            galleryItems.forEach((img, idx) => {
              img.style.transitionDelay = `${idx * 100}ms`;
              img.classList.add("visible");
            });
            galleryObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    galleryObserver.observe(galleryGrid);
  }
}

// 2. 달력 자동 생성
function renderCalendar(year, month, weddingDay) {
  const grid = document.getElementById("calendarGrid");
  const days = ["일", "월", "화", "수", "목", "금", "토"];

  days.forEach((day, idx) => {
    const head = document.createElement("div");
    head.className = `cal-head ${idx === 0 ? "sun" : ""}`;
    head.textContent = day;
    grid.appendChild(head);
  });

  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();

  for (let i = 0; i < firstDayOfWeek; i++) {
    grid.appendChild(document.createElement("div"));
  }

  for (let d = 1; d <= lastDate; d++) {
    const cell = document.createElement("div");
    const dayOfWeek = (firstDayOfWeek + d - 1) % 7;
    cell.className = "cal-day";
    if (dayOfWeek === 0) cell.classList.add("sun");
    if (d === weddingDay) cell.classList.add("wedding-day");
    cell.textContent = d;
    grid.appendChild(cell);
  }
}

// 3. 실시간 4카드 카운트다운 + 디데이 문구
function initCountdown(year, month, day, hour, minute) {
  const targetTime = new Date(year, month - 1, day, hour, minute, 0).getTime();
  const elDays = document.getElementById("cdDays");
  const elHours = document.getElementById("cdHours");
  const elMinutes = document.getElementById("cdMinutes");
  const elSeconds = document.getElementById("cdSeconds");
  const ddayEl = document.getElementById("ddayText");

  const update = () => {
    const now = Date.now();
    const diffMs = targetTime - now;
    const absMs = Math.abs(diffMs);

    const days = Math.floor(absMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((absMs / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((absMs / (1000 * 60)) % 60);
    const seconds = Math.floor((absMs / 1000) % 60);

    elDays.textContent = days;
    elHours.textContent = hours;
    elMinutes.textContent = minutes;
    elSeconds.textContent = seconds;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const targetStart = new Date(year, month - 1, day);
    const dayDiff = Math.round((targetStart - todayStart) / (1000 * 60 * 60 * 24));

    if (dayDiff > 0) {
      ddayEl.innerHTML = `효준 <span class="heart-inline">♥</span> 예린 결혼식이 <strong>${dayDiff}일</strong> 남았습니다`;
    } else if (dayDiff === 0) {
      ddayEl.innerHTML = `오늘은 효준 <span class="heart-inline">♥</span> 예린의 <strong>결혼식 날</strong>입니다`;
    } else {
      ddayEl.innerHTML = `효준 <span class="heart-inline">♥</span> 예린 결혼식이 <strong>${Math.abs(dayDiff)}일</strong> 지났습니다`;
    }
  };

  update();
  setInterval(update, 1000);
}

// 4. 화이트 에디토리얼 갤러리 팝업
function initGallery() {
  const images = Array.from(document.querySelectorAll("#galleryGrid img"));
  const modal = document.getElementById("lightboxModal");
  const modalImg = document.getElementById("lightboxImg");
  const counterEl = document.getElementById("lightboxCounter");
  const stage = document.getElementById("lightboxStage");
  let currentIndex = 0;

  const updateCounter = () => {
    counterEl.textContent = `${currentIndex + 1} / ${images.length}`;
  };

  const showImage = (idx, animate = true) => {
    currentIndex = (idx + images.length) % images.length;
    const nextSrc = images[currentIndex].src;
    updateCounter();

    if (!animate) {
      modalImg.src = nextSrc;
      return;
    }

    modalImg.classList.add("dissolving");
    setTimeout(() => {
      modalImg.src = nextSrc;
      modalImg.onload = () => modalImg.classList.remove("dissolving");
      if (modalImg.complete) modalImg.classList.remove("dissolving");
    }, 200);
  };

  const openLightbox = (idx) => {
    showImage(idx, false);
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  };

  const closeLightbox = () => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };

  images.forEach((img, idx) => {
    img.addEventListener("click", () => openLightbox(idx));
  });

  document.getElementById("lightboxPrev").addEventListener("click", (e) => {
    e.stopPropagation();
    showImage(currentIndex - 1, true);
  });

  document.getElementById("lightboxNext").addEventListener("click", (e) => {
    e.stopPropagation();
    showImage(currentIndex + 1, true);
  });

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeLightbox();
  });

  let touchStartX = 0;
  stage.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  stage.addEventListener("touchend", (e) => {
    const diffX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diffX) > 45) {
      if (diffX < 0) showImage(currentIndex + 1, true);
      else showImage(currentIndex - 1, true);
    }
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("show")) return;
    if (e.key === "ArrowLeft") showImage(currentIndex - 1, true);
    else if (e.key === "ArrowRight") showImage(currentIndex + 1, true);
    else if (e.key === "Escape") closeLightbox();
  });
}

function initAccordion() {
  document.querySelectorAll(".accordion-header").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.parentElement.classList.toggle("open");
    });
  });
}

function initCopyAndShare() {
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.dataset.copy, "계좌번호가 복사되었습니다.");
    });
  });

  document.getElementById("copyUrlBtn").addEventListener("click", () => {
    copyText(window.location.href, "청첩장 주소가 복사되었습니다.");
  });

  document.getElementById("kakaoShareBtn").addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title,
          text: "소중한 분들을 저희 결혼식에 초대합니다.",
          url: window.location.href,
        });
      } catch (err) {
        // 공유 취소 시 무시
      }
    } else {
      copyText(window.location.href, "링크가 복사되었습니다. 카카오톡에 붙여넣어 공유해 주세요.");
    }
  });
}

function copyText(text, message) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast(message));
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    showToast(message);
  }
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function initContactModal() {
  const modal = document.getElementById("contactModal");
  document.getElementById("openContactBtn").addEventListener("click", () => {
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  });
  const closeContact = () => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };
  document.getElementById("contactClose").addEventListener("click", closeContact);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeContact();
  });
}
