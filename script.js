// =======================
// 🎵 MÚSICA
// =======================
const audio = document.getElementById("musica");
const musicBtn = document.getElementById("musicToggle");
let musicIniciado = false;

function actualizarUIaudio(reproduciendo) {
  if (!musicBtn) return;
  musicBtn.classList.toggle("is-playing", reproduciendo);
  musicBtn.classList.toggle("paused", !reproduciendo);
  musicBtn.setAttribute(
    "aria-label",
    reproduciendo ? "Pausar música" : "Reproducir música"
  );
}

function iniciarMusica() {
  if (musicIniciado || !audio) return;

  audio
    .play()
    .then(() => {
      musicIniciado = true;
      actualizarUIaudio(true);
    })
    .catch(() => {
      actualizarUIaudio(false);
    });
}

if (sessionStorage.getItem("playMusic") === "true") {
  iniciarMusica();
  sessionStorage.removeItem("playMusic");
}

document.addEventListener("click", iniciarMusica, { once: true });
document.addEventListener("touchstart", iniciarMusica, { once: true });
document.addEventListener("scroll", iniciarMusica, { once: true });

if (musicBtn && audio) {
  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          musicIniciado = true;
          actualizarUIaudio(true);
        })
        .catch(() => {});
    } else {
      audio.pause();
      actualizarUIaudio(false);
    }
  });
}

// =======================
// ✨ BARRA DE PROGRESO + PARALLAX SUAVE
// =======================
const scrollProgress = document.getElementById("scrollProgress");
const portada = document.querySelector(".foto-portada");
const portadaImgs = document.querySelectorAll(".foto-portada img");
const heroText = document.querySelector(".hero-text");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let ticking = false;

function onScrollUpdate() {
  const scrollY = window.scrollY || window.pageYOffset;

  if (scrollProgress) {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min((scrollY / maxScroll) * 100, 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  }

  if (!reduceMotion && portada && scrollY <= portada.offsetHeight) {
    const imgMove = scrollY * 0.14;
    portadaImgs.forEach((img) => {
      img.style.transform = `translate3d(0, ${imgMove}px, 0)`;
    });

    if (heroText) {
      heroText.style.transform = `translateX(-50%) translateY(${scrollY * 0.06}px)`;
    }
  }

  ticking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      window.requestAnimationFrame(onScrollUpdate);
      ticking = true;
    }
  },
  { passive: true }
);

onScrollUpdate();

// =======================
// ⏳ CUENTA REGRESIVA (SIEMPRE VISIBLE)
// =======================
// ⚠️ CAMBIÁ ESTA FECHA POR LA REAL CUANDO NECESITES
const targetDate = new Date("2027-01-16T22:00:00").getTime();

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const countdownReached = document.getElementById("countdownReached");

function dosDigitos(n) {
  return String(n).padStart(2, "0");
}

function updateCountdown() {
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const now = Date.now();
  const diff = targetDate - now;

  if (diff <= 0) {
    daysEl.textContent = "00";
    hoursEl.textContent = "00";
    minutesEl.textContent = "00";
    secondsEl.textContent = "00";
    if (countdownReached) countdownReached.classList.remove("oculto");
    return;
  }

  if (countdownReached) countdownReached.classList.add("oculto");

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  daysEl.textContent = dosDigitos(days);
  hoursEl.textContent = dosDigitos(hours);
  minutesEl.textContent = dosDigitos(minutes);
  secondsEl.textContent = dosDigitos(seconds);
}

updateCountdown();
setInterval(updateCountdown, 1000);

// =======================
// 🗺️ MAPA MODAL
// =======================
const mapaModal = document.getElementById("mapaModal");

function abrirMapa() {
  if (!mapaModal) return;
  mapaModal.classList.add("activo");
  mapaModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function cerrarMapa() {
  if (!mapaModal) return;
  mapaModal.classList.remove("activo");
  mapaModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    cerrarMapa();
    cerrarAlias();
  }
});

// =======================
// 🎞️ CARRUSELES (Swipe + Dots + Loop + Autoplay)
// =======================
function getVisibleItems(container) {
  return parseInt(container.dataset.desktopVisible || "1", 10);
}

function getMaxIndex(container) {
  const items = container.querySelectorAll(".carousel-item");
  return Math.max(0, items.length - getVisibleItems(container));
}

function syncDots(container, index) {
  container.querySelectorAll(".carousel-dot").forEach((dot, i) => {
    dot.classList.toggle("is-active", i === index);
  });
}

function goToSlide(container, rawIndex) {
  const track = container.querySelector(".carousel-track");
  const viewport = container.querySelector(".carousel-viewport");
  const items = container.querySelectorAll(".carousel-item");
  if (!track || !viewport || !items.length) return;

  const maxIndex = getMaxIndex(container);
  let index = rawIndex;
  if (index > maxIndex) index = 0;
  if (index < 0) index = maxIndex;

  const style = getComputedStyle(track);
  const gap = parseFloat(style.columnGap || style.gap || "0");
  const itemWidth = items[0].getBoundingClientRect().width;
  const maxTranslate = Math.max(0, track.scrollWidth - viewport.clientWidth);
  const offset = Math.min(index * (itemWidth + gap), maxTranslate);

  track.style.transform = `translate3d(-${offset}px, 0, 0)`;
  container.dataset.index = String(index);
  syncDots(container, index);
}

function slideCarousel(container, direction = 1) {
  const current = parseInt(container.dataset.index || "0", 10);
  goToSlide(container, current + direction);
}

function startAutoplay(container) {
  if (container._autoplayInterval) {
    clearInterval(container._autoplayInterval);
  }
  container._autoplayInterval = setInterval(() => {
    slideCarousel(container, 1);
  }, 3800);
}

function moveSlide(button, direction) {
  const container = button.closest(".carousel-container");
  if (!container) return;
  slideCarousel(container, direction);
  startAutoplay(container);
}

function buildCarouselDots(container) {
  const dotsWrap = container.querySelector(".carousel-dots");
  if (!dotsWrap) return;

  const maxIndex = getMaxIndex(container);
  dotsWrap.innerHTML = "";

  for (let i = 0; i <= maxIndex; i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot" + (i === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `Ver foto ${i + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(container, i);
      startAutoplay(container);
    });
    dotsWrap.appendChild(dot);
  }
}

document.querySelectorAll(".carousel-container").forEach((container) => {
  container.dataset.index = "0";
  buildCarouselDots(container);
  goToSlide(container, 0);
  startAutoplay(container);

  const viewport = container.querySelector(".carousel-viewport");
  if (viewport) {
    let startX = 0;
    let startY = 0;
    let touching = false;

    viewport.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        touching = true;
        clearInterval(container._autoplayInterval);
      },
      { passive: true }
    );

    viewport.addEventListener(
      "touchend",
      (e) => {
        if (!touching) return;
        touching = false;

        const diffX = e.changedTouches[0].clientX - startX;
        const diffY = e.changedTouches[0].clientY - startY;

        if (Math.abs(diffX) > 38 && Math.abs(diffX) > Math.abs(diffY)) {
          slideCarousel(container, diffX < 0 ? 1 : -1);
        }
        startAutoplay(container);
      },
      { passive: true }
    );
  }
});

window.addEventListener("resize", () => {
  document.querySelectorAll(".carousel-container").forEach((container) => {
    const current = parseInt(container.dataset.index || "0", 10);
    goToSlide(container, Math.min(current, getMaxIndex(container)));
  });
});

// =======================
// 👁️ REVEAL ON SCROLL
// =======================
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  const carousels = document.querySelectorAll(".carousel-container");
  const carouselObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("carousel-hidden");
          entry.target.classList.add("carousel-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  carousels.forEach((c) => carouselObserver.observe(c));
} else {
  revealElements.forEach((el) => el.classList.add("active"));
}

// =======================
// 📝 FORMULARIO DE ASISTENCIA (GOOGLE FORMS 100% FUNCIONAL)
// =======================
const cantidadSelect = document.getElementById("cantidadPersonas");
const cantidadHidden = document.getElementById("cantidadHidden");
const cantidadAlerta = document.getElementById("cantidadAlerta");
const form = document.getElementById("asistenciaForm");
const mensajeGracias = document.getElementById("mensajeGracias");
const iframeRespuesta = document.getElementById("hidden_iframe");
const botonEnviar = document.getElementById("enviarBtn");

function generarPersonasUI() {
  const container = document.getElementById("personasContainer");
  const extra = document.getElementById("personasExtra");
  if (!container || !extra || !cantidadSelect) return;

  const cantidad = parseInt(cantidadSelect.value, 10);
  container.innerHTML = "";
  extra.innerHTML = "";

  if (cantidadHidden) {
    cantidadHidden.value = cantidadSelect.value;
  }

  if (cantidadAlerta && cantidadSelect.value) {
    cantidadAlerta.classList.add("oculto");
  }

  if (!cantidad) {
    actualizarInvitadosHidden();
    return;
  }

  // Invitado 1 (primero)
  container.innerHTML = `
    <div class="campo persona">
      <label class="label">Invitado 1</label>
      <input type="text" placeholder="Nombre">
      <input type="text" placeholder="Apellido">
      <select class="restriccion">
        <option value="">Sin restricción</option>
        <option value="Vegetariana">Vegetariana</option>
        <option value="Vegana">Vegana</option>
        <option value="Sin TACC">Sin TACC</option>
        <option value="Sibo">Sibo</option>
        <option value="Otro">Otro</option>
      </select>
    </div>
  `;

  // Invitados 2 a 7 (debajo, en orden)
  for (let i = 2; i <= cantidad; i++) {
    extra.innerHTML += `
      <div class="asistencia-card invitado-extra">
        <div class="campo persona">
          <label class="label">Invitado ${i}</label>
          <input type="text" placeholder="Nombre">
          <input type="text" placeholder="Apellido">
          <select class="restriccion">
            <option value="">Sin restricción</option>
            <option value="Vegetariana">Vegetariana</option>
            <option value="Vegana">Vegana</option>
            <option value="Sin TACC">Sin TACC</option>
            <option value="Sibo">Sibo</option>
            <option value="Otro">Otro</option>
          </select>
        </div>
      </div>
    `;
  }

  actualizarInvitadosHidden();
}

function actualizarInvitadosHidden() {
  const personas = document.querySelectorAll(".persona");
  let texto = "";

  personas.forEach((p, i) => {
    const nombre = p.querySelector('input[placeholder="Nombre"]')?.value.trim() || "";
    const apellido = p.querySelector('input[placeholder="Apellido"]')?.value.trim() || "";
    const restriccion = p.querySelector(".restriccion")?.value || "Sin restricción";

    if (nombre || apellido) {
      texto += `Invitado ${i + 1}: ${nombre} ${apellido} – ${restriccion}\n`;
    }
  });

  const hidden = document.getElementById("datosFinales");
  if (hidden) hidden.value = texto;
}

cantidadSelect?.addEventListener("change", generarPersonasUI);

document.addEventListener("input", (e) => {
  if (e.target.closest("#personasContainer") || e.target.closest("#personasExtra")) {
    actualizarInvitadosHidden();
  }
});

document.addEventListener("change", (e) => {
  if (e.target.closest("#personasContainer") || e.target.closest("#personasExtra")) {
    actualizarInvitadosHidden();
  }
});

let formularioEnviado = false;
let confirmacionMostrada = false;

function mostrarGracias() {
  if (confirmacionMostrada) return;
  confirmacionMostrada = true;

  if (form) form.style.display = "none";
  if (botonEnviar) botonEnviar.style.display = "none";
  if (mensajeGracias) mensajeGracias.classList.remove("oculto");
}

if (form && mensajeGracias && iframeRespuesta) {
  form.addEventListener("submit", (e) => {
    const asisteRadio = form.querySelector('input[name="entry.1779840284"]:checked');
    const confirma = asisteRadio && asisteRadio.value === "Confirmo Asistencia";

    // Sincronizar siempre cantidad e invitados justo antes de enviar
    if (cantidadHidden && cantidadSelect) {
      cantidadHidden.value = cantidadSelect.value;
    }

    if (confirma && cantidadSelect && !cantidadSelect.value) {
      e.preventDefault();
      if (cantidadAlerta) cantidadAlerta.classList.remove("oculto");
      cantidadSelect.scrollIntoView({ behavior: "smooth", block: "center" });
      cantidadSelect.focus();
      return;
    }

    actualizarInvitadosHidden();
    formularioEnviado = true;
    confirmacionMostrada = false;

    if (botonEnviar) {
      botonEnviar.disabled = true;
      botonEnviar.textContent = "ENVIANDO...";
    }

    // Respaldo si algún navegador móvil demora en disparar load del iframe
    setTimeout(() => {
      if (formularioEnviado && !confirmacionMostrada) {
        formularioEnviado = false;
        mostrarGracias();
      }
    }, 2800);
  });

  iframeRespuesta.addEventListener("load", () => {
    if (!formularioEnviado) return;
    formularioEnviado = false;
    mostrarGracias();
  });
}

// Contador de caracteres
const mensaje = document.getElementById("mensaje");
const contador = document.getElementById("contador");

if (mensaje && contador) {
  const max = mensaje.maxLength;
  const actualizarContador = () => {
    const restantes = max - mensaje.value.length;
    contador.textContent = `${restantes} caracteres restantes`;
  };
  actualizarContador();
  mensaje.addEventListener("input", actualizarContador);
}

// =======================
// 🔓 FUNCIONES OPCIONALES (compatibilidad si se agregan después)
// =======================
function abrirAlbum() {
  document.getElementById("albumOverlay")?.classList.add("activo");
}

function cerrarAlbum() {
  document.getElementById("albumOverlay")?.classList.remove("activo");
}

function abrirAlias() {
  document.getElementById("aliasModal")?.classList.add("activo");
}

function cerrarAlias() {
  document.getElementById("aliasModal")?.classList.remove("activo");
}

async function copiarAlias() {
  const aliasEl = document.getElementById("textoAlias");
  const alias = aliasEl ? aliasEl.textContent.trim() : "";
  if (!alias) return;

  try {
    await navigator.clipboard.writeText(alias);
    const aviso = document.getElementById("aliasCopiado");
    if (aviso) {
      aviso.textContent = "¡Alias copiado! 🤍";
      aviso.style.opacity = "1";
      setTimeout(() => {
        aviso.style.opacity = "0";
      }, 2000);
    }
  } catch {
    // fallback silencioso
  }
}