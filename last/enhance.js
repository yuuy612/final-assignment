/* ---------------------------------
   huama. portfolio — 2026
   enhance.js · 电影感动作层
   --------------------------------- */

(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  /* ---------------------------------
     1. 标题遮罩升起
     --------------------------------- */

  const maskTargets = Array.from(
    document.querySelectorAll(".about-title, .work-title, .contact-title")
  );

  if (maskTargets.length && !reduceMotion && "IntersectionObserver" in window) {
    const revealMasks = (targets) => targets.forEach((target) => target.classList.add("is-in"));
    const hosts = new Map();

    maskTargets.forEach((target) => {
      target.classList.add("mask");
      const host = target.closest("section") || target.parentElement;
      if (!host) return;
      if (!hosts.has(host)) hosts.set(host, []);
      hosts.get(host).push(target);
    });

    const maskObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealMasks(hosts.get(entry.target) || []);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.04, rootMargin: "-4% 0px -8% 0px" }
    );

    hosts.forEach((_, host) => maskObserver.observe(host));
  }

  /* ---------------------------------
     2. 作品封面视差
     --------------------------------- */

  const parallaxImages = Array.from(document.querySelectorAll(".project-media > img"));

  if (parallaxImages.length && !reduceMotion) {
    let ticking = false;

    const updateParallax = () => {
      ticking = false;
      const viewport = window.innerHeight;

      parallaxImages.forEach((image) => {
        const media = image.parentElement;
        if (!media) return;

        const rect = media.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewport + 120) return;

        const center = rect.top + rect.height / 2;
        const progress = (center - viewport / 2) / (viewport / 2 + rect.height / 2);
        const clamped = Math.max(-1, Math.min(1, progress));
        image.style.setProperty("--plx", `${(clamped * -16).toFixed(1)}px`);
      });
    };

    const requestParallax = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    };

    window.addEventListener("scroll", requestParallax, { passive: true });
    window.addEventListener("resize", requestParallax);
    updateParallax();
  }

  /* ---------------------------------
     3. 鼠标跟随光标（播放头）
     --------------------------------- */

  if (finePointer && !reduceMotion) {
    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<span class="cursor__label"></span>';
    document.body.appendChild(cursor);

    const label = cursor.querySelector(".cursor__label");
    const hasReducedData = Boolean(saveData);

    if (!hasReducedData) root.classList.add("has-cursor");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let cursorFrame = 0;
    let visible = false;

    const paintCursor = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      cursor.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        cursorFrame = window.requestAnimationFrame(paintCursor);
      } else {
        cursorFrame = 0;
      }
    };

    const requestCursor = () => {
      if (cursorFrame) return;
      cursorFrame = window.requestAnimationFrame(paintCursor);
    };

    document.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") return;
        targetX = event.clientX;
        targetY = event.clientY;

        if (!visible) {
          visible = true;
          cursor.classList.add("is-visible");
          if (hasReducedData) root.classList.add("has-cursor");
        }
        requestCursor();
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      visible = false;
      cursor.classList.remove("is-visible");
      root.classList.remove("has-cursor");
    });

    const clearState = () => {
      cursor.classList.remove("is-play", "is-link");
      if (label) label.textContent = "";
    };

    document.addEventListener("pointerover", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      clearState();

      const playZone = target.closest(".project-media");
      if (playZone) {
        cursor.classList.add("is-play");
        if (label) label.textContent = "PLAY";
        return;
      }

      if (target.closest("a, button, summary, [data-copy]")) {
        cursor.classList.add("is-link");
      }
    });
  }

  /* ---------------------------------
     4. 联系区聚光
     --------------------------------- */

  const contact = document.querySelector(".contact");

  if (contact && finePointer && !reduceMotion) {
    contact.addEventListener(
      "pointermove",
      (event) => {
        const rect = contact.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        contact.style.setProperty("--lx", `${x.toFixed(1)}%`);
        contact.style.setProperty("--ly", `${y.toFixed(1)}%`);
        contact.classList.add("is-glowing");
      },
      { passive: true }
    );

    contact.addEventListener("pointerleave", () => contact.classList.remove("is-glowing"));
  }

  /* ---------------------------------
     5. 放映厅
     --------------------------------- */

  const cinema = document.getElementById("theater");
  const cinemaVideo = document.getElementById("theater-video");
  const cinemaScrub = cinema?.querySelector("[data-cinema-scrub]");

  if (cinema && cinemaVideo && cinemaScrub) {
    const strips = {
      last: [1, 2, 3, 4, 5, 6].map((i) => `assets/filmstrip/last-${i}.jpg`),
      hive: [1, 2, 3, 4, 5, 6].map((i) => `assets/filmstrip/hive-${i}.jpg`),
    };

    const stripDim = cinema.querySelector("[data-cinema-strip]");
    const stripLit = cinema.querySelector("[data-cinema-strip-lit]");
    const clock = cinema.querySelector("[data-cinema-clock]");
    const durationLabel = cinema.querySelector("[data-cinema-dur]");
    const toggleBtn = cinema.querySelector("[data-cinema-toggle]");
    const muteBtn = cinema.querySelector("[data-cinema-mute]");
    const fullBtn = cinema.querySelector("[data-cinema-full]");
    const bigPlay = cinema.querySelector("[data-cinema-bigplay]");
    const codeLabel = cinema.querySelector(".cinema__code");

    let stripKey = "";
    let cinemaFrame = 0;

    const pad2 = (value) => String(Math.floor(value)).padStart(2, "0");

    const timecode = (seconds) => {
      const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
      return `${pad2(safe / 3600)}:${pad2((safe / 60) % 60)}:${pad2(safe % 60)}:${pad2((safe % 1) * 25)}`;
    };

    const clockTime = (seconds) => {
      const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
      return `${pad2(safe / 60)}:${pad2(safe % 60)}`;
    };

    const activeKey = () => {
      const source = cinemaVideo.currentSrc || cinemaVideo.getAttribute("src") || "";
      return source.includes("16b5f") ? "hive" : "last";
    };

    const buildStrip = (key) => {
      if (key === stripKey || !stripDim || !stripLit) return;
      stripKey = key;
      [stripDim, stripLit].forEach((host) => {
        host.textContent = "";
        strips[key].forEach((src) => {
          const img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.decoding = "async";
          host.appendChild(img);
        });
      });
    };

    const paintProgress = () => {
      const total = cinemaVideo.duration || 0;
      const current = cinemaVideo.currentTime || 0;
      const percent = total ? (current / total) * 100 : 0;

      cinemaScrub.style.setProperty("--p", `${percent.toFixed(3)}%`);
      cinemaScrub.setAttribute("aria-valuenow", String(Math.round(percent)));
      cinemaScrub.setAttribute("aria-valuetext", `${Math.round(percent)}%`);
      if (clock) clock.textContent = timecode(current);
    };

    const syncState = () => {
      const playing = !cinemaVideo.paused && !cinemaVideo.ended;
      cinema.classList.toggle("is-playing", playing);
      cinema.classList.toggle("is-muted", cinemaVideo.muted || cinemaVideo.volume === 0);
      if (toggleBtn) toggleBtn.setAttribute("aria-label", playing ? "暂停" : "播放");
      if (bigPlay) bigPlay.setAttribute("aria-label", playing ? "暂停" : "播放");
    };

    const tickCinema = () => {
      paintProgress();
      if (!cinemaVideo.paused) cinemaFrame = window.requestAnimationFrame(tickCinema);
    };

    const startTick = () => {
      window.cancelAnimationFrame(cinemaFrame);
      cinemaFrame = window.requestAnimationFrame(tickCinema);
    };

    cinemaVideo.addEventListener("loadedmetadata", () => {
      buildStrip(activeKey());
      if (codeLabel) {
        codeLabel.textContent = activeKey() === "hive" ? "REEL 02 · 25 FPS" : "REEL 01 · 25 FPS";
      }
      if (durationLabel) durationLabel.textContent = clockTime(cinemaVideo.duration);
      paintProgress();
    });

    cinemaVideo.addEventListener("play", () => {
      syncState();
      startTick();
    });

    cinemaVideo.addEventListener("pause", () => {
      syncState();
      window.cancelAnimationFrame(cinemaFrame);
      paintProgress();
    });

    cinemaVideo.addEventListener("timeupdate", paintProgress);
    cinemaVideo.addEventListener("seeked", paintProgress);

    const togglePlay = () => {
      if (cinemaVideo.paused) {
        cinemaVideo.play().catch(() => {});
      } else {
        cinemaVideo.pause();
      }
    };

    const seekToRatio = (clientX) => {
      const rect = cinemaScrub.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      if (Number.isFinite(cinemaVideo.duration) && cinemaVideo.duration > 0) {
        cinemaVideo.currentTime = ratio * cinemaVideo.duration;
        paintProgress();
      }
    };

    let scrubbing = false;

    cinemaScrub.addEventListener("pointerdown", (event) => {
      scrubbing = true;
      cinemaScrub.setPointerCapture?.(event.pointerId);
      seekToRatio(event.clientX);
    });

    cinemaScrub.addEventListener("pointermove", (event) => {
      if (scrubbing) seekToRatio(event.clientX);
    });

    const endScrub = (event) => {
      if (!scrubbing) return;
      scrubbing = false;
      try {
        cinemaScrub.releasePointerCapture?.(event.pointerId);
      } catch (error) {
        // 指针可能已释放
      }
    };

    cinemaScrub.addEventListener("pointerup", endScrub);
    cinemaScrub.addEventListener("pointercancel", endScrub);

    cinemaScrub.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 1 : 5;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        cinemaVideo.currentTime = Math.min(cinemaVideo.duration || 0, cinemaVideo.currentTime + step);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        cinemaVideo.currentTime = Math.max(0, cinemaVideo.currentTime - step);
      } else if (event.key === "Home") {
        event.preventDefault();
        cinemaVideo.currentTime = 0;
      } else if (event.key === "End") {
        event.preventDefault();
        cinemaVideo.currentTime = (cinemaVideo.duration || 0) - 0.1;
      }
    });

    toggleBtn?.addEventListener("click", togglePlay);
    bigPlay?.addEventListener("click", togglePlay);
    cinemaVideo.addEventListener("click", togglePlay);

    muteBtn?.addEventListener("click", () => {
      cinemaVideo.muted = !cinemaVideo.muted;
      syncState();
    });

    fullBtn?.addEventListener("click", () => {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        cinema.requestFullscreen?.().catch(() => {});
      }
    });

    cinema.addEventListener("keydown", (event) => {
      if (event.target instanceof HTMLButtonElement && event.key === " ") return;
      if (event.key === " ") {
        event.preventDefault();
        togglePlay();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        cinemaVideo.currentTime = Math.min(cinemaVideo.duration || 0, cinemaVideo.currentTime + 5);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        cinemaVideo.currentTime = Math.max(0, cinemaVideo.currentTime - 5);
      } else if (event.key.toLowerCase() === "m") {
        cinemaVideo.muted = !cinemaVideo.muted;
        syncState();
      } else if (event.key.toLowerCase() === "f") {
        fullBtn?.click();
      }
    });

    cinema.addEventListener("close", () => {
      window.cancelAnimationFrame(cinemaFrame);
      cinema.classList.remove("is-playing");
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    });

    cinemaVideo.addEventListener("emptied", () => {
      stripKey = "";
      cinemaScrub.style.setProperty("--p", "0%");
    });

    // 自绘控件可用后再隐藏原生控件
    window.requestAnimationFrame(() => {
      cinemaVideo.removeAttribute("controls");
      syncState();
      paintProgress();
    });

    /* 片尾卡：放完不留在最后一帧，给一个"为什么这么剪"的交代 */

    const endPanel = cinema.querySelector("[data-cinema-end]");
    const endTitle = cinema.querySelector("[data-cinema-end-title]");
    const endNote = cinema.querySelector("[data-cinema-end-note]");
    const endTime = cinema.querySelector("[data-cinema-end-time]");
    const endNextBtn = cinema.querySelector("[data-cinema-end-next]");
    const endNextLabel = cinema.querySelector("[data-cinema-end-next-label]");
    const endReplay = cinema.querySelector("[data-cinema-end-replay]");
    const endPoster = cinema.querySelector("[data-cinema-end-poster]");
    const endNextName = cinema.querySelector("[data-cinema-end-nextname]");

    const endCards = {
      last: {
        title: "最后一手",
        note: "40 秒只讲一件事：坐下、加注、亮牌。节奏跟着赌注上限走——$2 慢，$10 紧，$50 几乎不给你反应的时间。",
        next: "蜂巢",
        poster: "assets/posters/hive-ui.jpg",
      },
      hive: {
        title: "蜂巢",
        note: "三件最容易讲烂的事：串台、看不见、太贵。每一段都用面板上真实发生的动作交代，不靠旁白。",
        next: "最后一手",
        poster: "assets/posters/last-hand.jpg",
      },
    };

    const hideEnd = () => {
      if (!endPanel) return;
      endPanel.hidden = true;
      cinema.classList.remove("is-ended");
    };

    const showEnd = () => {
      if (!endPanel) return;
      const data = endCards[activeKey()] || endCards.last;
      if (endTitle) endTitle.textContent = data.title;
      if (endNote) endNote.textContent = data.note;
      if (endTime) endTime.textContent = clockTime(cinemaVideo.duration);
      if (endNextLabel) endNextLabel.textContent = `下一部 · ${data.next}`;
      if (endNextName) endNextName.textContent = data.next;
      if (endPoster && data.poster && endPoster.getAttribute("src") !== data.poster) {
        endPoster.src = data.poster;
      }
      endPanel.hidden = false;
      cinema.classList.add("is-ended");
    };

    cinemaVideo.addEventListener("ended", showEnd);
    cinemaVideo.addEventListener("play", hideEnd);
    cinemaVideo.addEventListener("emptied", hideEnd);
    cinemaVideo.addEventListener("seeked", () => {
      if (!cinemaVideo.ended) hideEnd();
    });

    endNextBtn?.addEventListener("click", () => {
      hideEnd();
      document.getElementById("theater-next")?.click();
    });

    endReplay?.addEventListener("click", () => {
      hideEnd();
      cinemaVideo.currentTime = 0;
      cinemaVideo.play().catch(() => {});
    });
  }

  /* ---------------------------------
     6. 作品索引 + 分镜堆叠（共享一套几何）
     --------------------------------- */

  const workIndex = document.querySelector(".work-index");
  const indexButtons = Array.from(document.querySelectorAll("[data-jump]"));
  const indexTrack = document.querySelector(".work-index__track");
  const projectWrap = document.querySelector(".projects");
  const projectCards = Array.from(document.querySelectorAll(".project"));
  const siteHeader = document.querySelector(".site-header");

  if (projectWrap && projectCards.length) {
    const STEP = 14; // 每层错开的像素
    const GAP = 20; // 索引条与卡片之间的呼吸位

    let tops = []; // 每张卡在文档里的“静态”顶点
    let cardH = 0;
    let headerH = 0;
    let indexH = 0;
    let canStack = false;
    let frame = 0;
    let headerScrolled = null;
    let headerTimer = 0;

    const barTop = () => headerH + indexH;
    const stickTop = () => headerH + indexH + GAP;

    const readHeader = () => {
      headerH = siteHeader ? siteHeader.offsetHeight : 76;
      indexH = workIndex ? workIndex.offsetHeight : 0;
      root.style.setProperty("--header-live", headerH + "px");
      root.style.setProperty("--reel-bar-h", indexH + "px");
    };

    /* 页头滚动后会变矮，吸附基准必须跟着变，否则索引条与页头之间会露一条缝 */
    const syncHeader = () => {
      const scrolled = window.scrollY > 18;
      if (scrolled === headerScrolled) return;
      headerScrolled = scrolled;
      window.clearTimeout(headerTimer);
      readHeader();
      // 高度是 0.45s 过渡，等它走完再取一次真实值
      headerTimer = window.setTimeout(readHeader, 520);
    };

    /*
      核心修正：被 sticky 吸附过的卡片，getBoundingClientRect().top 与 offsetTop
      都会跟着吸附偏移走，用它们算“文档坐标”会得到当前滚动位置，
      于是“点回上一张”变成原地不动。测量时临时解除吸附即可拿到真实坐标。
    */
    const measure = () => {
      projectWrap.style.removeProperty("--card-h");
      projectWrap.classList.add("is-measuring");

      const tallest = Math.max(...projectCards.map((card) => card.offsetHeight));

      canStack =
        window.innerWidth >= 1180 && tallest + 110 + indexH <= window.innerHeight;

      projectWrap.classList.toggle("can-stack", canStack);
      if (canStack) projectWrap.style.setProperty("--card-h", tallest + "px");

      cardH = tallest;
      tops = projectCards.map((card) =>
        Math.round(card.getBoundingClientRect().top + window.scrollY)
      );

      projectWrap.classList.remove("is-measuring");
    };

    const setActive = (active) => {
      indexButtons.forEach((button, i) => {
        const on = i === active;
        button.classList.toggle("is-active", on);
        if (on) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    };

    const syncIndex = () => {
      if (!tops.length) return;
      const y = window.scrollY;
      let active = 0;

      if (canStack) {
        // 新卡盖住旧卡过半时切换高亮，和画面同步
        for (let i = 0; i < tops.length - 1; i += 1) {
          const p = (y + stickTop() + i * STEP + cardH - tops[i + 1]) / cardH;
          if (p > 0.5) active = i + 1;
        }
      } else {
        const line = barTop() + 90;
        tops.forEach((top, i) => {
          if (top - y <= line) active = i;
        });
      }

      setActive(active);

      if (indexTrack) {
        const start = tops[0] - stickTop();
        const end = tops[tops.length - 1] + cardH - stickTop();
        const progress = end > start ? (y - start) / (end - start) : 0;
        indexTrack.style.setProperty(
          "--reel",
          Math.max(0.08, Math.min(1, progress)).toFixed(3)
        );
      }
    };

    const applyStack = () => {
      if (!tops.length) return;

      if (!canStack) {
        projectCards.forEach((card) => {
          card.style.removeProperty("--stack");
          card.style.removeProperty("--drift");
        });
        return;
      }

      const y = window.scrollY;
      projectCards.forEach((card, i) => {
        card.style.setProperty("--stack-index", String(i));

        const offset = stickTop() + i * STEP;

        // 钉住那段“静止期”里让封面缓慢漂移，避免画面完全冻住
        const pinned = Math.max(0, Math.min(1, (y + offset - tops[i]) / cardH));
        card.style.setProperty("--drift", ((0.5 - pinned) * 26).toFixed(1) + "px");

        const nextTop = tops[i + 1];
        if (nextTop == null) {
          card.style.setProperty("--stack", "0");
          return;
        }

        const raw = (y + offset + cardH - nextTop) / cardH;
        const p = Math.max(0, Math.min(1, raw));
        const eased = p * p * p * (p * (p * 6 - 15) + 10);
        card.style.setProperty("--stack", eased.toFixed(4));
      });
    };

    const update = () => {
      frame = 0;
      syncHeader();
      applyStack();
      syncIndex();
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    const remeasure = () => {
      measure();
      applyStack();
      syncIndex();
    };

    indexButtons.forEach((button, i) => {
      button.addEventListener("click", () => {
        if (!tops.length) measure();
        const card = projectCards[i];
        if (!card) return;

        // 叠片模式下目标就是“这张卡正好钉在自己的位置上”
        const target = canStack
          ? tops[i] - stickTop() - i * STEP
          : tops[i] - barTop() - 24;

        window.scrollTo({
          top: Math.max(0, target),
          behavior: reduceMotion ? "auto" : "smooth",
        });
        setActive(i);
      });
    });

    readHeader();
    headerScrolled = window.scrollY > 18;
    measure();
    applyStack();
    syncIndex();

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    window.addEventListener("orientationchange", remeasure);

    // 字体或图片落位后卡片高度会变，重新量一次
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(remeasure).catch(() => {});
    }
    window.setTimeout(remeasure, 1200);
  }

  /* ---------------------------------
     7. 环境音：一次性提示
     --------------------------------- */

  const soundToggle = document.getElementById("sound-toggle");

  if (soundToggle && finePointer && !reduceMotion) {
    const NUDGE_KEY = "huama.sound-nudge";
    let nudged = false;

    try {
      nudged = window.sessionStorage.getItem(NUDGE_KEY) === "1";
    } catch (error) {
      // 无痕模式下忽略
    }

    const clearNudge = () => soundToggle.classList.remove("is-nudge");

    if (!nudged) {
      const arm = () => {
        if (window.scrollY < 420) return;
        window.removeEventListener("scroll", arm);
        window.setTimeout(() => {
          if (soundToggle.getAttribute("aria-pressed") === "true") return;
          soundToggle.classList.add("is-nudge");
          try {
            window.sessionStorage.setItem(NUDGE_KEY, "1");
          } catch (error) {
            // 忽略
          }
          window.setTimeout(clearNudge, 7000);
        }, 1400);
      };

      window.addEventListener("scroll", arm, { passive: true });
      soundToggle.addEventListener("click", clearNudge);
    }
  }
})();
