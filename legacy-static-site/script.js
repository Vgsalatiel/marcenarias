// =====================================================
// NAVBAR – scroll & menu mobile
// =====================================================
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('aberto');
});

// Fecha menu ao clicar em um link
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('aberto'));
});

// =====================================================
// CONTADOR ANIMADO (stats)
// =====================================================
function animateCounters() {
  document.querySelectorAll('.stat-number').forEach(el => {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const step     = target / (duration / 16);
    let current    = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current);
      }
    }, 16);
  });
}

// =====================================================
// INTERSECTION OBSERVER – anima ao entrar na tela
// =====================================================
const observerOptions = { threshold: 0.15 };

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      if (entry.target.classList.contains('stats')) {
        animateCounters();
        observer.unobserve(entry.target);
      }
      entry.target.classList.add('visivel-anim');
    }
  });
}, observerOptions);

document.querySelectorAll('.stats, .servico-card, .portfolio-item, .depoimento-card, .sobre-img, .sobre-texto')
  .forEach(el => observer.observe(el));

// =====================================================
// FILTRO DO PORTFÓLIO
// =====================================================
const filtros = document.querySelectorAll('.filtro');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filtros.forEach(btn => {
  btn.addEventListener('click', () => {
    filtros.forEach(b => b.classList.remove('ativo'));
    btn.classList.add('ativo');

    const filtro = btn.dataset.filtro;
    portfolioItems.forEach(item => {
      const categoria = item.dataset.categoria;
      const mostrar   = filtro === 'todos' || categoria === filtro;
      item.classList.toggle('oculto', !mostrar);
    });
  });
});

// =====================================================
// SLIDER DE DEPOIMENTOS
// =====================================================
const cards   = document.querySelectorAll('.depoimento-card');
const dots    = document.querySelectorAll('.dot');
let current   = 0;
let autoTimer = null;

function mostrarSlide(index) {
  cards.forEach((c, i) => c.classList.toggle('ativo', i === index));
  dots.forEach((d, i)  => d.classList.toggle('ativo', i === index));
  current = index;
}

dots.forEach(dot => {
  dot.addEventListener('click', () => {
    clearInterval(autoTimer);
    mostrarSlide(parseInt(dot.dataset.index, 10));
    iniciarAuto();
  });
});

function iniciarAuto() {
  autoTimer = setInterval(() => {
    mostrarSlide((current + 1) % cards.length);
  }, 5000);
}

iniciarAuto();

// =====================================================
// FORMULÁRIO DE CONTATO
// =====================================================
const form        = document.getElementById('contatoForm');
const formSuccess = document.getElementById('formSuccess');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nome     = document.getElementById('nome').value.trim();
  const email    = document.getElementById('email').value.trim();
  const mensagem = document.getElementById('mensagem').value.trim();

  if (!nome || !email || !mensagem) {
    highlightInvalid();
    return;
  }

  if (!isValidEmail(email)) {
    document.getElementById('email').style.borderColor = '#c62828';
    return;
  }

  // Simula envio
  const btn = form.querySelector('button[type="submit"]');
  btn.textContent = 'Enviando...';
  btn.disabled = true;

  setTimeout(() => {
    form.reset();
    formSuccess.classList.add('visivel');
    btn.innerHTML = '<i class="fas fa-paper-plane"></i> Enviar Mensagem';
    btn.disabled = false;

    setTimeout(() => formSuccess.classList.remove('visivel'), 6000);
  }, 1200);
});

function highlightInvalid() {
  ['nome', 'email', 'mensagem'].forEach(id => {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      el.style.borderColor = '#c62828';
      el.addEventListener('input', () => { el.style.borderColor = ''; }, { once: true });
    }
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// =====================================================
// SMOOTH SCROLL com offset para navbar fixa
// =====================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = navbar.offsetHeight + 16;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// =====================================================
// ANIMAÇÕES CSS ao entrar na tela
// =====================================================
const style = document.createElement('style');
style.textContent = `
  .servico-card,
  .portfolio-item,
  .sobre-img,
  .sobre-texto {
    opacity: 0;
    transform: translateY(30px);
    transition: opacity .6s ease, transform .6s ease;
  }
  .servico-card.visivel-anim,
  .portfolio-item.visivel-anim,
  .sobre-img.visivel-anim,
  .sobre-texto.visivel-anim {
    opacity: 1;
    transform: translateY(0);
  }
  .portfolio-item.oculto {
    opacity: 0 !important;
    pointer-events: none;
    transform: scale(.95) !important;
  }
`;
document.head.appendChild(style);
