
/* =====================================
   APICULTURA EM GESTÃO
   Criadora: Josimária Reis Coelho
===================================== */

// BANCO DE DADOS LOCAL

let dados = JSON.parse(
    localStorage.getItem("apiculturaDados")
) || {
    apiarios: [],
    colmeias: [],
    inspecoes: [],
    producao: [],
    sanidade: [],
    financeiro: [],
    agenda: []
};
dados.apicultores = dados.apicultores || [];

// SALVAR DADOS


function salvarDados() {
    localStorage.setItem(
        "apiculturaDados",
        JSON.stringify(dados)
    );

    atualizarPainel();
    atualizarGraficosPainel();
}


// ATUALIZAR INDICADORES

function atualizarPainel() {

    document.getElementById("totalApiarios").textContent =
        dados.apiarios.length;

    document.getElementById("totalColmeias").textContent =
        dados.colmeias.length;

    let totalMel = dados.producao.reduce(
        (total, item) => total + Number(item.quantidade),
        0
    );

    document.getElementById("totalProducao").textContent =
        totalMel.toLocaleString("pt-BR") + " kg";

    let receitas = dados.financeiro
        .filter(item => item.tipo === "Receita")
        .reduce((total, item) => total + Number(item.valor), 0);

    let despesas = dados.financeiro
        .filter(item => item.tipo === "Despesa")
        .reduce((total, item) => total + Number(item.valor), 0);

    let saldo = receitas - despesas;

    document.getElementById("saldoFinanceiro").textContent =
        saldo.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
}
// CADASTRAR APICULTOR

function cadastrarApicultor() {
    let nome = document.getElementById("nomeApicultor").value.trim();
    let telefone = document.getElementById("telefoneApicultor").value.trim();
    let endereco = document.getElementById("enderecoApicultor").value.trim();

    if (!nome) {
        alert("Informe o nome do apicultor!");
        return;
    }

    dados.apicultores.push({
        id: Date.now(),
        nome: nome,
        telefone: telefone,
        endereco: endereco
    });

    salvarDados();

    document.getElementById("nomeApicultor").value = "";
    document.getElementById("telefoneApicultor").value = "";
    document.getElementById("enderecoApicultor").value = "";

    listarApicultores();

    alert("Apicultor cadastrado com sucesso!");
}
// LISTAR APICULTORES

function listarApicultores() {
    const area = document.getElementById("areaApicultores");
    if (!area) return;

    const lista = document.getElementById("listaApicultores");

    if (!lista) return;

    lista.innerHTML = "";

    if (dados.apicultores.length === 0) {
        lista.textContent = "Nenhum apicultor cadastrado.";
        return;
    }

    dados.apicultores.forEach(apicultor => {
        const cartao = document.createElement("div");
        cartao.className = "cartao";

        cartao.innerHTML = `
            <h3>🐝 ${escapar(apicultor.nome)}</h3>
            <p>Telefone: ${escapar(apicultor.telefone)}</p>
            <p>Endereço: ${escapar(apicultor.endereco)}</p>
        `;

        lista.appendChild(cartao);
    });
}
// CADASTRAR APIÁRIO


function cadastrarApiario() {
    let nome = prompt("Nome do apiário:");
    if (nome === null || !nome.trim()) return;

    let localizacao = prompt("Localização do apiário:");
    if (localizacao === null || !localizacao.trim()) return;

    let responsavel = prompt("Nome do responsável:") || "";

    let telefone = prompt("Telefone para contato:") || "";

    let observacoes = prompt("Observações sobre o apiário:") || "";

    dados.apiarios.push({
        id: Date.now(),
        nome: nome.trim(),
        localizacao: localizacao.trim(),
        responsavel: responsavel.trim(),
        telefone: telefone.trim(),
        observacoes: observacoes.trim(),
        data: new Date().toISOString().slice(0, 10)
    });

    salvarDados();
    listarApiarios();

    alert("Apiário cadastrado com sucesso!");
}

// LISTAR APIÁRIOS


function listarApiarios() {
    let area = document.getElementById("areaApiarios");

    if (!area) return;

    area.innerHTML = `
        <button onclick="cadastrarApiario()">
            + Cadastrar Apiário
        </button>

        <div id="listaApiarios"></div>
    `;

    let lista = document.getElementById("listaApiarios");

    if (dados.apiarios.length === 0) {
        lista.textContent = "Nenhum apiário cadastrado.";
        return;
    }

    dados.apiarios.forEach(apiario => {
        lista.innerHTML += `
            <div class="cartao">

                <h3>🐝 ${escapar(apiario.nome)}</h3>

                <p><strong>Localização:</strong>
                ${escapar(apiario.localizacao)}</p>

                <p><strong>Responsável:</strong>
                ${escapar(apiario.responsavel || "Não informado")}</p>

                <p><strong>Telefone:</strong>
                ${escapar(apiario.telefone || "Não informado")}</p>

                <p><strong>Observações:</strong>
                ${escapar(apiario.observacoes || "Nenhuma")}</p>

                <p><strong>Data do cadastro:</strong>
                ${escapar(apiario.data || "Não informada")}</p>

                <button onclick="excluirRegistro('apiarios', ${apiario.id})">
                    Excluir
                </button>

            </div>
        `;
    });
}


// CADASTRAR COLMEIA


function cadastrarColmeia() {
    if (dados.apiarios.length === 0) {
        alert("Primeiro cadastre um apiário!");
        return;
    }

    let codigo = prompt("Código ou identificação da colmeia:");

    if (codigo === null || !codigo.trim()) return;

    let listaApiarios = dados.apiarios.map((apiario, indice) =>
        `${indice + 1} - ${apiario.nome}`
    ).join("\n");

    let escolha = prompt(
        "Selecione o apiário da colmeia:\n" + listaApiarios
    );

    if (escolha === null) return;

    let indice = Number(escolha) - 1;

    if (
        !Number.isInteger(indice) ||
        indice < 0 ||
        indice >= dados.apiarios.length
    ) {
        alert("Apiário inválido!");
        return;
    }

    let apiario = dados.apiarios[indice];

    let tipo = prompt(
        "Tipo de colmeia:\n" +
        "1 - Langstroth\n" +
        "2 - Schenk\n" +
        "3 - Outra"
    );

    if (tipo === null) return;

    const tipos = {
        "1": "Langstroth",
        "2": "Schenk",
        "3": "Outra"
    };

    if (!tipos[tipo]) {
        alert("Tipo de colmeia inválido!");
        return;
    }

    let dataInstalacao = prompt(
        "Data de instalação (AAAA-MM-DD):",
        new Date().toISOString().slice(0, 10)
    );

    if (
        dataInstalacao === null ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dataInstalacao)
    ) {
        alert("Informe uma data válida!");
        return;
    }

    let situacao = prompt(
        "Situação da colmeia:\n" +
        "1 - Ativa\n" +
        "2 - Em desenvolvimento\n" +
        "3 - Inativa",
        "1"
    );

    if (situacao === null) return;

    const situacoes = {
        "1": "Ativa",
        "2": "Em desenvolvimento",
        "3": "Inativa"
    };

    if (!situacoes[situacao]) {
        alert("Situação inválida!");
        return;
    }

    let observacoes = prompt("Observações sobre a colmeia:") || "";

    dados.colmeias.push({
        id: Date.now(),
        codigo: codigo.trim(),
        apiarioId: apiario.id,
        apiarioNome: apiario.nome,
        tipo: tipos[tipo],
        dataInstalacao: dataInstalacao,
        situacao: situacoes[situacao],
        observacoes: observacoes.trim()
    });

    salvarDados();
    listarColmeias();

    alert("Colmeia cadastrada com sucesso!");
}


// LISTAR COLMEIAS


function listarColmeias() {
    let area = document.getElementById("areaColmeias");

    if (!area) return;

    area.innerHTML = `
        <button onclick="cadastrarColmeia()">
            + Cadastrar Colmeia
        </button>

        <div id="listaColmeias"></div>
    `;

    let lista = document.getElementById("listaColmeias");

    if (dados.colmeias.length === 0) {
        lista.textContent = "Nenhuma colmeia cadastrada.";
        return;
    }

    dados.colmeias.forEach(colmeia => {
        let cartao = document.createElement("div");
        cartao.className = "cartao";

        const campos = [
            ["Código", colmeia.codigo],
            ["Apiário", colmeia.apiarioNome || "Não informado"],
            ["Tipo", colmeia.tipo || "Não informado"],
            ["Instalação", colmeia.dataInstalacao || "Não informada"],
            ["Situação", colmeia.situacao || "Não informada"],
            ["Observações", colmeia.observacoes || "Nenhuma"]
        ];

        const titulo = document.createElement("h3");
        titulo.textContent = "🐝 Colmeia " + colmeia.codigo;

        cartao.appendChild(titulo);

        campos.forEach(([nome, valor]) => {
            const paragrafo = document.createElement("p");
            paragrafo.textContent = `${nome}: ${valor}`;
            cartao.appendChild(paragrafo);
        });

        const excluir = document.createElement("button");
        excluir.textContent = "Excluir";

        excluir.onclick = () => {
            if (confirm("Deseja excluir esta colmeia?")) {
                excluirRegistro("colmeias", colmeia.id);
            }
        };

        cartao.appendChild(excluir);
        lista.appendChild(cartao);
    });
}

// REGISTRAR PRODUÇÃO DE MEL

function cadastrarProducao() {

    let quantidade = Number(
        prompt("Quantidade de mel produzido em kg:")
    );

    if (!Number.isFinite(quantidade) || quantidade <= 0) {
        alert("Informe uma quantidade válida.");
        return;
    }

    dados.producao.push({
        id: Date.now(),
        quantidade: quantidade,
        data: new Date().toISOString().slice(0, 10)
    });

    salvarDados();
    listarProducao();

    alert("Produção registrada!");
}

// LISTAR PRODUÇÃO

function listarProducao() {

    let area = document.getElementById("areaProducao");

    area.innerHTML = `
        <button onclick="cadastrarProducao()">
            + Registrar Colheita
        </button>
        <div id="listaProducao"></div>
    `;

    let lista = document.getElementById("listaProducao");

    dados.producao.forEach(item => {

        lista.innerHTML += `
            <div class="cartao">
                <h3>${item.quantidade} kg de mel</h3>
                <p>Data: ${escapar(item.data)}</p>

                <button onclick="excluirRegistro('producao', ${item.id})">
                    Excluir
                </button>
            </div>
        `;

    });
}

// EXCLUIR REGISTROS

function excluirRegistro(categoria, id) {

    if (!dados[categoria]) return;

    if (!confirm("Deseja realmente excluir este registro?")) {
        return;
    }

    dados[categoria] = dados[categoria].filter(
        item => item.id !== id
    );

    salvarDados();

    listarApiarios();
    listarColmeias();
    listarProducao();

    alert("Registro excluído!");
}

// PROTEGER TEXTO EXIBIDO NA PÁGINA

function escapar(texto) {

    return String(texto ?? "").replace(
        /[&<>"']/g,
        caractere => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caractere]
    );
}

// INICIALIZAR APLICATIVO

function iniciarAplicativo() {

    atualizarPainel();

    listarApiarios();
    listarColmeias();
    listarProducao();

}

/* =====================================
   MÓDULO DE INSPEÇÕES
   Apicultura em Gestão
===================================== */

// CADASTRAR INSPEÇÃO

function cadastrarInspecao() {

    if (dados.colmeias.length === 0) {
        alert("Cadastre uma colmeia primeiro!");
        return;
    }

    let lista = dados.colmeias.map(
        (c, i) => `${i + 1} - ${c.codigo}`
    ).join("\n");

    let escolha = Number(prompt(
        "Selecione a colmeia:\n" + lista
    ));

    if (
        !Number.isInteger(escolha) ||
        escolha < 1 ||
        escolha > dados.colmeias.length
    ) return;

    let colmeia = dados.colmeias[escolha - 1];

    let rainha = prompt(
        "A rainha foi observada?\nSim / Não / Não verificado"
    );

    if (rainha === null) return;

    let postura = prompt(
        "Como está a postura da rainha?\nBoa / Regular / Baixa / Ausente"
    );

    if (postura === null) return;

    let crias = prompt(
        "Como está a área de crias?\nBoa / Regular / Baixa / Ausente"
    );

    if (crias === null) return;

    let alimento = prompt(
        "Como estão as reservas de alimento?\nSuficientes / Atenção / Insuficientes"
    );

    if (alimento === null) return;

    let comportamento = prompt(
        "Comportamento das abelhas:\nCalmo / Defensivo / Agitado"
    );

    if (comportamento === null) return;

    let observacoes = prompt(
        "Digite suas observações:"
    );

    if (observacoes === null) return;

    let inspecao = {
        id: Date.now(),
        colmeiaId: colmeia.id,
        codigo: colmeia.codigo,
        data: new Date().toISOString().slice(0, 10),
        rainha: rainha,
        postura: postura,
        crias: crias,
        alimento: alimento,
        comportamento: comportamento,
        observacoes: observacoes
    };

    dados.inspecoes.push(inspecao);

    salvarDados();
    listarInspecoes();

    alert("Inspeção registrada com sucesso!");
}

// LISTAR INSPEÇÕES

function listarInspecoes() {

    let area = document.getElementById("areaInspecoes");

    if (!area) return;

    area.innerHTML = "";

    let botao = document.createElement("button");

    botao.textContent = "+ Nova Inspeção";
    botao.onclick = cadastrarInspecao;

    area.appendChild(botao);

    if (dados.inspecoes.length === 0) {

        area.innerHTML += `
            <p>Nenhuma inspeção registrada.</p>
        `;

        return;
    }

    dados.inspecoes.slice().reverse().forEach(item => {

        let cartao = document.createElement("div");

        cartao.className = "cartao";

        let titulo = document.createElement("h3");
        titulo.textContent = "Colmeia: " + item.codigo;

        let informacoes = document.createElement("p");

        informacoes.textContent =
            "Data: " + item.data +
            " | Rainha: " + item.rainha +
            " | Postura: " + item.postura +
            " | Crias: " + item.crias +
            " | Alimento: " + item.alimento +
            " | Comportamento: " + item.comportamento;

        let observacao = document.createElement("p");
        observacao.textContent =
            "Observações: " + item.observacoes;

        let excluir = document.createElement("button");

        excluir.textContent = "Excluir inspeção";

        excluir.onclick = () => {

            if (confirm("Deseja excluir esta inspeção?")) {

                dados.inspecoes = dados.inspecoes.filter(
                    x => x.id !== item.id
                );

                salvarDados();
                listarInspecoes();
            }
        };

        cartao.appendChild(titulo);
        cartao.appendChild(informacoes);
        cartao.appendChild(observacao);
        cartao.appendChild(excluir);

        area.appendChild(cartao);

    });
}

function cadastrarSanidade() {
    if (dados.colmeias.length === 0) {
        alert("Cadastre uma colmeia antes de continuar.");
        return;
    }

    let lista = dados.colmeias.map((c, i) =>
        `${i + 1} - ${c.codigo}`
    ).join("\n");

    let escolha = prompt(
        "Selecione a colmeia pelo número:\n" + lista
    );

    if (escolha === null) return;

    let indice = Number(escolha) - 1;

    if (!Number.isInteger(indice) ||
        indice < 0 ||
        indice >= dados.colmeias.length) {
        alert("Colmeia inválida.");
        return;
    }

    let colmeia = dados.colmeias[indice];

    let tipo = prompt(
        "Tipo de registro:\n" +
        "1 - Alimentação\n" +
        "2 - Tratamento\n" +
        "3 - Praga ou doença\n" +
        "4 - Manejo preventivo\n" +
        "5 - Outro"
    );

    if (tipo === null) return;

    const tipos = {
        "1": "Alimentação",
        "2": "Tratamento",
        "3": "Praga ou doença",
        "4": "Manejo preventivo",
        "5": "Outro"
    };

    if (!tipos[tipo]) {
        alert("Tipo de registro inválido.");
        return;
    }

    let descricao = prompt("Descreva o procedimento ou ocorrência:");
    if (descricao === null || !descricao.trim()) return;

    let produto = prompt("Produto utilizado (se houver):") || "";
    let quantidade = prompt("Quantidade ou dosagem (se houver):") || "";
    let data = prompt(
        "Data do registro (AAAA-MM-DD):",
        new Date().toISOString().slice(0, 10)
    );

    if (data === null || !data.trim()) return;

    let observacoes = prompt("Observações adicionais:") || "";
    let acompanhamento = prompt(
        "Situação:\n1 - Em acompanhamento\n2 - Concluído",
        "1"
    );

    if (acompanhamento === null) return;

    if (!["1", "2"].includes(acompanhamento)) {
        alert("Situação inválida.");
        return;
    }

    dados.sanidade.push({
        id: Date.now(),
        colmeiaId: colmeia.id,
        codigo: colmeia.codigo,
        tipo: tipos[tipo],
        descricao: descricao.trim(),
        produto,
        quantidade,
        data,
        observacoes,
        situacao: acompanhamento === "1"
            ? "Em acompanhamento"
            : "Concluído"
    });

    salvarDados();
    listarSanidade();

    alert("Registro salvo com sucesso!");
}

function listarSanidade() {
    const area = document.getElementById("areaSanidade");
    if (!area) return;

    area.innerHTML = "";

    if (dados.sanidade.length === 0) {
        area.textContent = "Nenhum registro de sanidade ou alimentação cadastrado.";
        return;
    }

    [...dados.sanidade]
        .sort((a, b) => b.id - a.id)
        .forEach(registro => {
            const card = document.createElement("div");
            card.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent = `Colmeia: ${registro.codigo}`;

            const detalhes = document.createElement("p");
            detalhes.textContent =
                `Tipo: ${registro.tipo} | Data: ${registro.data}`;

            const descricao = document.createElement("p");
            descricao.textContent = `Descrição: ${registro.descricao}`;

            const produto = document.createElement("p");
            produto.textContent =
                `Produto: ${registro.produto || "Não informado"}`;

            const quantidade = document.createElement("p");
            quantidade.textContent =
                `Quantidade/dosagem: ${registro.quantidade || "Não informada"}`;

            const observacoes = document.createElement("p");
            observacoes.textContent =
                `Observações: ${registro.observacoes || "Nenhuma"}`;

            const situacao = document.createElement("p");
            situacao.textContent = `Situação: ${registro.situacao}`;

            const excluir = document.createElement("button");
            excluir.textContent = "Excluir registro";
            excluir.onclick = () => {
                if (confirm("Deseja excluir este registro?")) {
                    dados.sanidade = dados.sanidade.filter(
                        item => item.id !== registro.id
                    );

                    salvarDados();
                    listarSanidade();
                }
            };

            card.append(
                titulo,
                detalhes,
                descricao,
                produto,
                quantidade,
                observacoes,
                situacao,
                excluir
            );

            area.appendChild(card);
        });
}

function cadastrarFinanceiro() {
    let tipo = prompt(
        "Tipo de lançamento:\n1 - Receita\n2 - Despesa"
    );

    if (tipo === null) return;

    if (!["1", "2"].includes(tipo)) {
        alert("Tipo inválido.");
        return;
    }

    let descricao = prompt("Descrição do lançamento:");

    if (descricao === null || !descricao.trim()) return;

    let valorTexto = prompt("Valor em reais (exemplo: 150,50):");

    if (valorTexto === null) return;

    let valor = Number(
        valorTexto.replace(/\./g, "").replace(",", ".")
    );

    if (!Number.isFinite(valor) || valor <= 0) {
        alert("Informe um valor válido.");
        return;
    }

    let data = prompt(
        "Data do lançamento (AAAA-MM-DD):",
        new Date().toISOString().slice(0, 10)
    );

    if (data === null || !data.trim()) return;

    let categoria = prompt(
        "Categoria (exemplo: venda de mel, alimentação, equipamentos):"
    ) || "Outros";

    dados.financeiro.push({
        id: Date.now(),
        tipo: tipo === "1" ? "Receita" : "Despesa",
        descricao: descricao.trim(),
        valor: valor,
        data: data,
        categoria: categoria.trim()
    });

    salvarDados();
    listarFinanceiro();

    alert("Lançamento registrado com sucesso!");
}

function listarFinanceiro() {
    const area = document.getElementById("areaFinanceiro");
    if (!area) return;

    area.innerHTML = "";

    let receitas = dados.financeiro
        .filter(item => item.tipo === "Receita")
        .reduce((total, item) => total + Number(item.valor), 0);

    let despesas = dados.financeiro
        .filter(item => item.tipo === "Despesa")
        .reduce((total, item) => total + Number(item.valor), 0);

    let saldo = receitas - despesas;

    const resumo = document.createElement("div");
    resumo.className = "card";

    const textoResumo = document.createElement("p");
    textoResumo.textContent =
        `Receitas: ${formatarMoeda(receitas)} | ` +
        `Despesas: ${formatarMoeda(despesas)} | ` +
        `Saldo: ${formatarMoeda(saldo)}`;

    resumo.appendChild(textoResumo);
    area.appendChild(resumo);

    if (dados.financeiro.length === 0) {
        const vazio = document.createElement("p");
        vazio.textContent = "Nenhum lançamento financeiro cadastrado.";
        area.appendChild(vazio);
        return;
    }

    [...dados.financeiro]
        .sort((a, b) => b.id - a.id)
        .forEach(registro => {
            const card = document.createElement("div");
            card.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent = registro.descricao;

            const detalhes = document.createElement("p");
            detalhes.textContent =
                `${registro.tipo} | ${registro.categoria} | ${registro.data}`;

            const valor = document.createElement("p");
            valor.textContent = formatarMoeda(registro.valor);

            const excluir = document.createElement("button");
            excluir.textContent = "Excluir lançamento";

            excluir.onclick = () => {
                if (confirm("Deseja excluir este lançamento?")) {
                    dados.financeiro = dados.financeiro.filter(
                        item => item.id !== registro.id
                    );

                    salvarDados();
                    listarFinanceiro();
                }
            };

            card.append(titulo, detalhes, valor, excluir);
            area.appendChild(card);
        });
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function cadastrarAgenda() {
    let titulo = prompt("Nome da atividade ou compromisso:");

    if (titulo === null || !titulo.trim()) return;

    let descricao = prompt("Descrição da atividade:") || "";

    let data = prompt(
        "Data do compromisso (AAAA-MM-DD):",
        new Date().toISOString().slice(0, 10)
    );

    if (data === null || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        alert("Informe uma data válida no formato AAAA-MM-DD.");
        return;
    }

    let hora = prompt("Horário (exemplo: 08:00):") || "";

    let local = prompt("Apiário ou local da atividade:") || "";

    dados.agenda.push({
        id: Date.now(),
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        data,
        hora,
        local: local.trim(),
        concluido: false
    });

    salvarDados();
    listarAgenda();

    alert("Compromisso cadastrado com sucesso!");
}

function listarAgenda() {
    const area = document.getElementById("areaAgenda");
    if (!area) return;

    area.innerHTML = "";

    if (dados.agenda.length === 0) {
        area.textContent = "Nenhum compromisso cadastrado.";
        return;
    }

    [...dados.agenda]
        .sort((a, b) => {
            const dataA = `${a.data} ${a.hora || "00:00"}`;
            const dataB = `${b.data} ${b.hora || "00:00"}`;
            return dataA.localeCompare(dataB);
        })
        .forEach(item => {
            const card = document.createElement("div");
            card.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent = item.titulo;

            const data = document.createElement("p");
            data.textContent = `Data: ${item.data}`;

            const hora = document.createElement("p");
            hora.textContent = `Horário: ${item.hora || "Não informado"}`;

            const local = document.createElement("p");
            local.textContent = `Local: ${item.local || "Não informado"}`;

            const descricao = document.createElement("p");
            descricao.textContent = `Descrição: ${item.descricao || "Nenhuma"}`;

            const situacao = document.createElement("p");
            situacao.textContent = item.concluido
                ? "Situação: Concluído"
                : "Situação: Pendente";

            const concluir = document.createElement("button");
            concluir.textContent = item.concluido
                ? "Marcar como pendente"
                : "Marcar como concluído";

            concluir.onclick = () => {
                item.concluido = !item.concluido;
                salvarDados();
                listarAgenda();
            };

            const excluir = document.createElement("button");
            excluir.textContent = "Excluir compromisso";

            excluir.onclick = () => {
                if (confirm("Deseja excluir este compromisso?")) {
                    dados.agenda = dados.agenda.filter(
                        registro => registro.id !== item.id
                    );

                    salvarDados();
                    listarAgenda();
                }
            };

            card.append(
                titulo,
                data,
                hora,
                local,
                descricao,
                situacao,
                concluir,
                excluir
            );

            area.appendChild(card);
        });
}

function gerarRelatorios() {
    const area = document.getElementById("areaRelatorios");
    if (!area) return;

    area.innerHTML = "";

    const totalApiarios = dados.apiarios.length;
    const totalColmeias = dados.colmeias.length;
    const totalInspecoes = dados.inspecoes.length;
    const totalSanidade = dados.sanidade.length;
    const totalCompromissos = dados.agenda.length;

    const totalMel = dados.producao.reduce(
        (total, item) => total + Number(item.quantidade || 0),
        0
    );

    const receitas = dados.financeiro
        .filter(item => item.tipo === "Receita")
        .reduce((total, item) => total + Number(item.valor || 0), 0);

    const despesas = dados.financeiro
        .filter(item => item.tipo === "Despesa")
        .reduce((total, item) => total + Number(item.valor || 0), 0);

    const saldo = receitas - despesas;

    const indicadores = [
        ["Total de apiários", totalApiarios],
        ["Total de colmeias", totalColmeias],
        ["Inspeções realizadas", totalInspecoes],
        ["Registros de sanidade e alimentação", totalSanidade],
        ["Compromissos cadastrados", totalCompromissos],
        ["Produção total de mel", totalMel.toLocaleString("pt-BR") + " kg"],
        ["Receitas", formatarMoeda(receitas)],
        ["Despesas", formatarMoeda(despesas)],
        ["Saldo financeiro", formatarMoeda(saldo)]
    ];

    const titulo = document.createElement("h3");
    titulo.textContent = "Resumo geral da apicultura";

    area.appendChild(titulo);

    indicadores.forEach(([nome, valor]) => {
        const card = document.createElement("div");
        card.className = "card";

        const descricao = document.createElement("h3");
        descricao.textContent = nome;

        const resultado = document.createElement("p");
        resultado.textContent = valor;

        card.append(descricao, resultado);
        area.appendChild(card);
    });

    const dataRelatorio = document.createElement("p");
    dataRelatorio.textContent =
        "Relatório gerado em: " +
        new Date().toLocaleDateString("pt-BR");

    area.appendChild(dataRelatorio);
}

function exportarBackup() {
    const conteudo = JSON.stringify(dados, null, 2);

    const arquivo = new Blob(
        [conteudo],
        { type: "application/json" }
    );

    const link = document.createElement("a");

    const url = URL.createObjectURL(arquivo);

    link.href = url;

    link.download =
        "backup-apicultura-" +
        new Date().toISOString().slice(0, 10) +
        ".json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    document.getElementById("mensagemBackup").textContent =
        "Backup baixado com sucesso!";
}

function importarBackup() {
    const arquivo = document.getElementById("arquivoBackup").files[0];

    const mensagem = document.getElementById("mensagemBackup");

    if (!arquivo) {
        mensagem.textContent = "Selecione um arquivo de backup.";
        return;
    }

    const leitor = new FileReader();

    leitor.onload = function(evento) {
        try {
            const backup = JSON.parse(evento.target.result);

            const categorias = [
                "apiarios",
                "colmeias",
                "inspecoes",
                "producao",
                "sanidade",
                "financeiro",
                "agenda"
            ];

            const valido = backup &&
                typeof backup === "object" &&
                categorias.every(categoria =>
                    Array.isArray(backup[categoria])
                );

            if (!valido) {
                throw new Error("Arquivo de backup inválido.");
            }

            if (!confirm(
                "Atenção! Restaurar este backup substituirá os dados atuais. Deseja continuar?"
            )) {
                return;
            }

            dados = backup;

            salvarDados();

            listarApiarios();
            listarColmeias();
            listarProducao();
            listarInspecoes();
            listarSanidade();
            listarFinanceiro();
            listarAgenda();
            gerarRelatorios();

            mensagem.textContent =
                "Backup restaurado com sucesso!";

        } catch (erro) {
            mensagem.textContent =
                "Não foi possível restaurar. Verifique o arquivo.";
        }
    };

    leitor.readAsText(arquivo);
}

function atualizarGraficosPainel() {
    const area = document.getElementById("graficosPainel");

    if (!area) return;

    area.innerHTML = "";

    const indicadores = [
        { nome: "Apiários", total: dados.apiarios.length },
        { nome: "Colmeias", total: dados.colmeias.length },
        { nome: "Inspeções", total: dados.inspecoes.length },
        { nome: "Sanidade e alimentação", total: dados.sanidade.length },
        { nome: "Compromissos", total: dados.agenda.length }
    ];

    const maior = Math.max(
        ...indicadores.map(item => item.total),
        1
    );

    indicadores.forEach(item => {
        const grupo = document.createElement("div");
        grupo.className = "barra-grupo";

        const titulo = document.createElement("div");
        titulo.className = "barra-titulo";
        titulo.textContent = item.nome;

        const quantidade = document.createElement("strong");
        quantidade.textContent = item.total;

        const linha = document.createElement("div");
        linha.className = "barra-fundo";

        const barra = document.createElement("div");
        barra.className = "barra-valor";

        barra.style.width =
            (item.total / maior * 100) + "%";

        linha.appendChild(barra);

        const cabecalho = document.createElement("div");
        cabecalho.className = "barra-cabecalho";

        cabecalho.append(titulo, quantidade);

        grupo.append(cabecalho, linha);
        area.appendChild(grupo);
    });
}

// EXECUTAR

iniciarAplicativo();
listarInspecoes();
listarSanidade();
listarFinanceiro();
listarAgenda();
gerarRelatorios();



