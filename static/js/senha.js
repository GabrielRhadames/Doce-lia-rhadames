(function () {
  const campoSenha = document.querySelector("[data-avaliar-senha]");
  const campoConfirmacao = document.querySelector("[name='password2']");
  const requisitos = document.querySelector("[data-requisitos-senha]");
  if (!campoSenha || !campoConfirmacao || !requisitos) return;

  const minimo = Number(requisitos.dataset.minimo) || 8;
  const reprovadas = new Set((requisitos.dataset.reprovadas || "").split(",").filter(Boolean));
  const itens = new Map(Array.from(requisitos.querySelectorAll("[data-regra-senha]"), item => [item.dataset.regraSenha, item]));

  function proporcaoRapida(primeiro, segundo) {
    const contagem = new Map();
    for (const caractere of segundo) contagem.set(caractere, (contagem.get(caractere) || 0) + 1);
    let iguais = 0;
    for (const caractere of primeiro) {
      const disponiveis = contagem.get(caractere) || 0;
      if (disponiveis) {
        iguais += 1;
        contagem.set(caractere, disponiveis - 1);
      }
    }
    return primeiro.length + segundo.length ? (2 * iguais) / (primeiro.length + segundo.length) : 1;
  }

  function pareceDadoPessoal(senha) {
    const senhaNormalizada = senha.toLowerCase();
    return Array.from(document.querySelectorAll("[data-dado-senha]"), campo => campo.value.trim().toLowerCase())
      .filter(Boolean)
      .some(dado => {
        const partes = dado.split(/[^\p{L}\p{N}_]+/u).concat(dado);
        return partes.some(parte => {
          if (!parte) return false;
          const excedeLimite = senhaNormalizada.length >= 10 * parte.length && parte.length < 0.35 * senhaNormalizada.length;
          return !excedeLimite && proporcaoRapida(senhaNormalizada, parte) >= 0.7;
        });
      });
  }

  function atualizar(regra, valido) {
    const item = itens.get(regra);
    if (!item) return;
    const estado = reprovadas.has(regra) || !valido ? "invalido" : "atendido";
    item.dataset.estado = estado;
    item.querySelector(".requisito-senha__status").textContent = estado === "atendido" ? "Atendido" : "Falta";
  }

  function atualizarRequisitos() {
    const senha = campoSenha.value;
    const confirmacao = campoConfirmacao.value;
    atualizar("similaridade", senha.length > 0 && !pareceDadoPessoal(senha));
    atualizar("comprimento", Array.from(senha).length >= minimo);
    atualizar("numerica", senha.length > 0 && !/^\p{N}+$/u.test(senha));
    atualizar("confirmacao", senha.length > 0 && confirmacao.length > 0 && senha === confirmacao);

    const comum = itens.get("comum");
    if (comum) {
      comum.dataset.estado = reprovadas.has("comum") ? "invalido" : "servidor";
      comum.querySelector(".requisito-senha__status").textContent = reprovadas.has("comum") ? "Falta" : "Confere ao enviar";
    }
  }

  campoSenha.addEventListener("input", atualizarRequisitos);
  campoConfirmacao.addEventListener("input", atualizarRequisitos);
  document.querySelectorAll("[data-dado-senha]").forEach(campo => campo.addEventListener("input", atualizarRequisitos));
  atualizarRequisitos();
})();