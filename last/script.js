(() => {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");

  /* ---------------------------------
     Page intro
     --------------------------------- */

  const introKey = "huama.intro-seen";

  try {
    const introAlreadySeen = window.sessionStorage.getItem(introKey) === "1";
    const shouldShowIntro =
      !introAlreadySeen && !prefersReducedMotion.matches && !window.location.hash;

    if (shouldShowIntro) {
      const intro = document.createElement("div");
      intro.className = "intro";
      intro.setAttribute("aria-hidden", "true");
      intro.innerHTML = `
        <div class="intro__top">
          <span>HUAMA / DIGITAL MEDIA</span>
          <span>SHANGHAI → CHENGDU</span>
        </div>
        <div class="intro__center">
          <p class="intro__eyebrow">PORTFOLIO — 2026</p>
          <p class="intro__word">huama<span>.</span></p>
          <p class="intro__caption">影像 / 游戏 / 代码</p>
          <div class="intro__load"><span></span></div>
        </div>
        <div class="intro__bottom">
          <span>03 PROJECTS</span>
          <span class="intro__dots"><i></i><i></i><i></i></span>
          <span>ENTERING THE CUT</span>
        </div>
      `;
      document.body.appendChild(intro);
      root.classList.add("intro-active");

      const introTargets = Array.from(
        document.querySelectorAll("header, main, footer, .to-top, .sound-toggle")
      );
      introTargets.forEach((element) => {
        element.inert = true;
      });

      let introLeaving = false;
      let introExitTimer = 0;
      let introAutoTimer = 0;

      const leaveIntro = () => {
        if (introLeaving) return;
        introLeaving = true;
        window.clearTimeout(introAutoTimer);
        document.removeEventListener("keydown", skipIntro);
        root.classList.remove("intro-active");
        intro.classList.add("is-leaving");

        try {
          window.sessionStorage.setItem(introKey, "1");
        } catch (error) {
          // A private/restricted context still gets the intro, just no memory.
        }

        introExitTimer = window.setTimeout(() => {
          intro.remove();
          introTargets.forEach((element) => {
            element.inert = false;
          });
          introExitTimer = 0;
        }, 720);
      };

      const skipIntro = (event) => {
        if (event.type === "keydown" && !["Escape", "Enter", " ", "Tab"].includes(event.key)) return;
        if (event.type === "keydown") event.preventDefault();
        leaveIntro();
      };

      intro.addEventListener("pointerdown", skipIntro, { passive: true });
      document.addEventListener("keydown", skipIntro);
      introAutoTimer = window.setTimeout(leaveIntro, 850);
    }
  } catch (error) {
    root.classList.remove("intro-active");
  }

  const toTop = document.getElementById("to-top");
  const brand = document.querySelector(".brand");
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const sections = ["about", "work", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  /* ---------------------------------
     Live Shanghai time
     --------------------------------- */

  const clockEls = Array.from(document.querySelectorAll("[data-clock]"));
  const clockFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const updateClock = () => {
    const value = clockFormatter.format(new Date());
    clockEls.forEach((el) => {
      el.textContent = value;
    });
  };

  if (clockEls.length) {
    updateClock();
    window.setInterval(updateClock, 30000);
  }

  /* ---------------------------------
     Header state, progress and active nav
     --------------------------------- */

  let scrollFrame = 0;
  let toTopVisible = false;

  const setToTopVisible = (visible) => {
    if (!toTop || toTopVisible === visible) return;
    toTopVisible = visible;
    toTop.classList.toggle("is-visible", visible);

    if (visible) {
      toTop.removeAttribute("aria-hidden");
      toTop.tabIndex = 0;
    } else {
      if (document.activeElement === toTop) toTop.blur();
      toTop.setAttribute("aria-hidden", "true");
      toTop.tabIndex = -1;
    }
  };

  const updatePageState = () => {
    scrollFrame = 0;
    const scrollTop = window.scrollY;
    const viewport = window.innerHeight;

    header?.classList.toggle("is-scrolled", scrollTop > 18);
    setToTopVisible(scrollTop > viewport * 0.6);

    const scrollable = root.scrollHeight - viewport;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;
    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }

    const probe = scrollTop + viewport * 0.38;
    let activeId = "";
    let closestTop = -Infinity;

    sections.forEach((section) => {
      const top = section.offsetTop;
      if (top <= probe && top > closestTop) {
        closestTop = top;
        activeId = section.id;
      }
    });

    if (scrollable > 0 && scrollTop >= scrollable - 4) {
      activeId = "contact";
    }

    navLinks.forEach((link) => {
      const isActive = link.dataset.nav === activeId;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const requestPageUpdate = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updatePageState);
  };

  window.addEventListener("scroll", requestPageUpdate, { passive: true });
  window.addEventListener("resize", requestPageUpdate);
  window.addEventListener("load", requestPageUpdate);
  updatePageState();

  toTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: prefersReducedMotion.matches ? "auto" : "smooth",
    });
    brand?.focus({ preventScroll: true });
  });

  /* ---------------------------------
     Reveal content as it enters
     --------------------------------- */

  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-inview"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------
     Hero frame parallax
     --------------------------------- */

  const hero = document.querySelector(".hero");

  if (hero && finePointer.matches && !prefersReducedMotion.matches) {
    let heroFrame = 0;

    hero.addEventListener(
      "pointermove",
      (event) => {
        if (heroFrame) return;
        heroFrame = window.requestAnimationFrame(() => {
          const rect = hero.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          hero.style.setProperty("--px", x.toFixed(3));
          hero.style.setProperty("--py", y.toFixed(3));
          heroFrame = 0;
        });
      },
      { passive: true }
    );

    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--px", "0");
      hero.style.setProperty("--py", "0");
    });
  }

  /* ---------------------------------
     Interactive kinetic headings
     --------------------------------- */

  const kineticTargets = Array.from(document.querySelectorAll("[data-kinetic]"));
  const kineticResetHandlers = [];
  const kineticEnabled = finePointer.matches && !prefersReducedMotion.matches;

  const splitGraphemes =
    typeof Intl !== "undefined" && "Segmenter" in Intl
      ? (() => {
          const segmenter = new Intl.Segmenter("zh-CN", { granularity: "grapheme" });
          return (text) => Array.from(segmenter.segment(text), ({ segment }) => segment);
        })()
      : (text) => Array.from(text);

  if (kineticEnabled) {
    kineticTargets.forEach((target) => {
      if (target.dataset.kineticReady === "true") return;

      const accessibleText = target.textContent.replace(/\s+/g, " ").trim();
      const textWalker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      const textNodes = [];

      while (textWalker.nextNode()) textNodes.push(textWalker.currentNode);

      textNodes.forEach((node) => {
        if (!node.nodeValue || !node.nodeValue.trim()) return;

        const fragment = document.createDocumentFragment();
        splitGraphemes(node.nodeValue).forEach((grapheme) => {
          if (/^\s+$/.test(grapheme)) {
            fragment.append(document.createTextNode(grapheme));
            return;
          }

          const char = document.createElement("span");
          char.className = "char";
          char.textContent = grapheme;
          char.setAttribute("aria-hidden", "true");
          fragment.append(char);
        });

        node.parentNode.replaceChild(fragment, node);
      });

      target.classList.add("kinetic-type");
      if (accessibleText) target.setAttribute("aria-label", accessibleText);
      target.dataset.kineticReady = "true";

      const chars = Array.from(target.querySelectorAll(".char"));
      if (!chars.length) return;

      let centers = [];
      let frame = 0;
      let lastX = 0;
      let lastY = 0;
      let pointerInside = false;
      let radius = 64;

      const clearNear = () => {
        chars.forEach((char) => char.classList.remove("is-near"));
      };

      const reset = () => {
        pointerInside = false;
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        clearNear();
      };

      const measure = () => {
        const fontSize = Number.parseFloat(getComputedStyle(target).fontSize) || 64;
        radius = Math.max(46, Math.min(112, fontSize * 0.9));
        centers = chars.map((char) => {
          const rect = char.getBoundingClientRect();
          return {
            char,
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            isNear: false,
          };
        });
      };

      const paint = () => {
        frame = 0;
        if (!pointerInside) return;

        const radiusSquared = radius * radius;
        centers.forEach((entry) => {
          const dx = entry.x - lastX;
          const dy = entry.y - lastY;
          const isNear = dx * dx + dy * dy <= radiusSquared;

          if (entry.isNear === isNear) return;
          entry.isNear = isNear;
          entry.char.classList.toggle("is-near", isNear);
        });
      };

      const requestPaint = () => {
        if (frame) return;
        frame = window.requestAnimationFrame(paint);
      };

      target.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return;

        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }

        pointerInside = true;
        lastX = event.clientX;
        lastY = event.clientY;
        clearNear();
        measure();
        requestPaint();
      });

      target.addEventListener(
        "pointermove",
        (event) => {
          if (!pointerInside) return;
          lastX = event.clientX;
          lastY = event.clientY;
          requestPaint();
        },
        { passive: true }
      );

      target.addEventListener("pointerleave", reset);
      target.addEventListener("pointercancel", reset);
      kineticResetHandlers.push(reset);
    });

    window.addEventListener("resize", () => {
      kineticResetHandlers.forEach((reset) => reset());
    });
  }

  /* ---------------------------------
     Project hover previews + spotlight
     --------------------------------- */

  const previewEnabled =
    finePointer.matches &&
    !prefersReducedMotion.matches &&
    !(navigator.connection && navigator.connection.saveData);
  const previewControllers = [];

  document.querySelectorAll(".project-media").forEach((media) => {
    media.addEventListener(
      "pointermove",
      (event) => {
        const rect = media.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        media.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
        media.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
      },
      { passive: true }
    );

    const video = media.querySelector(".project-preview");
    if (!previewEnabled || !video) return;

    let hoverTimer = 0;
    let hovering = false;

    const clearPreviewTimer = () => {
      if (!hoverTimer) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = 0;
    };

    const stopPreview = () => {
      hovering = false;
      clearPreviewTimer();
      video.pause();
      media.classList.remove("is-playing");
    };

    media.addEventListener("pointerenter", () => {
      hovering = true;
      clearPreviewTimer();
      hoverTimer = window.setTimeout(() => {
        hoverTimer = 0;
        if (!hovering) return;
        const playAttempt = video.play();
        if (playAttempt && typeof playAttempt.catch === "function") {
          playAttempt.catch(() => {
            media.classList.remove("is-playing");
          });
        }
      }, 360);
    });

    media.addEventListener("pointerleave", stopPreview);
    video.addEventListener("playing", () => {
      if (hovering) media.classList.add("is-playing");
    });
    video.addEventListener("pause", () => {
      media.classList.remove("is-playing");
    });

    previewControllers.push(stopPreview);
  });

  const stopAllPreviews = () => {
    previewControllers.forEach((stop) => stop());
  };

  /* ---------------------------------
     Copy contact details
     --------------------------------- */

  const toast = document.getElementById("toast");
  let toastTimer = 0;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  };

  const fallbackCopy = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    textarea.remove();
    return copied;
  };

  document.querySelectorAll("[data-copy]").forEach((button) => {
    let resetTimer = 0;
    button.addEventListener("click", async () => {
      const text = button.getAttribute("data-copy") || "";
      if (!text) return;

      let copied = false;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          copied = true;
        } else {
          copied = fallbackCopy(text);
        }
      } catch (error) {
        copied = fallbackCopy(text);
      }

      if (!copied) {
        showToast("复制失败，请手动选择内容");
        return;
      }

      const label = button.querySelector("span");
      const originalLabel = label ? label.textContent : "";
      button.classList.add("is-copied");
      if (label) label.textContent = "已复制";
      showToast("已复制到剪贴板");

      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        button.classList.remove("is-copied");
        if (label) label.textContent = originalLabel;
      }, 1800);
    });
  });

  /* ---------------------------------
     Optional ambient sound
     --------------------------------- */

  const soundToggle = document.getElementById("sound-toggle");
  const soundState = document.getElementById("sound-state");
  const ambientAudio = document.getElementById("ambient-audio");

  if (soundToggle && ambientAudio) {
    const AMBIENT_VOLUME = 0.85;
    let ambientEnabled = false;
    let ambientFadeTimer = 0;
    let ambientPlayToken = 0;

    ambientAudio.volume = 0;
    soundToggle.dataset.ready = "true";
    soundToggle.removeAttribute("aria-hidden");

    const ambientCanPlay = () => !document.hidden && !document.querySelector("dialog[open]");

    const updateSoundUi = () => {
      soundToggle.classList.toggle("is-playing", ambientEnabled);
      soundToggle.setAttribute("aria-pressed", String(ambientEnabled));
      soundToggle.setAttribute(
        "aria-label",
        ambientEnabled ? "环境音 ON，点击关闭背景音" : "环境音 OFF，点击开启背景音"
      );
      if (soundState) soundState.textContent = ambientEnabled ? "ON" : "OFF";
    };

    const fadeAmbientTo = (target, duration, onDone) => {
      window.clearInterval(ambientFadeTimer);
      const from = ambientAudio.volume;
      const to = Math.min(1, Math.max(0, target));
      const started = performance.now();

      ambientFadeTimer = window.setInterval(() => {
        const progress = Math.min(1, (performance.now() - started) / Math.max(1, duration));
        const eased = 1 - Math.pow(1 - progress, 3);
        ambientAudio.volume = Math.min(1, Math.max(0, from + (to - from) * eased));

        if (progress >= 1) {
          window.clearInterval(ambientFadeTimer);
          ambientFadeTimer = 0;
          if (onDone) onDone();
        }
      }, 30);
    };

    const pauseAmbient = () => {
      const token = ++ambientPlayToken;

      if (ambientAudio.paused) {
        ambientAudio.volume = 0;
        return;
      }

      fadeAmbientTo(0, 240, () => {
        if (token !== ambientPlayToken) return;
        if (!ambientEnabled || !ambientCanPlay()) ambientAudio.pause();
      });
    };

    const playAmbient = () => {
      if (!ambientEnabled || !ambientCanPlay()) return;

      const token = ++ambientPlayToken;
      if (!ambientAudio.paused) {
        fadeAmbientTo(AMBIENT_VOLUME, 650);
        return;
      }

      ambientAudio.volume = 0;
      const attempt = ambientAudio.play();

      if (attempt && typeof attempt.then === "function") {
        attempt
          .then(() => {
            if (token !== ambientPlayToken) return;
            if (!ambientEnabled || !ambientCanPlay()) {
              ambientAudio.pause();
              return;
            }
            fadeAmbientTo(AMBIENT_VOLUME, 1100);
          })
          .catch(() => {
            if (token !== ambientPlayToken) return;
            ambientEnabled = false;
            updateSoundUi();
            showToast("环境音加载失败，请稍后再试");
          });
      }
    };

    const syncAmbient = () => {
      if (!ambientEnabled) {
        pauseAmbient();
        return;
      }

      if (ambientCanPlay()) playAmbient();
      else pauseAmbient();
    };

    soundToggle.addEventListener("click", () => {
      ambientEnabled = !ambientEnabled;
      updateSoundUi();

      if (ambientEnabled) {
        syncAmbient();
      } else {
        pauseAmbient();
      }
    });

    ambientAudio.addEventListener("error", () => {
      if (!ambientEnabled) return;
      ambientEnabled = false;
      updateSoundUi();
      showToast("环境音加载失败，请稍后再试");
    });

    document.addEventListener("visibilitychange", syncAmbient);

    if ("MutationObserver" in window) {
      const dialogObserver = new MutationObserver(syncAmbient);
      document.querySelectorAll("dialog").forEach((dialog) => {
        dialogObserver.observe(dialog, { attributes: true, attributeFilter: ["open"] });
      });
    }

    updateSoundUi();
  }

  /* ---------------------------------
     Video theater
     --------------------------------- */

  const theater = document.getElementById("theater");
  const theaterVideo = document.getElementById("theater-video");
  const theaterTitle = document.getElementById("theater-title");
  const theaterCategory = document.getElementById("theater-category");
  const theaterKicker = document.getElementById("theater-kicker");
  const theaterClose = document.getElementById("theater-close");
  const theaterNext = document.getElementById("theater-next");
  const theaterNextLabel = theaterNext?.querySelector(".theater__next-label");

  const projects = [
    {
      title: "最后一手",
      en: "THE LAST HAND",
      category: "叙事卡牌游戏 / 00:40",
      file: "a96ad355dae5e2a5f6372b601ccc46d0.mp4",
      poster: "assets/posters/last-hand.jpg",
    },
    {
      title: "蜂巢",
      en: "HIVE",
      category: "AI 多智能体协作工具 / 00:36",
      file: "16b5f3142b47c6de63bca6cb53125b80.mp4",
      poster: "assets/posters/hive-ui.jpg",
    },
  ];

  if (
    theater &&
    theaterVideo &&
    theaterTitle &&
    theaterCategory &&
    theaterKicker &&
    theaterClose &&
    theaterNext &&
    typeof theater.showModal === "function"
  ) {
    let activeProject = 0;
    let opener = null;

    const setProject = (index) => {
      activeProject = index;
      const project = projects[index];
      const nextProject = projects[(index + 1) % projects.length];

      theaterKicker.textContent = `NOW PLAYING / PROJECT 0${index + 1}`;
      theaterCategory.textContent = project.category;
      theaterTitle.textContent = project.title;
      theaterVideo.setAttribute("aria-label", `正在播放：${project.title}`);
      theaterVideo.poster = project.poster;
      theaterVideo.src = project.file;
      theaterVideo.load();

      if (theaterNextLabel) {
        theaterNextLabel.textContent = "下个作品";
      }
      theaterNext.setAttribute("aria-label", `播放下一个作品：${nextProject.title}`);

      stopAllPreviews();
      const playAttempt = theaterVideo.play();
      if (playAttempt && typeof playAttempt.catch === "function") {
        playAttempt.catch(() => {
          // Native controls remain available when autoplay is blocked.
        });
      }
    };

    const openTheater = (index, trigger) => {
      if (!theater.open) {
        opener = trigger || document.activeElement;
        theater.showModal();
        document.body.classList.add("is-locked");
      }

      setProject(index);
      theaterClose.focus({ preventScroll: true });
    };

    document.querySelectorAll("[data-play]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openTheater(Number(trigger.getAttribute("data-play")) || 0, trigger);
      });
    });

    theaterClose.addEventListener("click", () => {
      theater.close();
    });

    theaterNext.addEventListener("click", () => {
      setProject((activeProject + 1) % projects.length);
      theaterClose.focus({ preventScroll: true });
    });

    theater.addEventListener("click", (event) => {
      if (event.target !== theater) return;
      const rect = theater.getBoundingClientRect();
      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (outside) theater.close();
    });

    theater.addEventListener("close", () => {
      theaterVideo.pause();
      theaterVideo.removeAttribute("src");
      theaterVideo.removeAttribute("poster");
      theaterVideo.load();
      document.body.classList.remove("is-locked");

      if (opener && typeof opener.focus === "function") {
        opener.focus({ preventScroll: true });
      }
      opener = null;
    });
  }

  /* ---------------------------------
     Playable arcade
     --------------------------------- */

  const arcade = document.getElementById("arcade");
  const arcadeFrame = document.getElementById("arcade-frame");
  const arcadeClose = document.getElementById("arcade-close");

  if (
    arcade &&
    arcadeFrame &&
    arcadeClose &&
    typeof arcade.showModal === "function"
  ) {
    const gameSrc = arcadeFrame.dataset.src || "games/climb100/index.html?desktop=1";
    const gameStorageKeys = [
      "climb100.bestFloor",
      "climb100.bestScore",
      "climb100.endlessBestFloor",
      "climb100.endlessBestScore",
      "climb100.sound",
      "climb100.mode",
    ];
    let arcadeOpener = null;
    let focusFrameTimer = 0;

    const buildGameSrc = () => {
      try {
        const url = new URL(gameSrc, document.baseURI);
        gameStorageKeys.forEach((key) => {
          try {
            const value = window.localStorage.getItem(key);
            if (value !== null) url.searchParams.set(key, value);
          } catch (error) {
            // Storage may be unavailable in private or restricted contexts.
          }
        });
        return url.href;
      } catch (error) {
        return gameSrc;
      }
    };

    const focusGame = () => {
      arcadeFrame.focus({ preventScroll: true });
      try {
        arcadeFrame.contentWindow?.focus();
      } catch (error) {
        // Some file:// origins restrict cross-document focus.
      }
    };

    const openArcade = (trigger) => {
      if (!arcade.open) {
        arcadeOpener = trigger || document.activeElement;
        arcade.classList.remove("is-loaded");
        arcade.showModal();
        document.body.classList.add("is-locked");
        stopAllPreviews();
        arcadeFrame.src = buildGameSrc();
      } else if (!arcadeFrame.getAttribute("src")) {
        arcade.classList.remove("is-loaded");
        arcadeFrame.src = buildGameSrc();
      }

      focusGame();
      window.clearTimeout(focusFrameTimer);
      focusFrameTimer = window.setTimeout(focusGame, 100);
    };

    arcadeFrame.addEventListener("load", () => {
      if (!arcade.open || !arcadeFrame.getAttribute("src")) return;
      arcade.classList.add("is-loaded");
      focusGame();
    });

    document.querySelectorAll("[data-game-play]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openArcade(trigger);
      });
    });

    arcadeClose.addEventListener("click", () => {
      arcade.close();
    });

    window.addEventListener("message", (event) => {
      if (event.source !== arcadeFrame.contentWindow) return;
      const message = event.data;
      if (!message || message.type !== "climb100:store") return;
      if (!gameStorageKeys.includes(message.key)) return;
      if (!["string", "number", "boolean"].includes(typeof message.value)) return;

      try {
        window.localStorage.setItem(message.key, String(message.value));
      } catch (error) {
        // The game still works when persistence is unavailable.
      }
    });

    arcade.addEventListener("close", () => {
      window.clearTimeout(focusFrameTimer);
      arcade.classList.remove("is-loaded");
      arcadeFrame.src = "about:blank";
      document.body.classList.remove("is-locked");

      if (arcadeOpener && typeof arcadeOpener.focus === "function") {
        arcadeOpener.focus({ preventScroll: true });
      }
      arcadeOpener = null;
    });
  }
})();
