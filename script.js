
// Endereço da API
const API = "https://sistema-alunos-backend.vercel.app/alunos";

// Elementos da página
const form = document.getElementById("form-aluno");
const lista = document.getElementById("lista-alunos");
const pesquisa = document.getElementById("pesquisa");
const mensagem = document.getElementById("mensagem");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");

let alunos = [];

// Comunicação com o back-end
async function requisicao(url, opcoes = {}) {
    const resposta = await fetch(url, opcoes);
    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.erro || "Erro na operação");
    }

    return dados;
}

// Exibir mensagens
function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = tipo;
}

// Buscar alunos no banco de dados
async function carregarAlunos() {
    try {
        alunos = await requisicao(API);
        renderizarAlunos();
        atualizarEstatisticas();
    } catch (erro) {
        mostrarMensagem("Erro ao carregar alunos: " + erro.message, "erro");
    }
}

// Atualizar contadores
function atualizarEstatisticas() {
    document.getElementById("total-alunos").textContent =
        alunos.length;

    const cursos = new Set(
        alunos.map(aluno => aluno.curso.trim().toLowerCase())
    );

    document.getElementById("total-cursos").textContent =
        cursos.size;
}

// Exibir alunos na tabela
function renderizarAlunos() {
    const termo = pesquisa.value.toLowerCase().trim();

    const filtrados = alunos.filter(aluno =>
        [aluno.nome, aluno.matricula, aluno.curso, aluno.email]
            .some(valor => valor.toLowerCase().includes(termo))
    );

    lista.replaceChildren();

    if (filtrados.length === 0) {
        const linha = lista.insertRow();
        const celula = linha.insertCell();

        celula.colSpan = 5;
        celula.className = "vazio";
        celula.textContent = "Nenhum aluno encontrado.";
        return;
    }

    filtrados.forEach(aluno => {
        const linha = lista.insertRow();

        [aluno.nome, aluno.matricula, aluno.curso, aluno.email]
            .forEach(valor => {
                linha.insertCell().textContent = valor;
            });

        const celula = linha.insertCell();
        const acoes = document.createElement("div");
        acoes.className = "acoes";

        const editar = document.createElement("button");
        editar.textContent = "Editar";
        editar.className = "btn-editar";
        editar.onclick = () => editarAluno(aluno.id);

        const excluir = document.createElement("button");
        excluir.textContent = "Excluir";
        excluir.className = "btn-excluir";
        excluir.onclick = () => excluirAluno(aluno.id);

        acoes.append(editar, excluir);
        celula.appendChild(acoes);
    });
}

// Cadastrar ou atualizar aluno
form.addEventListener("submit", async evento => {
    evento.preventDefault();

    const id = document.getElementById("aluno-id").value;

    const aluno = {
        nome: document.getElementById("nome").value.trim(),
        matricula: document.getElementById("matricula").value.trim(),
        curso: document.getElementById("curso").value.trim(),
        email: document.getElementById("email").value.trim()
    };

    btnSalvar.disabled = true;

    try {
        await requisicao(id ? `${API}/${id}` : API, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(aluno)
        });

        limparFormulario();

        mostrarMensagem(
            id ? "Aluno atualizado com sucesso!" :
                "Aluno cadastrado com sucesso!",
            "sucesso"
        );

        await carregarAlunos();

    } catch (erro) {
        mostrarMensagem(erro.message, "erro");
    } finally {
        btnSalvar.disabled = false;
    }
});

// Preencher formulário para edição
function editarAluno(id) {
    const aluno = alunos.find(item => item.id === id);

    if (!aluno) return;

    document.getElementById("aluno-id").value = aluno.id;
    document.getElementById("nome").value = aluno.nome;
    document.getElementById("matricula").value = aluno.matricula;
    document.getElementById("curso").value = aluno.curso;
    document.getElementById("email").value = aluno.email;

    document.getElementById("titulo-formulario").textContent =
        "Editar aluno";

    btnSalvar.textContent = "Salvar alterações";
    btnCancelar.hidden = false;

    mostrarMensagem("", "");

    form.scrollIntoView({ behavior: "smooth" });
}

// Excluir aluno
async function excluirAluno(id) {
    if (!confirm("Deseja realmente excluir este aluno?")) {
        return;
    }

    try {
        await requisicao(`${API}/${id}`, {
            method: "DELETE"
        });

        if (document.getElementById("aluno-id").value === String(id)) {
            limparFormulario();
        }

        mostrarMensagem("Aluno excluído com sucesso!", "sucesso");

        await carregarAlunos();

    } catch (erro) {
        mostrarMensagem(erro.message, "erro");
    }
}

// Limpar formulário
function limparFormulario() {
    form.reset();

    document.getElementById("aluno-id").value = "";

    document.getElementById("titulo-formulario").textContent =
        "Cadastrar aluno";

    btnSalvar.textContent = "Cadastrar aluno";
    btnCancelar.hidden = true;
}

// Cancelar edição
btnCancelar.addEventListener("click", () => {
    limparFormulario();
    mostrarMensagem("", "");
});

// Pesquisa em tempo real
pesquisa.addEventListener("input", renderizarAlunos);

// Carregar dados ao abrir o site
carregarAlunos();
