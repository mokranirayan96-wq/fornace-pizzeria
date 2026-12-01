/* Fornace · comportamiento de la web: menú, aparición al hacer scroll,
   escena de la espada, barra de progreso y transición entre páginas */
(function () {
  var d = document;
  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var anima = d.documentElement.classList.contains("anima");

  /* ---------- Menú móvil (hamburguesa) ---------- */
  var boton = d.querySelector(".menu-boton");
  var menu = d.getElementById("menu");
  if (boton && menu) {
    boton.addEventListener("click", function () {
      var abierto = menu.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", abierto);
      boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });
  }

  /* ---------- Submenú desplegable ---------- */
  var subBotones = d.querySelectorAll(".menu__sub-boton");
  subBotones.forEach(function (b) {
    b.addEventListener("click", function () {
      var grupo = b.parentElement;
      var abierto = grupo.classList.toggle("abierto");
      b.setAttribute("aria-expanded", abierto);
    });
  });
  function cerrarSubmenus() {
    subBotones.forEach(function (b) {
      b.parentElement.classList.remove("abierto");
      b.setAttribute("aria-expanded", "false");
    });
  }
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") { cerrarSubmenus(); } });
  d.addEventListener("click", function (e) { if (!e.target.closest(".menu__grupo")) { cerrarSubmenus(); } });

  /* ---------- Aparición de bloques al entrar en pantalla ---------- */
  var bloques = d.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducir) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); observador.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    bloques.forEach(function (el) {
      var pos = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty("--i", pos % 4);
      observador.observe(el);
    });
  } else {
    bloques.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Progreso de scroll (barra y porcentaje) ---------- */
  var barra = d.createElement("div");
  barra.className = "progreso";
  barra.setAttribute("aria-hidden", "true");
  barra.appendChild(d.createElement("span"));
  d.body.insertBefore(barra, d.body.firstChild);
  var porcentaje = d.querySelector(".cabecera__porcentaje");
  var cabecera = d.querySelector(".cabecera");

  function limitar(x) { return Math.max(0, Math.min(1, x)); }

  /* ---------- Escena de la espada ----------
     La escena es una sección muy alta con un contenido "pegado" (sticky).
     Calculo cuánto se ha recorrido (p, de 0 a 1) y lo guardo en la variable CSS --p.
     Cada elemento con data-anim="desde,hasta" recibe su propia variable --t (de 0 a 1)
     y el CSS la usa para moverlo, girarlo o hacerlo aparecer. */
  var escenas = Array.prototype.slice.call(d.querySelectorAll("[data-escena]")).map(function (el) {
    return {
      el: el,
      anims: Array.prototype.slice.call(el.querySelectorAll("[data-anim]")).map(function (a) {
        var r = a.getAttribute("data-anim").split(",");
        return { el: a, desde: parseFloat(r[0]), hasta: parseFloat(r[1]) };
      })
    };
  });

  function cuadro() {
    var vh = window.innerHeight;

    /* progreso total de la página */
    var max = d.documentElement.scrollHeight - vh;
    var total = max > 0 ? limitar(window.scrollY / max) : 0;
    barra.style.setProperty("--total", total.toFixed(4));
    if (porcentaje) { porcentaje.textContent = Math.round(total * 100) + "%"; }
    if (cabecera) { cabecera.classList.toggle("cabecera--sombra", window.scrollY > 10); }

    if (!anima) { return; }

    escenas.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var p = limitar(-r.top / Math.max(1, r.height - vh));
      s.el.style.setProperty("--p", p.toFixed(4));
      s.anims.forEach(function (a) {
        a.el.style.setProperty("--t", limitar((p - a.desde) / (a.hasta - a.desde)).toFixed(4));
      });
    });
  }

  var pendiente = false;
  function pedirCuadro() {
    if (pendiente) { return; }
    pendiente = true;
    window.requestAnimationFrame(function () { pendiente = false; cuadro(); });
  }
  window.addEventListener("scroll", pedirCuadro, { passive: true });
  window.addEventListener("resize", pedirCuadro);
  window.addEventListener("load", pedirCuadro);
  cuadro();

  /* ---------- Fundido al salir hacia otra página de la web ---------- */
  d.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || reducir || e.metaKey || e.ctrlKey || e.shiftKey || a.target) { return; }
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|https?:)/.test(href)) { return; }
    e.preventDefault();
    d.body.classList.add("saliendo");
    setTimeout(function () { window.location.href = a.href; }, 250);
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { d.body.classList.remove("saliendo"); } });
})();
