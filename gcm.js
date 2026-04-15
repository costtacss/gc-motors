/* ═══════════════════════════════════════════
   GC MOTORS — Shared Library v3.0
   gcm.js — auth, storage, utils, demo data
═══════════════════════════════════════════ */

// ── STORAGE ──────────────────────────────
const DB = {
  get: k => { try { return JSON.parse(localStorage.getItem('gcm_' + k) || 'null') } catch { return null } },
  set: (k, v) => localStorage.setItem('gcm_' + k, JSON.stringify(v)),
  del: k => localStorage.removeItem('gcm_' + k)
};

// ── AUTH ──────────────────────────────────
const AUTH = {
  // Credenciais padrão (mudar em produção via painel)
  DEFAULT_ADMIN: { email: 'admin@gcmotors.com', password: 'admin123', nome: 'Admin GC Motors', role: 'admin' },

  getUsers() {
    const u = DB.get('users');
    if (!u) {
      const defaults = [this.DEFAULT_ADMIN];
      DB.set('users', defaults);
      return defaults;
    }
    return u;
  },

  login(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return { ok: false, msg: 'Email ou senha incorretos.' };
    const session = { id: uid(), email: user.email, nome: user.nome, role: user.role, ts: Date.now() };
    DB.set('session', session);
    return { ok: true, user: session };
  },

  logout() { DB.del('session'); },

  session() {
    const s = DB.get('session');
    if (!s) return null;
    // expira em 8h
    if (Date.now() - s.ts > 8 * 60 * 60 * 1000) { DB.del('session'); return null; }
    return s;
  },

  isAdmin() { const s = this.session(); return s && s.role === 'admin'; },

  changePassword(email, oldPw, newPw) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.email === email && u.password === oldPw);
    if (idx < 0) return { ok: false, msg: 'Senha atual incorreta.' };
    users[idx].password = newPw;
    DB.set('users', users);
    return { ok: true };
  }
};

// ── UTILITÁRIOS ───────────────────────────
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7) }
function R$(v) { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(v) }
function Km(v) { return new Intl.NumberFormat('pt-BR').format(v) + ' km' }
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s }
function ago(ts) {
  const d = Math.floor((Date.now() - ts) / 86400000);
  if (d === 0) return 'hoje'; if (d === 1) return 'ontem'; return `há ${d} dias`;
}

const TL = { suv: 'SUV', sedan: 'Sedan', hatch: 'Hatch', pickup: 'Pickup', coupe: 'Coupé', minivan: 'Minivan', moto: 'Moto', outro: 'Outro' };
const TI = { suv: '🚙', sedan: '🚗', hatch: '🚘', pickup: '🛻', coupe: '🏎️', minivan: '🚐', moto: '🏍️', outro: '🚗' };

// ── CONFIG DA LOJA ────────────────────────
const CFG_DEFAULT = {
  nome: 'GC Motors', tel: '(17) 99999-9999', telRaw: '5517999999999',
  email: 'contato@gcmotors.com', end: 'Av. Brasil, 1500 — Centro, Fernandópolis - SP',
  cep: '15600-000', hw: '08:00 – 18:00', hs: '08:00 – 13:00',
  ig: 'gcmotors', fb: 'gcmotors',
  mapa: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d119289.22!2d-50.2533!3d-20.2827!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9496af2e71a37e5f%3A0xd6cc4cb17631c2d7!2sFernand%C3%B3polis%2C%20SP!5e0!3m2!1spt-BR!2sbr!4v1700000000000'
};
function getCfg() { return { ...CFG_DEFAULT, ...(DB.get('config') || {}) } }

// ── VEÍCULOS ──────────────────────────────
function getVehicles() { return DB.get('vehicles') || [] }
function saveVehicles(v) { DB.set('vehicles', v) }

function initDemoData() {
  if (DB.get('vehicles')) return;
  DB.set('vehicles', [
    { id: uid(), nome: 'RAV4 XLE Hybrid', marca: 'Toyota', ano: 2023, preco: 189900, km: 12000, tipo: 'suv', vendido: false, destaque: true, views: 47, imagens: [], descricao: 'Toyota RAV4 XLE Hybrid 2023 em excelente estado. Único dono, revisões realizadas na concessionária, com todas as notas. Teto solar, central multimídia 9", câmera 360°, controle de cruzeiro adaptativo, faróis full LED e muito mais.', ficha: { motor: '2.5 Hybrid', cambio: 'automatico', combustivel: 'flex', cor: 'Branco Pérola', portas: 5, consumo: '14/18 km/L' }, createdAt: Date.now() - 2 * 86400000 },
    { id: uid(), nome: 'Civic EXL', marca: 'Honda', ano: 2022, preco: 147500, km: 28000, tipo: 'sedan', vendido: false, destaque: true, views: 93, imagens: [], descricao: 'Honda Civic EXL 2022, segundo dono, IPVA pago. Garantia de fábrica, interior em couro, teto solar, Honda Sensing completo, Apple CarPlay e Android Auto wireless.', ficha: { motor: '1.5 Turbo 16v', cambio: 'cvt', combustivel: 'gasolina', cor: 'Preto Cristal', portas: 4, consumo: '11/14 km/L' }, createdAt: Date.now() - 5 * 86400000 },
    { id: uid(), nome: '320i M Sport', marca: 'BMW', ano: 2021, preco: 235000, km: 45000, tipo: 'coupe', vendido: false, destaque: false, views: 120, imagens: [], descricao: 'BMW 320i M Sport 2021, único dono, revisões BMW. Pacote M completo, faróis LED adaptativos, display 12.3", som Harman Kardon, head-up display.', ficha: { motor: '2.0 Turbo 16v', cambio: 'automatico', combustivel: 'gasolina', cor: 'Cinza Glacial', portas: 4, consumo: '9/13 km/L' }, createdAt: Date.now() - 10 * 86400000 },
    { id: uid(), nome: 'Hilux SRX Diesel', marca: 'Toyota', ano: 2023, preco: 299900, km: 8000, tipo: 'pickup', vendido: false, destaque: true, views: 64, imagens: [], descricao: 'Toyota Hilux SRX 2023 diesel automática. Seminova com apenas 8.000 km. Todos os opcionais: couro, multimídia 9", câmera 360°, faróis full LED. Financiamento facilitado.', ficha: { motor: '2.8 Diesel Turbo', cambio: 'automatico', combustivel: 'diesel', cor: 'Cinza Granito', portas: 4, consumo: '8/11 km/L' }, createdAt: Date.now() - 1 * 86400000 },
    { id: uid(), nome: 'Gol 1.6 MSI', marca: 'Volkswagen', ano: 2020, preco: 58900, km: 62000, tipo: 'hatch', vendido: false, destaque: false, views: 210, imagens: [], descricao: 'Volkswagen Gol 1.6 MSI 2020, completão! Air bag, ABS, vidros elétricos, multimídia com Bluetooth, ar-condicionado. Carro muito bem cuidado, sem detalhes.', ficha: { motor: '1.6 MSI 8v', cambio: 'manual', combustivel: 'flex', cor: 'Prata Sirius', portas: 4, consumo: '10/13 km/L' }, createdAt: Date.now() - 15 * 86400000 },
    { id: uid(), nome: 'HB20S 1.0 Turbo', marca: 'Hyundai', ano: 2022, preco: 84900, km: 19000, tipo: 'sedan', vendido: false, destaque: false, views: 78, imagens: [], descricao: 'Hyundai HB20S 1.0 Turbo Platinum 2022. Novíssimo com teto solar, couro, multimídia 10.1", Android Auto e Apple CarPlay wireless, câmera de ré, sensor dianteiro e traseiro.', ficha: { motor: '1.0 Turbo 12v', cambio: 'automatico', combustivel: 'flex', cor: 'Vermelho Chilli', portas: 4, consumo: '11/15 km/L' }, createdAt: Date.now() - 3 * 86400000 },
    { id: uid(), nome: 'Compass Limited', marca: 'Jeep', ano: 2023, preco: 219900, km: 5000, tipo: 'suv', vendido: false, destaque: false, views: 55, imagens: [], descricao: 'Jeep Compass Limited 2023 com apenas 5.000 km. Garantia de fábrica, Uconnect 10.1", teto panorâmico, couro premium, ACC, LCA, monitoramento de ponto cego.', ficha: { motor: '1.3 Turbo Flex', cambio: 'automatico', combustivel: 'flex', cor: 'Azul Belize', portas: 5, consumo: '10/14 km/L' }, createdAt: Date.now() - 7 * 86400000 },
    { id: uid(), nome: 'Onix Plus LTZ', marca: 'Chevrolet', ano: 2022, preco: 99900, km: 31000, tipo: 'sedan', vendido: false, destaque: false, views: 142, imagens: [], descricao: 'Chevrolet Onix Plus LTZ 2022 automático. MyLink 8" com CarPlay e Android Auto, câmera de ré, sensor de estacionamento, ar digital.', ficha: { motor: '1.0 Turbo Flex', cambio: 'automatico', combustivel: 'flex', cor: 'Branco Summit', portas: 4, consumo: '11/14 km/L' }, createdAt: Date.now() - 8 * 86400000 },
    { id: uid(), nome: 'CB 500F', marca: 'Honda', ano: 2023, preco: 34900, km: 4200, tipo: 'moto', vendido: false, destaque: true, views: 88, imagens: [], descricao: 'Honda CB 500F 2023 em perfeito estado. Moto naked média com motor bicilíndrico paralelo de 471cc. Freios ABS de série, painel digital, suspensão USD dianteira. Ideal para uso urbano e viagens.', ficha: { motor: '471cc Bicilíndrico', cambio: 'manual', combustivel: 'gasolina', cor: 'Preto Fosco', portas: null, consumo: '22 km/L' }, createdAt: Date.now() - 4 * 86400000 },
    { id: uid(), nome: 'MT-07', marca: 'Yamaha', ano: 2022, preco: 47900, km: 9800, tipo: 'moto', vendido: false, destaque: false, views: 112, imagens: [], descricao: 'Yamaha MT-07 2022, a Dark Side of Japan! Motor bicilíndrico CP2 de 689cc com 73cv. Freios Brembo, painel TFT colorido, tração controlada. Moto de alto desempenho para quem busca emoção.', ficha: { motor: '689cc CP2', cambio: 'manual', combustivel: 'gasolina', cor: 'Azul GYTR', portas: null, consumo: '18 km/L' }, createdAt: Date.now() - 6 * 86400000 },
  ]);
}

// ── RENDER CARD (compartilhado) ───────────────────────────
function renderCard(c, opts = {}) {
  const img = c.imagens && c.imagens.length
    ? `<img src="${c.imagens[0]}" alt="${c.nome}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'cimg-ph\\'>${TI[c.tipo] || '🚗'}</div>'" />`
    : `<div class="cimg-ph">${TI[c.tipo] || '🚗'}</div>`;
  const onClick = opts.onClick || `verVeiculo('${c.id}')`;
  return `<div class="vcard${c.vendido ? ' vendido' : ''}${c.destaque ? ' destaque' : ''}" onclick="${onClick}" data-id="${c.id}">
    <div class="vcard-img">
      ${img}
      <span class="vcard-tipo">${TL[c.tipo] || 'Veículo'}</span>
      ${c.destaque ? '<span class="vcard-dest">⭐ Destaque</span>' : ''}
      ${c.vendido ? '<span class="vcard-sold">Vendido</span>' : ''}
      <div class="vcard-overlay"><span>Ver detalhes →</span></div>
    </div>
    <div class="vcard-body">
      <p class="vcard-marca">${c.marca}</p>
      <h3 class="vcard-nome">${c.nome}</h3>
      <div class="vcard-meta">
        <span>📅 ${c.ano}</span>
        ${c.km ? `<span>🛣️ ${Km(c.km)}</span>` : ''}
        ${c.ficha && c.ficha.cambio ? `<span>${c.ficha.cambio === 'automatico' ? '⚙️ Auto' : '🔧 Manual'}</span>` : ''}
      </div>
      <p class="vcard-preco">${R$(c.preco)}</p>
    </div>
  </div>`;
}
