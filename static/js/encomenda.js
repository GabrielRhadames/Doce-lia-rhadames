(function () {
  const formulario = document.querySelector("[data-formulario-encomenda]");
  if (!formulario) return;

  const alterados = new Set();
  const campos = Array.from(formulario.querySelectorAll("[data-campo-encomenda]"))
    .filter(wrapper => wrapper.querySelector("[data-estado-texto]"));

  function campo(nome) {
    return formulario.querySelector(`[name="${nome}"]`);
  }

  function valor(nome) {
    return campo(nome)?.value || "";
  }

  function estado(wrapper, nome, atual, mensagem) {
    const dependenciasEditadas = nome === "data_entrega"
      ? alterados.has("produto") || alterados.has("quantidade")
      : nome === "kg"
        ? alterados.has("produto")
        : ["zona", "endereco"].includes(nome) && alterados.has("forma");
    const erroPersistente = wrapper.dataset.erroServidor === "sim"
      && !alterados.has(nome)
      && !dependenciasEditadas;
    const proximo = erroPersistente ? "invalido" : atual;
    const texto = erroPersistente ? "Corrija este campo" : mensagem;
    if (wrapper.dataset.estado === proximo) {
      const status = wrapper.querySelector("[data-estado-texto]");
      if (status.textContent !== texto) status.textContent = texto;
      return;
    }
    wrapper.dataset.estado = proximo;
    wrapper.querySelector("[data-estado-texto]").textContent = texto;
  }

  function atualizar() {
    const formaEntrega = valor("forma") === "entrega";
    const produto = campo("produto");
    const produtoSelecionado = produto?.selectedOptions[0];
    const boloDeFesta = produtoSelecionado?.dataset.categoria === "festa";
    const nome = valor("nome").trim();
    const digitosTelefone = valor("telefone").replace(/\D/g, "");
    const data = valor("data_entrega");
    const quantidade = Number(valor("quantidade"));

    for (const wrapper of campos) {
      const nomeCampo = wrapper.dataset.campoEncomenda;
      let atual = "invalido";
      let mensagem = "Falta preencher";

      if (nomeCampo === "nome") {
        atual = nome ? "atendido" : "invalido";
        mensagem = nome ? "Preenchido" : "Informe seu nome";
      } else if (nomeCampo === "telefone") {
        const valido = [10, 11].includes(digitosTelefone.length);
        atual = valido ? "atendido" : "invalido";
        mensagem = valido ? "Formato preenchido" : "Informe DDD e telefone";
      } else if (nomeCampo === "data_entrega") {
        atual = data ? "conferir" : "invalido";
        mensagem = data ? "Regras verificadas no envio" : "Escolha a data";
      } else if (nomeCampo === "forma") {
        const selecionada = Boolean(valor("forma"));
        atual = selecionada ? "atendido" : "invalido";
        mensagem = selecionada ? "Selecionada" : "Escolha entrega ou retirada";
      } else if (nomeCampo === "zona") {
        atual = !formaEntrega ? "condicional" : valor("zona") ? "atendido" : "invalido";
        mensagem = !formaEntrega ? "Necessária apenas para entrega" : valor("zona") ? "Selecionada" : "Escolha a zona";
      } else if (nomeCampo === "endereco") {
        const endereco = valor("endereco").trim();
        atual = !formaEntrega ? "condicional" : endereco ? "atendido" : "invalido";
        mensagem = !formaEntrega ? "Necessário apenas para entrega" : endereco ? "Preenchido" : "Informe o endereço";
      } else if (nomeCampo === "produto") {
        const selecionado = Boolean(valor("produto"));
        atual = selecionado ? "atendido" : "invalido";
        mensagem = selecionado ? "Selecionado" : "Escolha o produto";
      } else if (nomeCampo === "quantidade") {
        const valido = valor("quantidade") !== "" && Number.isInteger(quantidade) && quantidade >= 1 && quantidade <= 50;
        atual = valido ? "atendido" : "invalido";
        mensagem = valido ? "Quantidade válida" : "Use uma quantidade de 1 a 50";
      } else if (nomeCampo === "kg") {
        atual = !produtoSelecionado || !boloDeFesta ? "condicional" : valor("kg") ? "atendido" : "invalido";
        mensagem = !produtoSelecionado ? "Selecione primeiro um produto" : !boloDeFesta ? "Só para bolo de festa" : valor("kg") ? "Tamanho selecionado" : "Escolha o tamanho";
      }

      estado(wrapper, nomeCampo, atual, mensagem);
    }
  }

  formulario.addEventListener("input", evento => {
    if (evento.target.name) alterados.add(evento.target.name);
    atualizar();
  });
  formulario.addEventListener("change", evento => {
    if (evento.target.name) alterados.add(evento.target.name);
    atualizar();
  });
  atualizar();
})();