/* Helper dos protótipos estáticos: alterna estados (padrão/vazio/carregando/erro),
   alterna ONG fictícia para demonstrar contraste WCAG dinâmico e suporta ?clean=1. */

(function () {
  const ONGS = {
    patas: {
      slug: 'patas-do-sul',
      nome: 'Instituto Patas do Sul',
      sigla: 'PS',
      cor: '#0F766E',
      emailPrivacidade: 'privacidade@patasdosul.exemplo',
      avisoVersao: '2026-12-08',
    },
    sol: {
      slug: 'raio-de-sol',
      nome: 'Abrigo Raio de Sol',
      sigla: 'RS',
      cor: '#F59E0B',
      emailPrivacidade: 'privacidade@raiodesol.exemplo',
      avisoVersao: '2026-12-08',
    },
  };

  function hexToLinear(c) {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  function luminance(hex) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return 0.2126 * hexToLinear(r) + 0.7152 * hexToLinear(g) + 0.0722 * hexToLinear(b);
  }

  function contrastRatio(l1, l2) {
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function applyOng(key) {
    const ong = ONGS[key] || ONGS.patas;
    const L = luminance(ong.cor);
    const cWhite = contrastRatio(1, L);
    const cBlack = contrastRatio(L, 0);
    const fg = cWhite >= cBlack ? '#FFFFFF' : '#000000';

    const Lbg = luminance('#FAFAF9');
    const cBg = contrastRatio(Lbg, L);
    const accentText = cBg >= 4.5 ? ong.cor : '#1C1917';

    const root = document.documentElement.style;
    root.setProperty('--ong-accent', ong.cor);
    root.setProperty('--ong-accent-foreground', fg);
    root.setProperty('--ong-accent-text', accentText);

    document.querySelectorAll('[data-ong-name]').forEach((el) => {
      el.textContent = ong.nome;
    });
    document.querySelectorAll('[data-ong-sigla]').forEach((el) => {
      el.textContent = ong.sigla;
    });
    document.querySelectorAll('[data-ong-email]').forEach((el) => {
      el.textContent = ong.emailPrivacidade;
      if (el.tagName === 'A') el.href = 'mailto:' + ong.emailPrivacidade;
    });
    document.querySelectorAll('[data-ong-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.ongBtn === key ? 'true' : 'false');
    });
  }

  function applyState(state) {
    const panels = document.querySelectorAll('[data-state-panel]');
    let matched = false;
    panels.forEach((panel) => {
      const names = panel.dataset.statePanel.split(',').map((s) => s.trim());
      const show = names.includes(state);
      panel.classList.toggle('hidden', !show);
      if (show) matched = true;
    });
    if (!matched && panels.length > 0) {
      panels[0].classList.remove('hidden');
    }
    document.querySelectorAll('[data-state-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.stateBtn === state ? 'true' : 'false');
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('clean') === '1') {
      document.body.classList.add('is-clean');
    }

    const initialOng = params.get('ong') || 'patas';
    const initialState = params.get('state') || 'default';
    applyOng(initialOng);
    applyState(initialState);

    document.querySelectorAll('[data-state-btn]').forEach((btn) => {
      btn.addEventListener('click', () => applyState(btn.dataset.stateBtn));
    });
    document.querySelectorAll('[data-ong-btn]').forEach((btn) => {
      btn.addEventListener('click', () => applyOng(btn.dataset.ongBtn));
    });
  });
})();
