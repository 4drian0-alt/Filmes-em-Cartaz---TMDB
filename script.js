function iniciarPagina() {
    buscarDados();
}

const URL_FILMES = "https://api.themoviedb.org/3/movie/now_playing";
const URL_GENERO = "https://api.themoviedb.org/3/genre/movie/list?language=pt-BR";
const listaFilmes = document.getElementById("listaFilmes");
const selectGenero = document.getElementById("filtroGenero");
const inputBusca = document.getElementById("filtro");
const mensagem = document.getElementById("mensagem");

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyNGI2MDRhOGRkMmRkOWY5OGIwNDdkYzRmNWRlYTMwNyIsIm5iZiI6MTc3NzU1OTUzMS41NjQ5OTk4LCJzdWIiOiI2OWYzNjdlYjZkNDY1NTZkOGViNzIxN2YiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.7npxWyEU6UXnx4APUvFFLrAUtpMmatya1bbelWCNzKY";

const opcoes = {
    method: "GET",
    headers: {
        accept: "application/json",
        Authorization: `Bearer ${TOKEN}`
    }
};
let todosFilmes = [];
let todosGeneros = [];

async function buscarGeneros() {
    const resposta = await fetch(URL_GENERO, opcoes);
    const dados = await resposta.json();
    return dados.genres;
}
function buscarNomesDosGeneros(filme, generos) {
    return filme.genre_ids
        .map(id => {
            const genero = generos.find(g => g.id === id);
            return genero ? genero.name : "Desconhecido";
        })
        .join(", ");
}
function montarImagemDoFilme(filme, generos) {

    const urlBaseImagem = "https://image.tmdb.org/t/p/w185";
    let imagemHTML = filme.poster_path
        ? `<img src="${urlBaseImagem + filme.poster_path}" alt="${filme.title}">`
        : `<p>Imagem não disponível</p>`;
    const nomesGeneros = buscarNomesDosGeneros(filme, generos);
    return `
        <div class="filme">
            ${imagemHTML}
            <h2>${filme.title}</h2>
            <p><strong>Gêneros:</strong> ${nomesGeneros}</p>
            <p>${filme.overview || "Sem descrição disponível"}</p>
        </div>
    `;
}
function mostraFilmes(filmes, generos) {

    listaFilmes.innerHTML = "";

    if (filmes.length === 0) {
        mensagem.innerText = "Nenhum filme encontrado.";
        return;
    } else if (filmes.length === 1) {
        mensagem.innerText = "1 filme encontrado.";
    } else {
        mensagem.innerText = `Exibindo ${filmes.length} filme(s).`;
    }

    let html = "";

    for (let i = 0; i < filmes.length; i++) {
        html += montarImagemDoFilme(filmes[i], generos);
    }

    listaFilmes.innerHTML = html;
}
function preencherFiltroGeneros(generos) {

    for (let i = 0; i < generos.length; i++) {
        const genero = generos[i];
        selectGenero.innerHTML += `
            <option value="${genero.id}">
                ${genero.name}
            </option>
        `;
    }
}
function aplicarFiltros() {

    const textoBusca = inputBusca.value.toLowerCase();
    const generoSelecionado = selectGenero.value;
    let filmesFiltrados = todosFilmes;

    if (textoBusca) {
        filmesFiltrados = filmesFiltrados.filter(filme =>
            filme.title.toLowerCase().includes(textoBusca) ||
            filme.overview.toLowerCase().includes(textoBusca)
        );
    }
    if (generoSelecionado) {
        filmesFiltrados = filmesFiltrados.filter(filme =>
            filme.genre_ids.includes(Number(generoSelecionado))
        );
    }
    mostraFilmes(filmesFiltrados, todosGeneros);
}
async function buscarDados() {

    try {
        mensagem.innerText = "Carregando filmes...";
        const [resFilmes, generos] = await Promise.all([
            fetch(URL_FILMES, opcoes).then(r => r.json()),
            buscarGeneros()
        ]);
        todosFilmes = resFilmes.results;
        todosGeneros = generos;
        preencherFiltroGeneros(generos);
        mostraFilmes(todosFilmes, todosGeneros);
    } catch (erro) {
        mensagem.innerText = "Erro ao carregar filmes.";
        console.error(erro);
    }
}

inputBusca.addEventListener("input", aplicarFiltros);
selectGenero.addEventListener("change", aplicarFiltros);


iniciarPagina();