(function () {
  const translations = window.siteTranslations || {};
  const fallbackLanguage = "es";
  const supportedLanguages = Object.keys(translations);

  const html = document.documentElement;
  const languageButtons = document.querySelectorAll(".lang-flag[data-lang]");
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = document.querySelectorAll(".nav-links a");
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const cookieBanner = document.getElementById("cookie-banner");
  const acceptCookiesBtn = document.getElementById("accept-cookies");
  const rejectCookiesBtn = document.getElementById("reject-cookies");
  const cookiePolicySection = document.getElementById("cookies-policy");
  const cookiePolicyLinks = document.querySelectorAll("[data-cookie-policy-link]");
  const closeCookiePolicyBtn = document.getElementById("close-cookie-policy");
  const galleryImages = document.querySelectorAll(".gallery-item img");
  const galleryModal = document.getElementById("gallery-modal");
  const galleryModalImage = document.getElementById("gallery-modal-image");
  const closeGalleryModalBtn = document.getElementById("close-gallery-modal");
  const awardsModal = document.getElementById("awards-modal");
  const closeAwardsModalBtn = document.getElementById("close-awards-modal");
  const yearElement = document.getElementById("current-year");
  const metaDescription = document.getElementById("meta-description");
  const carousels = document.querySelectorAll(".js-carousel");

  let currentLanguage = fallbackLanguage;

  function getText(lang, key) {
    return translations[lang]?.[key] ?? translations[fallbackLanguage]?.[key] ?? "";
  }

  function applyTranslations(lang) {
    currentLanguage = supportedLanguages.includes(lang) ? lang : fallbackLanguage;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      element.textContent = getText(currentLanguage, key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const key = element.getAttribute("data-i18n-placeholder");
      element.setAttribute("placeholder", getText(currentLanguage, key));
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
      const key = element.getAttribute("data-i18n-alt");
      element.setAttribute("alt", getText(currentLanguage, key));
    });

    document.title = getText(currentLanguage, "page_title");
    html.lang = currentLanguage;
    if (metaDescription) {
      metaDescription.setAttribute("content", getText(currentLanguage, "meta_description"));
    }
    updateLanguageButtons();
    updateMenuAriaLabel();
    safeSetLocalStorage("site_language", currentLanguage);
  }

  function updateLanguageButtons() {
    if (!languageButtons.length) {
      return;
    }

    languageButtons.forEach((button) => {
      const isActive = button.getAttribute("data-lang") === currentLanguage;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function safeGetLocalStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function safeSetLocalStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // Ignore storage errors.
    }
  }

  function isMenuOpen() {
    return siteNav ? siteNav.classList.contains("is-open") : false;
  }

  function updateMenuAriaLabel() {
    if (!menuToggle) {
      return;
    }
    const key = isMenuOpen() ? "menu_close" : "menu_open";
    menuToggle.setAttribute("aria-label", getText(currentLanguage, key));
  }

  function setMenuState(shouldOpen) {
    if (!siteNav || !menuToggle) {
      return;
    }
    siteNav.classList.toggle("is-open", shouldOpen);
    menuToggle.setAttribute("aria-expanded", String(shouldOpen));
    document.body.classList.toggle("menu-open", shouldOpen);
    updateMenuAriaLabel();
  }

  function initLanguage() {
    const saved = safeGetLocalStorage("site_language");
    const browserLanguage = (navigator.language || fallbackLanguage).toLowerCase().startsWith("en")
      ? "en"
      : fallbackLanguage;
    const initialLanguage = supportedLanguages.includes(saved) ? saved : browserLanguage;
    applyTranslations(initialLanguage);
  }

  function initMenu() {
    if (!menuToggle || !siteNav) {
      return;
    }

    menuToggle.addEventListener("click", () => {
      setMenuState(!isMenuOpen());
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMenuState(false);
      });
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) {
        setMenuState(false);
      }
    });
  }

  function initLanguageSelect() {
    if (!languageButtons.length) {
      return;
    }

    languageButtons.forEach((button) => {
      button.addEventListener("click", () => {
        applyTranslations(button.getAttribute("data-lang"));
      });
    });
  }

  function initContactForm() {
    if (!form || !formStatus) {
      return;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        formStatus.textContent = getText(currentLanguage, "form_error");
        return;
      }

      form.reset();
      formStatus.textContent = getText(currentLanguage, "form_success");
    });
  }

  function initCarousels() {
    if (!carousels.length) {
      return;
    }

    carousels.forEach((carousel) => {
      const slides = carousel.querySelectorAll(".carousel-slide");
      const dots = carousel.querySelectorAll(".carousel-dot");
      const prevButton = carousel.querySelector("[data-carousel-prev]");
      const nextButton = carousel.querySelector("[data-carousel-next]");

      if (!slides.length) {
        return;
      }

      let currentIndex = Array.from(slides).findIndex((slide) => slide.classList.contains("is-active"));
      if (currentIndex < 0) {
        currentIndex = 0;
      }
      let autoplayId = null;

      function setSlide(index) {
        const normalizedIndex = (index + slides.length) % slides.length;
        currentIndex = normalizedIndex;

        slides.forEach((slide, slideIndex) => {
          slide.classList.toggle("is-active", slideIndex === normalizedIndex);
        });

        dots.forEach((dot, dotIndex) => {
          dot.classList.toggle("is-active", dotIndex === normalizedIndex);
        });
      }

      function nextSlide() {
        setSlide(currentIndex + 1);
      }

      function prevSlide() {
        setSlide(currentIndex - 1);
      }

      function stopAutoplay() {
        if (autoplayId) {
          clearInterval(autoplayId);
          autoplayId = null;
        }
      }

      function startAutoplay() {
        if (slides.length < 2) {
          return;
        }
        stopAutoplay();
        autoplayId = setInterval(nextSlide, 5000);
      }

      if (prevButton) {
        prevButton.addEventListener("click", () => {
          prevSlide();
          startAutoplay();
        });
      }

      if (nextButton) {
        nextButton.addEventListener("click", () => {
          nextSlide();
          startAutoplay();
        });
      }

      dots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
          setSlide(index);
          startAutoplay();
        });
      });

      carousel.addEventListener("mouseenter", stopAutoplay);
      carousel.addEventListener("mouseleave", startAutoplay);
      carousel.addEventListener("focusin", stopAutoplay);
      carousel.addEventListener("focusout", startAutoplay);

      setSlide(currentIndex);
      startAutoplay();
    });
  }

  function updateModalBodyState() {
    const awardsModalOpen = awardsModal && !awardsModal.classList.contains("is-hidden");
    const cookieModalOpen = cookiePolicySection && !cookiePolicySection.classList.contains("is-hidden");
    const galleryModalOpen = galleryModal && !galleryModal.classList.contains("is-hidden");
    document.body.classList.toggle("modal-open", Boolean(awardsModalOpen || cookieModalOpen || galleryModalOpen));
  }

  function hideCookieBanner() {
    if (!cookieBanner) {
      return;
    }
    cookieBanner.classList.add("is-hidden");
  }

  function showCookieBanner() {
    if (!cookieBanner) {
      return;
    }
    cookieBanner.classList.remove("is-hidden");
  }

  function showCookiePolicy() {
    if (!cookiePolicySection) {
      return;
    }
    cookiePolicySection.hidden = false;
    cookiePolicySection.classList.remove("is-hidden");
    updateModalBodyState();
  }

  function hideCookiePolicy() {
    if (!cookiePolicySection) {
      return;
    }
    cookiePolicySection.classList.add("is-hidden");
    cookiePolicySection.hidden = true;
    updateModalBodyState();
  }

  function showGalleryModal(imageElement) {
    if (!galleryModal || !galleryModalImage || !imageElement) {
      return;
    }
    galleryModalImage.src = imageElement.src;
    galleryModalImage.alt = imageElement.alt || "";
    galleryModal.hidden = false;
    galleryModal.classList.remove("is-hidden");
    updateModalBodyState();
  }

  function hideGalleryModal() {
    if (!galleryModal || !galleryModalImage) {
      return;
    }
    galleryModal.classList.add("is-hidden");
    galleryModal.hidden = true;
    galleryModalImage.src = "";
    galleryModalImage.alt = "";
    updateModalBodyState();
  }

  function showAwardsModal() {
    if (!awardsModal) {
      return;
    }
    awardsModal.hidden = false;
    awardsModal.classList.remove("is-hidden");
    updateModalBodyState();
  }

  function hideAwardsModal() {
    if (!awardsModal) {
      return;
    }
    awardsModal.classList.add("is-hidden");
    awardsModal.hidden = true;
    updateModalBodyState();
  }

  function initAwardsModal() {
    if (!awardsModal) {
      return;
    }

    showAwardsModal();

    if (closeAwardsModalBtn) {
      closeAwardsModalBtn.addEventListener("click", () => {
        hideAwardsModal();
      });
    }

    awardsModal.addEventListener("click", (event) => {
      if (event.target === awardsModal) {
        hideAwardsModal();
      }
    });
  }

  function initGalleryModal() {
    if (!galleryModal || !galleryImages.length) {
      return;
    }

    galleryImages.forEach((imageElement) => {
      imageElement.addEventListener("click", () => {
        showGalleryModal(imageElement);
      });
    });

    if (closeGalleryModalBtn) {
      closeGalleryModalBtn.addEventListener("click", () => {
        hideGalleryModal();
      });
    }

    galleryModal.addEventListener("click", (event) => {
      if (event.target === galleryModal) {
        hideGalleryModal();
      }
    });
  }

  function initCookiePolicyLinks() {
    if (!cookiePolicySection || !cookiePolicyLinks.length) {
      return;
    }

    cookiePolicyLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showCookiePolicy();
      });
    });

    if (closeCookiePolicyBtn) {
      closeCookiePolicyBtn.addEventListener("click", () => {
        hideCookiePolicy();
      });
    }

    cookiePolicySection.addEventListener("click", (event) => {
      if (event.target === cookiePolicySection) {
        hideCookiePolicy();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") {
        return;
      }

      if (awardsModal && !awardsModal.classList.contains("is-hidden")) {
        hideAwardsModal();
        return;
      }

      if (galleryModal && !galleryModal.classList.contains("is-hidden")) {
        hideGalleryModal();
        return;
      }

      if (!cookiePolicySection.classList.contains("is-hidden")) {
        hideCookiePolicy();
      }
    });
  }

  function initCookieConsent() {
    if (!cookieBanner || !acceptCookiesBtn || !rejectCookiesBtn) {
      return;
    }

    const consent = safeGetLocalStorage("cookie_consent");
    if (!consent) {
      showCookieBanner();
      showCookiePolicy();
    }

    acceptCookiesBtn.addEventListener("click", () => {
      safeSetLocalStorage("cookie_consent", "all");
      hideCookieBanner();
      hideCookiePolicy();
    });

    rejectCookiesBtn.addEventListener("click", () => {
      safeSetLocalStorage("cookie_consent", "necessary");
      hideCookieBanner();
      hideCookiePolicy();
    });
  }

  function initYear() {
    if (!yearElement) {
      return;
    }
    yearElement.textContent = String(new Date().getFullYear());
  }

  initYear();
  initLanguage();
  initLanguageSelect();
  initMenu();
  initCarousels();
  initGalleryModal();
  initAwardsModal();
  initContactForm();
  initCookiePolicyLinks();
  initCookieConsent();
})();
