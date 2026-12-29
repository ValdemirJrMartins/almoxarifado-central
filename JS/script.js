function limparMensagemErro() {
  document.getElementById("mensagem-erro").innerText = "";
}
function mascararCPF(evento) {
  let input = evento.target;
  let valor = input.value.replace(/\D/g, "");
  valor = valor.substring(0, 11);

  if (valor.length > 9) {
    valor = valor.replace(/^(\d{3})(\d{3})(\d{3})(\d{1,2})$/, "$1.$2.$3-$4");
  } else if (valor.length > 6) {
    valor = valor.replace(/^(\d{3})(\d{3})(\d{1,3})$/, "$1.$2.$3");
  } else if (valor.length > 3) {
    valor = valor.replace(/^(\d{3})(\d{1,3})$/, "$1.$2");
  }

  input.value = valor;
}

const formLogin = document.getElementById("formulario-login");
const formCadastro = document.getElementById("formulario-cadastro");

if (formLogin) {
  formLogin.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const cpfLogin = document.getElementById("campo-cpf").value;
    const senhaLogin = document.getElementById("campo-senha").value;
    const obraLogin = document.getElementById("campo-obra").value;
    const senhaSalva = localStorage.getItem(cpfLogin);

    if (senhaSalva === null) {
      document.getElementById("mensagem-erro").innerText =
        "Usuário não cadastrado!";
    } else if (senhaLogin === senhaSalva) {
      if (obraLogin === "") {
        document.getElementById("mensagem-erro").innerText =
          "Por favor, selecione uma obra!";
        return;
      }
      localStorage.setItem("usuarioLogado", cpfLogin);
      localStorage.setItem("obraAtiva", obraLogin);
      window.location.href = "estoque.html";
    } else {
      document.getElementById("mensagem-erro").innerText = "Senha incorreta!";
    }
  });

  const campoCpf = document.getElementById("campo-cpf");
  campoCpf.addEventListener("input", limparMensagemErro);
  campoCpf.addEventListener("input", mascararCPF);

  const campoSenha = document.getElementById("campo-senha");
  campoSenha.addEventListener("input", limparMensagemErro);
}

if (formCadastro) {
  formCadastro.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const tokenMestre = "Minh4Gr@ndeObra";
    const cpfCadastro = document.getElementById("cadastro-cpf").value;
    const senhaCadastro = document.getElementById("cadastro-senha").value;
    const tokenDigitado = document.getElementById("token-mestre").value;

    if (tokenDigitado === tokenMestre) {
      localStorage.setItem(cpfCadastro, senhaCadastro);
      alert("Token Correto! Conta criada com sucesso.");
    } else {
      document.getElementById("mensagem-erro").innerText =
        "Acesso Negado! Token Mestre inválido.";
    }
  });

  const campoCpf = document.getElementById("cadastro-cpf");
  campoCpf.addEventListener("input", limparMensagemErro);
  campoCpf.addEventListener("input", mascararCPF);

  const campoSenha = document.getElementById("cadastro-senha");
  campoSenha.addEventListener("input", limparMensagemErro);

  const campoToken = document.getElementById("token-mestre");
  campoToken.addEventListener("input", limparMensagemErro);
}

const botaoSair = document.getElementById("botao-sair");
if (botaoSair) {
  botaoSair.addEventListener("click", function () {
    alert("Sessão encerrada com segurança. Voltando para a página de login.");
    localStorage.removeItem("usuarioLogado");
    localStorage.removeItem("obraAtiva");
    window.location.href = "index.html";
  });
}

const obraAtiva = localStorage.getItem("obraAtiva") || "Obra_geral";
const nomeDoBancoDestaPessoa = `bancoEstoque_${obraAtiva}`;
let listaMateriais =
  JSON.parse(localStorage.getItem(nomeDoBancoDestaPessoa)) || [];

function salvarNoEstoque() {
  localStorage.setItem(nomeDoBancoDestaPessoa, JSON.stringify(listaMateriais));
}

const nomeDoBancoDoHistorico = `bancoHistorico_${obraAtiva}`;
let listaHistorico =
  JSON.parse(localStorage.getItem(nomeDoBancoDoHistorico)) || [];

function salvarNoHistorico() {
  localStorage.setItem(nomeDoBancoDoHistorico, JSON.stringify(listaHistorico));
}
let acaoSelecionada = null;
let itemSelecionadoIndex = null;

function registrarNoHistorico(acao, material, quantidade, nomeFuncionario) {
  const usuarioAtual =
    localStorage.getItem("usuarioLogado") || "Usuário desconhecido";
  const dataHora = new Date().toLocaleString();
  const novoRegistro = {
    usuario: usuarioAtual,
    acao: acao,
    material: material,
    quantidade: quantidade,
    nomeFuncionario: nomeFuncionario,
    dataHora: dataHora,
  };
  listaHistorico.unshift(novoRegistro);
  salvarNoHistorico();
}

function carregarDoEstoque() {
  const corpoTabela = document.getElementById("lista-estoque");
  if (!corpoTabela) return;
  corpoTabela.innerHTML = "";
  listaMateriais.forEach(function (material, index) {
    const linha = `
      <tr>
        <td>${material.nome}</td>
        <td>${material.quantidadeTotal} / ${material.quantidadeAlmoxarifado}</td>
        <td>
          <div class="menu-container">
            <button class="btn-sanduiche" onclick="alternarMenu(${index})">&#9776;</button>
            <div id="dropdown-${index}" class="dropdown-menu">
            <button class="btn-acao btn-adicionar" onclick="adicionarTotal(${index})">Adicionar</button>
            <button class="btn-acao btn-subtrair" onclick="subtrairTotal(${index})">Subtrair</button>
            <button class="btn-acao btn-baixa" onclick="darBaixaItem(${index})">Baixa</button>
            <button class="btn-acao btn-devolver" onclick="devolverItem(${index})">Devolver</button> 
            <button class="btn-acao btn-apagar" onclick="apagarItem(${index})">Apagar</button>
            </div>
          </div>
        </td>
      </tr>
    `;
    corpoTabela.innerHTML += linha;
  });
}

carregarDoEstoque();

const formEstoque = document.getElementById("formulario-estoque");

if (formEstoque) {
  if (localStorage.getItem("usuarioLogado") === null) {
    alert("Você não está logado! Voltando para a página de login.");
    window.location.href = "index.html";
  }
  formEstoque.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const nomeMaterial = document.getElementById("nome-material").value;
    const qtdMaterial = document.getElementById("qtd-material").value;

    const novaFicha = {
      nome: nomeMaterial,
      quantidadeTotal: Number(qtdMaterial),
      quantidadeAlmoxarifado: Number(qtdMaterial),
    };
    listaMateriais.push(novaFicha);
    registrarNoHistorico("Inseriu", nomeMaterial, qtdMaterial);
    salvarNoEstoque();
    carregarDoEstoque();
    alert("Material salvo com sucesso no estoque!");
    formEstoque.reset();
  });
}

function alternarMenu(index) {
  const menu = document.getElementById(`dropdown-${index}`);
  if (menu) {
    const botaoClicado = event.currentTarget || document.activeElement;
    const posicaoBotao = botaoClicado.getBoundingClientRect();
    if (window.innerHeight - posicaoBotao.bottom < 200) {
      menu.style.top = "auto";
      menu.style.bottom = "110%";
    } else {
      menu.style.bottom = "auto";
      menu.style.top = "110%";
    }
    const menusAtivos = document.querySelectorAll(".dropdown-menu.ativo");
    menusAtivos.forEach((menuAtivo) => {
      if (menuAtivo !== menu) {
        menuAtivo.classList.remove("ativo");
      }
    });
    menu.classList.toggle("ativo");
  }
}

function adicionarTotal(index) {
  fecharMenusAtivos();
  itemSelecionadoIndex = index;
  acaoSelecionada = "adicionar";
  const tituloMensagem = document.getElementById("titulo-mensagem");
  tituloMensagem.innerText = "Adicionar material";
  const overlay = document.getElementById("overlay");
  const campoFuncionario = document.getElementById("campo-funcionario");
  const campoQuantidade = document.getElementById("campo-quantidade");
  if (overlay) {
    overlay.style.display = "flex";
    campoFuncionario.style.display = "none";
    campoQuantidade.style.display = "flex";
  }
}

function subtrairTotal(index) {
  fecharMenusAtivos();
  itemSelecionadoIndex = index;
  acaoSelecionada = "subtrair";
  const tituloMensagem = document.getElementById("titulo-mensagem");
  tituloMensagem.innerText = "Subtrair material";
  const overlay = document.getElementById("overlay");
  const campoFuncionario = document.getElementById("campo-funcionario");
  const campoQuantidade = document.getElementById("campo-quantidade");
  if (overlay) {
    overlay.style.display = "flex";
    campoFuncionario.style.display = "none";
    campoQuantidade.style.display = "flex";
  }
}

function darBaixaItem(index) {
  fecharMenusAtivos();
  itemSelecionadoIndex = index;
  acaoSelecionada = "baixa";
  const tituloMensagem = document.getElementById("titulo-mensagem");
  tituloMensagem.innerText = "Baixa de material";
  const overlay = document.getElementById("overlay");
  const campoFuncionario = document.getElementById("campo-funcionario");
  const campoQuantidade = document.getElementById("campo-quantidade");
  if (overlay) {
    overlay.style.display = "flex";
    campoFuncionario.style.display = "flex";
    campoQuantidade.style.display = "flex";
  }
}

function devolverItem(index) {
  fecharMenusAtivos();
  itemSelecionadoIndex = index;
  acaoSelecionada = "devolver";
  const tituloMensagem = document.getElementById("titulo-mensagem");
  tituloMensagem.innerText = "Devolução de Material";
  const overlay = document.getElementById("overlay");
  const campoFuncionario = document.getElementById("campo-funcionario");
  const campoQuantidade = document.getElementById("campo-quantidade");
  if (overlay) {
    overlay.style.display = "flex";
    campoFuncionario.style.display = "flex";
    campoQuantidade.style.display = "flex";
  }
}

function apagarItem(index) {
  fecharMenusAtivos();
  itemSelecionadoIndex = index;
  acaoSelecionada = "apagar";
  const tituloMensagem = document.getElementById("titulo-mensagem");
  tituloMensagem.innerText = "Apagar material?";
  const overlay = document.getElementById("overlay");
  const campoFuncionario = document.getElementById("campo-funcionario");
  const campoQuantidade = document.getElementById("campo-quantidade");
  if (overlay) {
    overlay.style.display = "flex";
    campoFuncionario.style.display = "none";
    campoQuantidade.style.display = "none";
  }
}

function carregarHistorico(listaParaMostrar) {
  const corpoTabelaHistorico = document.getElementById("lista-historico");
  if (!corpoTabelaHistorico) return;
  corpoTabelaHistorico.innerHTML = "";
  listaParaMostrar.slice(0, 10).forEach((registro) => {
    const linha = document.createElement("tr");
    if (registro.nomeFuncionario === undefined) {
      registro.nomeFuncionario = "-";
    }
    linha.innerHTML = `
      <td>${registro.usuario}</td>
      <td>${registro.acao}</td>
      <td>${registro.material} (${registro.quantidade})</td>
      <td>${registro.nomeFuncionario}</td>
      <td>${registro.dataHora}</td>
    `;
    corpoTabelaHistorico.appendChild(linha);
  });
}

function fecharMenusAtivos() {
  const menusAtivos = document.querySelectorAll(".dropdown-menu.ativo");
  menusAtivos.forEach((menuAtivo) => {
    menuAtivo.classList.remove("ativo");
  });
}

document.addEventListener("click", (evento) => {
  if (!evento.target.closest(".menu-container")) {
    fecharMenusAtivos();
  }
});

carregarHistorico(listaHistorico);

const filtroHistorico = document.getElementById("filtro-historico");
if (filtroHistorico) {
  filtroHistorico.addEventListener("input", function () {
    const pesquisaHistorico = filtroHistorico.value;
    const resultListaHistorico = listaHistorico.filter((registro) => {
      return (
        registro.usuario.includes(pesquisaHistorico) ||
        registro.acao.includes(pesquisaHistorico) ||
        registro.material.includes(pesquisaHistorico) ||
        registro.nomeFuncionario.includes(pesquisaHistorico)
      );
    });
    if (filtroHistorico.value === "") {
      carregarHistorico(listaHistorico);
    } else {
      carregarHistorico(resultListaHistorico);
    }
  });
}

const overlay = document.getElementById("overlay");
const btnCancelar = document.getElementById("btn-cancelar");
const btnConfirmar = document.getElementById("btn-confirmar");
if (overlay) {
  overlay.addEventListener("click", function (evento) {
    if (evento.target === btnCancelar) {
      overlay.style.display = "none";
      document.getElementById("quantidade").value = "";
      document.getElementById("nome-funcionario").value = "";
      itemSelecionadoIndex = null;
      acaoSelecionada = null;
    }
  });

  btnConfirmar.addEventListener("click", function () {
    if (acaoSelecionada === "baixa") {
      const quantidadeBaixa = document.getElementById("quantidade").value;
      const nomeFuncionario = document
        .getElementById("nome-funcionario")
        .value.trim();
      let quantidadeBaixaNum = Number(quantidadeBaixa);

      if (!quantidadeBaixaNum || isNaN(quantidadeBaixaNum)) {
        alert("Quantidade inválida!");
        return;
      } else if (quantidadeBaixaNum <= 0) {
        alert("Quantidade inválida!");
        return;
      } else if (
        quantidadeBaixaNum >
        listaMateriais[itemSelecionadoIndex].quantidadeAlmoxarifado
      ) {
        alert(
          "Erro: A quantidade de unidades a dar baixa é maior do que a quantidade disponível no Almoxarifado!",
        );
        return;
      }

      if (!nomeFuncionario) {
        alert("Nome do funcionário inválido!");
        return;
      }
      listaMateriais[itemSelecionadoIndex].quantidadeAlmoxarifado -=
        quantidadeBaixaNum;
      salvarNoEstoque();
      carregarDoEstoque();
      registrarNoHistorico(
        "Deu baixa",
        listaMateriais[itemSelecionadoIndex].nome,
        quantidadeBaixaNum,
        nomeFuncionario,
      );
      overlay.style.display = "none";
      document.getElementById("quantidade").value = "";
      document.getElementById("nome-funcionario").value = "";
      itemSelecionadoIndex = null;
      acaoSelecionada = null;
    } else if (acaoSelecionada === "devolver") {
      const quantidadeDevolvida = document.getElementById("quantidade").value;
      const nomeFuncionario = document
        .getElementById("nome-funcionario")
        .value.trim();
      let quantidadeDevolvidaNum = Number(quantidadeDevolvida);

      if (!quantidadeDevolvidaNum || isNaN(quantidadeDevolvidaNum)) {
        alert("Quantidade inválida!");
        return;
      } else if (quantidadeDevolvidaNum <= 0) {
        alert("Quantidade inválida!");
        return;
      } else if (
        quantidadeDevolvidaNum >
        listaMateriais[itemSelecionadoIndex].quantidadeTotal -
          listaMateriais[itemSelecionadoIndex].quantidadeAlmoxarifado
      ) {
        alert(
          "Erro: A quantidade de unidades a devolver é maior do que a quantidade disponível para devolução!",
        );
        return;
      }
      if (!nomeFuncionario) {
        alert("Nome do funcionário inválido!");
        return;
      }
      listaMateriais[itemSelecionadoIndex].quantidadeAlmoxarifado +=
        quantidadeDevolvidaNum;
      salvarNoEstoque();
      carregarDoEstoque();
      registrarNoHistorico(
        "Devolveu",
        listaMateriais[itemSelecionadoIndex].nome,
        quantidadeDevolvidaNum,
        nomeFuncionario,
      );
      overlay.style.display = "none";
      document.getElementById("quantidade").value = "";
      document.getElementById("nome-funcionario").value = "";
      itemSelecionadoIndex = null;
      acaoSelecionada = null;
    } else if (acaoSelecionada === "adicionar") {
      const quantidadeAdicionada = document.getElementById("quantidade").value;
      let quantidadeAdicionadaNum = Number(quantidadeAdicionada);

      if (!quantidadeAdicionadaNum || isNaN(quantidadeAdicionadaNum)) {
        alert("Quantidade inválida!");
        return;
      } else if (quantidadeAdicionadaNum <= 0) {
        alert("Quantidade inválida!");
        return;
      } else if (quantidadeAdicionadaNum > 0) {
        listaMateriais[itemSelecionadoIndex].quantidadeTotal +=
          quantidadeAdicionadaNum;
        listaMateriais[itemSelecionadoIndex].quantidadeAlmoxarifado +=
          quantidadeAdicionadaNum;
        salvarNoEstoque();
        carregarDoEstoque();
        registrarNoHistorico(
          "Adicionou",
          listaMateriais[itemSelecionadoIndex].nome,
          quantidadeAdicionadaNum,
        );
        overlay.style.display = "none";
        document.getElementById("quantidade").value = "";
        itemSelecionadoIndex = null;
        acaoSelecionada = null;
      }
    } else if (acaoSelecionada === "subtrair") {
      const quantidadeSubtraida = document.getElementById("quantidade").value;
      let quantidadeSubtraidaNum = Number(quantidadeSubtraida);

      if (!quantidadeSubtraidaNum || isNaN(quantidadeSubtraidaNum)) {
        alert("Quantidade inválida!");
        return;
      } else if (quantidadeSubtraidaNum <= 0) {
        alert("Quantidade inválida!");
        return;
      } else if (
        quantidadeSubtraidaNum >
        listaMateriais[itemSelecionadoIndex].quantidadeTotal
      ) {
        alert("Quantidade à subtrair é maior que o total");
        return;
      } else {
        listaMateriais[itemSelecionadoIndex].quantidadeTotal -=
          quantidadeSubtraidaNum;
        if (
          listaMateriais[itemSelecionadoIndex].quantidadeAlmoxarifado >
          listaMateriais[itemSelecionadoIndex].quantidadeTotal
        ) {
          listaMateriais[itemSelecionadoIndex].quantidadeAlmoxarifado =
            listaMateriais[itemSelecionadoIndex].quantidadeTotal;
        }
        salvarNoEstoque();
        carregarDoEstoque();
        registrarNoHistorico(
          "Subtraiu",
          listaMateriais[itemSelecionadoIndex].nome,
          quantidadeSubtraidaNum,
        );
        overlay.style.display = "none";
        document.getElementById("quantidade").value = "";
        itemSelecionadoIndex = null;
        acaoSelecionada = null;
      }
    } else if (acaoSelecionada === "apagar") {
      registrarNoHistorico(
        "Apagou",
        listaMateriais[itemSelecionadoIndex].nome,
        listaMateriais[itemSelecionadoIndex].quantidadeTotal,
      );
      listaMateriais.splice(itemSelecionadoIndex, 1);
      salvarNoEstoque();
      carregarDoEstoque();
      overlay.style.display = "none";
      itemSelecionadoIndex = null;
      acaoSelecionada = null;
    }
  });
}
