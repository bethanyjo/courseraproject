const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

if (menuToggle && primaryNavigation) {
  const setMenuOpen = (isOpen) => {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    primaryNavigation.classList.toggle("is-open", isOpen);
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  primaryNavigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  document.documentElement.classList.add("menu-ready");
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const link = event.target.closest('a[href^="#"]');
  if (!link || !link.hash) {
    return;
  }

  const target = document.getElementById(link.hash.slice(1));
  if (!target) {
    return;
  }

  event.preventDefault();
  if (window.location.hash !== link.hash) {
    window.history.pushState(null, "", link.hash);
  }
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });
});

function filterProjects(category) {
  const projects = Array.from(document.querySelectorAll(".project-card"));
  const status = document.querySelector("#project-filter-status");
  let visibleCount = 0;

  projects.forEach((project) => {
    const isVisible = category === "all" || project.dataset.category === category;
    project.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
    }
  });

  if (status) {
    status.textContent = `Showing ${visibleCount} of ${projects.length} projects.`;
  }
}

const projectFilter = document.querySelector("#project-filter");
if (projectFilter) {
  projectFilter.addEventListener("change", () => {
    filterProjects(projectFilter.value);
  });
}

const lightbox = document.querySelector("#image-lightbox");
const lightboxImage = document.querySelector("#lightbox-image");

if (lightbox && lightboxImage && typeof lightbox.showModal === "function") {
  document.querySelectorAll(".project-image-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      const projectImage = link.querySelector("img");
      if (!projectImage) {
        return;
      }

      event.preventDefault();
      lightboxImage.src = projectImage.currentSrc || projectImage.src;
      lightboxImage.alt = projectImage.alt;
      lightbox.showModal();
    });
  });

  const closeButton = lightbox.querySelector(".lightbox-close");
  if (closeButton) {
    closeButton.addEventListener("click", () => lightbox.close());
  }

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });
}

const contactForm = document.querySelector("#contact-form");
if (contactForm instanceof HTMLFormElement) {
  const fields = Array.from(contactForm.querySelectorAll("input, textarea"));
  const formStatus = document.querySelector("#form-status");
  const touchedFields = new WeakSet();

  const validateField = (field) => {
    const feedback = document.querySelector(`#${field.id}-feedback`);
    let message = "";

    if (field.validity.valueMissing) {
      message = "This field is required.";
    } else if (field.validity.typeMismatch && field.type === "email") {
      message = "Enter a valid email address.";
    }

    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }

    if (feedback) {
      feedback.textContent = message;
    }

    return message === "";
  };

  fields.forEach((field) => {
    field.addEventListener("blur", () => {
      touchedFields.add(field);
      validateField(field);
    });

    field.addEventListener("input", () => {
      if (touchedFields.has(field)) {
        validateField(field);
      }
      if (formStatus) {
        formStatus.textContent = "";
      }
    });

    field.addEventListener("invalid", () => {
      touchedFields.add(field);
      validateField(field);
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const isValid = fields.map(validateField).every(Boolean);

    if (isValid && formStatus) {
      formStatus.textContent =
        "Your message passes validation. This demo form is not connected to a submission service.";
    }
  });
}
