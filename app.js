
// ===== Utilidades de validação
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
// Aceita: (11) 91234-5678, (11) 1234-5678, +55 11 91234-5678, 55 11 91234-5678
const brPhoneRegex = /^(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9?\d{4})-?\d{4}$/;

function formatBRPhone(input) {
  const digits = (input || '').replace(/\D/g, '');
  let local = digits.startsWith('55') ? digits.slice(2) : digits;
  if (local.length > 11) local = local.slice(0, 11);
  if (local.length <= 2) return local;
  if (local.length <= 6) return `(${local.slice(0,2)}) ${local.slice(2)}`;
  if (local.length <= 10) return `(${local.slice(0,2)}) ${local.slice(2,6)}-${local.slice(6)}`;
  return `(${local.slice(0,2)}) ${local.slice(2,7)}-${local.slice(7,11)}`;
}

// ===== Elementos
const form = document.getElementById('contato');
const banner = document.getElementById('banner');

const nome = document.getElementById('nome');
const email = document.getElementById('email');
const telefone = document.getElementById('telefone');
const assunto = document.getElementById('assunto');
const mensagem = document.getElementById('mensagem');

const erroNome = document.getElementById('erro-nome');
const erroEmail = document.getElementById('erro-email');
const erroTelefone = document.getElementById('erro-telefone');
const erroMensagem = document.getElementById('erro-mensagem');
const count = document.getElementById('count');

const enviar = document.getElementById('enviar');
const limpar = document.getElementById('limpar');

// ===== Helpers
function setError(input, msg, msgEl){
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  input.classList.toggle('invalid', Boolean(msg));
  if (msgEl) msgEl.textContent = msg || '';
}

function validateNome(){
  const v = nome.value.trim();
  if (!v) return 'Informe seu nome completo.';
  if (v.length < 2) return 'Digite pelo menos 2 caracteres para o nome.';
  return '';
}

function validateEmail(){
  const v = email.value.trim();
  if (!v) return 'Informe seu e-mail.';
  if (!emailRegex.test(v)) return 'Informe um e-mail válido (ex.: nome@dominio.com).';
  return '';
}

function validateTelefone(){
  const v = telefone.value.trim();
  if (!v) return '';// opcional
  const normalized = v.replace(/\s/g,'');
  if (!brPhoneRegex.test(normalized)) return 'Formato inválido. Ex.: (11) 91234-5678';
  return '';
}

function validateMensagem(){
  const v = mensagem.value.trim();
  if (!v) return 'Escreva sua mensagem.';
  if (v.length < 10) return `A mensagem precisa ter ao menos 10 caracteres (atual: ${v.length}).`;
  return '';
}

function validateAll(){
  const e1 = validateNome(); setError(nome, e1, erroNome);
  const e2 = validateEmail(); setError(email, e2, erroEmail);
  const e3 = validateTelefone(); setError(telefone, e3, erroTelefone);
  const e4 = validateMensagem(); setError(mensagem, e4, erroMensagem);
  const errs = [e1,e2,e3,e4].filter(Boolean);
  enviar.disabled = errs.length > 0;
  return errs.length === 0;
}

// ===== Eventos: validação em tempo real
nome.addEventListener('input', validateAll);
email.addEventListener('input', validateAll);
mensagem.addEventListener('input', () => { count.textContent = mensagem.value.trim().length; validateAll(); });

telefone.addEventListener('input', (e) => {
  const pos = e.target.selectionStart;
  const before = e.target.value;
  e.target.value = formatBRPhone(e.target.value);
  // tenta manter o cursor próximo
  const delta = e.target.value.length - before.length;
  e.target.setSelectionRange(Math.max(0, (pos||0)+delta), Math.max(0, (pos||0)+delta));
  validateAll();
});

// blur também valida
[nome,email,telefone,mensagem].forEach(el => el.addEventListener('blur', validateAll));

// ===== Limpar
limpar.addEventListener('click', () => {
  form.reset();
  [nome,email,telefone,mensagem].forEach(el => setError(el, '', document.getElementById('erro-'+el.id)));
  count.textContent = '0';
  enviar.disabled = true;
  banner.style.display = 'none';
  nome.focus();
});

// ===== Envio
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateAll()){
    const firstInvalid = [nome,email,telefone,mensagem].find(el => el.getAttribute('aria-invalid') === 'true');
    if (firstInvalid) firstInvalid.focus();
    return;
  }
  // Simulação de envio
  const payload = {
    nome: nome.value.trim(),
    email: email.value.trim(),
    telefone: telefone.value.trim(),
    assunto: assunto.value,
    mensagem: mensagem.value.trim(),
  };
  console.log('Dados enviados:', payload);
  banner.style.display = 'block';
  // Se quiser resetar após enviar, descomente:
  // form.reset(); count.textContent = '0'; enviar.disabled = true;
});

// Inicializa contador e estado do botão
count.textContent = '0';
enviar.disabled = true;
