const $ = (seletor) => document.querySelector(seletor);
const $$ = (seletor) => [...document.querySelectorAll(seletor)];
const moeda = (valor) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const semAcento = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Menu do celular
const menu = $('#menu');
const botaoMenu = $('#abrir-menu');

function alternarMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  botaoMenu.setAttribute('aria-expanded', abrir);
}

botaoMenu.addEventListener('click', () => alternarMenu(!menu.classList.contains('aberto')));
menu.addEventListener('click', () => alternarMenu(false));

// Busca e filtros
let categoria = 'todos';

function filtrar() {
  const termo = semAcento($('#campo-busca').value.trim());
  let visiveis = 0;

  $$('.produto').forEach((produto) => {
    const naCategoria = categoria === 'todos' || produto.dataset.categoria === categoria;
    const naBusca = semAcento(produto.textContent).includes(termo);
    produto.hidden = !(naCategoria && naBusca);
    if (!produto.hidden) visiveis++;
  });

  $('#sem-resultado').hidden = visiveis > 0;
}

$$('.filtro').forEach((botao) => {
  botao.addEventListener('click', () => {
    categoria = botao.dataset.filtro;
    $$('.filtro').forEach((b) => b.classList.toggle('ativo', b === botao));
    filtrar();
  });
});

$('#campo-busca').addEventListener('input', filtrar);
$('#form-busca').addEventListener('submit', (evento) => {
  evento.preventDefault();
  filtrar();
  $('#produtos').scrollIntoView();
});

// Carrinho (fica salvo no navegador do cliente)
let carrinho = [];
try {
  const salvo = JSON.parse(localStorage.getItem('carrinho-rober'));
  if (Array.isArray(salvo)) carrinho = salvo;
} catch (erro) {
  console.warn('Não foi possível ler o carrinho salvo.', erro);
}

function salvar() {
  try {
    localStorage.setItem('carrinho-rober', JSON.stringify(carrinho));
  } catch (erro) {
    console.warn('Não foi possível salvar o carrinho.', erro);
  }
}

function desenharCarrinho() {
  const lista = $('#itens-carrinho');
  lista.textContent = '';

  carrinho.forEach((item, indice) => {
    const linha = document.createElement('li');
    const texto = document.createElement('span');
    texto.textContent = `${item.quantidade}x ${item.nome} (${moeda(item.preco * item.quantidade)})`;

    const remover = document.createElement('button');
    remover.innerHTML = '<i class="fa-solid fa-trash"></i>';
    remover.setAttribute('aria-label', `Remover ${item.nome}`);
    remover.addEventListener('click', () => {
      carrinho.splice(indice, 1);
      salvar();
      desenharCarrinho();
    });

    linha.append(texto, remover);
    lista.append(linha);
  });

  if (!carrinho.length) lista.innerHTML = '<li>O carrinho está vazio. Escolha um produto.</li>';

  $('#contador').textContent = carrinho.reduce((soma, i) => soma + i.quantidade, 0);
  $('#total').textContent = moeda(carrinho.reduce((soma, i) => soma + i.preco * i.quantidade, 0));
}

let temporizador;
function avisar(mensagem) {
  const aviso = $('#aviso');
  aviso.textContent = mensagem;
  aviso.classList.add('visivel');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => aviso.classList.remove('visivel'), 2200);
}

$$('.adicionar').forEach((botao) => {
  botao.addEventListener('click', () => {
    const { nome, preco } = botao.closest('.produto').dataset;
    const existente = carrinho.find((item) => item.nome === nome);

    if (existente) existente.quantidade++;
    else carrinho.push({ nome, preco: Number(preco), quantidade: 1 });

    salvar();
    desenharCarrinho();
    avisar(`${nome} adicionado ao carrinho`);
  });
});

$('#abrir-carrinho').addEventListener('click', () => {
  $('#carrinho').hidden = false;
  $('#fechar-carrinho').focus();
});

function fecharCarrinho() {
  $('#carrinho').hidden = true;
  $('#abrir-carrinho').focus();
}

$('#fechar-carrinho').addEventListener('click', fecharCarrinho);
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && !$('#carrinho').hidden) fecharCarrinho();
});

desenharCarrinho();
