// The page's texts in the server's language (TMDB_LANGUAGE, the language of the titles, synopses and genres),
// so the words around them match. The English text is the key; a language without an entry stays English.
// "{n}" in a text is filled in from vars.

const PT: Record<string, string> = {
  // header
  "Filter…": "Filtrar…",
  "Sort by": "Ordenar por",
  "Title (A–Z)": "Título (A–Z)",
  "Year (newest)": "Ano (mais novos)",
  "Year (oldest)": "Ano (mais antigos)",
  "Recently added": "Adicionados recentemente",
  "Series & season": "Série e temporada",
  "Genre": "Gênero",
  "All genres": "Todos os gêneros",
  "Type": "Tipo",
  "All types": "Todos os tipos",
  "DVDs": "DVDs",
  "Music CDs": "CDs de música",
  "Look for new ISO files": "Procurar novos arquivos ISO",
  "Refresh": "Atualizar",
  "Connect to another server": "Conectar a outro servidor",
  "Server": "Servidor",
  // the eye button and the watched state
  "Watched": "Assistido",
  "Listened": "Ouvido",
  "watched": "assistido",
  "listened": "ouvido",
  "{n} disc": "{n} disco",
  "{n} discs": "{n} discos",
  "{shown} of {all}": "{shown} de {all}",
  "Watched and listened discs are hidden: click to show them": "Os discos assistidos e ouvidos estão ocultos: clique para mostrá-los",
  "Watched and listened discs are shown: click to hide them": "Os discos assistidos e ouvidos estão visíveis: clique para ocultá-los",
  "Watched discs are hidden: click to show them": "Os discos assistidos estão ocultos: clique para mostrá-los",
  "Watched discs are shown: click to hide them": "Os discos assistidos estão visíveis: clique para ocultá-los",
  "Listened discs are hidden: click to show them": "Os discos ouvidos estão ocultos: clique para mostrá-los",
  "Listened discs are shown: click to hide them": "Os discos ouvidos estão visíveis: clique para ocultá-los",
  "Hide watched": "Ocultar assistidos",
  "Hide listened": "Ocultar ouvidos",
  "Hide watched and listened": "Ocultar assistidos e ouvidos",
  // sections and cards
  "Continue watching": "Continuar assistindo",
  "Continue listening": "Continuar ouvindo",
  "Continue": "Continuar",
  "Continue at {time}": "Continuar em {time}",
  "Continue: track {n} · {time}": "Continuar: faixa {n} · {time}",
  "Continue disc {n}": "Continuar disco {n}",
  "{n} track": "{n} faixa",
  "{n} tracks": "{n} faixas",
  "Season {n}": "Temporada {n}",
  "S{n}": "T{n}",
  "D{n}": "D{n}",
  "{name} – Season {n}": "{name} – Temporada {n}",
  "{seen}/{all} watched": "{seen}/{all} assistidos",
  "{n} watched": "{n} assistidos",
  "E: edit · W: {word}": "E: editar · W: {word}",
  "Start over": "Começar do início",
  "Remove from Continue watching (starts over next time)": "Remover de Continuar assistindo (começa do início na próxima vez)",
  "Remove from Continue listening (starts over next time)": "Remover de Continuar ouvindo (começa do início na próxima vez)",
  "Mark as {word}": "Marcar como {word}",
  "Mark as not {word}": "Marcar como não {word}",
  "Edit details": "Editar detalhes",
  "Close": "Fechar",
  // library messages
  "Could not open the disc.": "Não foi possível abrir o disco.",
  "Could not save. Please try again.": "Não foi possível salvar. Tente novamente.",
  "Could not load the library. Is the service running?": "Não foi possível carregar a biblioteca. O serviço está rodando?",
  "Nothing found. Put DVD {iso} files in your DVD folder and audio CD {cue} files in your CD folder, then click {refresh}. Folders in use (inside the container): {dirs}":
    "Nada encontrado. Coloque arquivos {iso} de DVD na pasta de DVDs e arquivos {cue} de CDs de áudio na pasta de CDs, depois clique em {refresh}. Pastas em uso (dentro do contêiner): {dirs}",
  "Nothing matches these filters.": "Nada corresponde a esses filtros.",
  "Everything here has been played already. Click the eye button to show it.": "Tudo aqui já foi assistido ou ouvido. Clique no botão do olho para mostrar.",
  "Opening disc…": "Abrindo o disco…",
  // editor
  "Edit: {title}": "Editar: {title}",
  "label: {label}": "rótulo: {label}",
  "Current cover": "Capa atual",
  "Fill the space": "Preencher o espaço",
  "Change cover": "Trocar capa",
  "Choose online poster": "Escolher pôster online",
  "Remove custom cover": "Remover capa personalizada",
  "The new cover will be applied when you save.": "A nova capa será aplicada ao salvar.",
  "The custom cover will be removed when you save.": "A capa personalizada será removida ao salvar.",
  "Title": "Título",
  "Sort as": "Ordenar como",
  "(empty: by the title)": "(vazio: pelo título)",
  "Year": "Ano",
  "Season": "Temporada",
  "Disc": "Disco",
  "Genres": "Gêneros",
  "(comma-separated, or click below)": "(separados por vírgula, ou clique abaixo)",
  "Synopsis": "Sinopse",
  "Search online as": "Buscar online como",
  "Name of the series, film or album": "Nome da série, filme ou álbum",
  "Searching…": "Buscando…",
  "Search again": "Buscar de novo",
  "Clear edits": "Limpar edições",
  "Cancel": "Cancelar",
  "Save": "Salvar",
  "Could not save.": "Não foi possível salvar.",
  "Remove all edits for this disc (including watched status and custom cover)?":
    "Remover todas as edições deste disco (incluindo o status de assistido e a capa personalizada)?",
  "Nothing found. Try the name of the series or album alone.": "Nada encontrado. Tente só o nome da série ou do álbum.",
  "Found the album and its details, but no cover art exists for it online. You can upload one with “Change cover”.":
    "O álbum e os detalhes foram encontrados, mas não há capa para ele online. Você pode enviar uma em “Trocar capa”.",
  "Found. The cover and details were updated (your own edits still take priority).":
    "Encontrado. A capa e os detalhes foram atualizados (suas edições continuam valendo).",
  "Poster saved, but this disc’s own cover is still shown first. Remove it to see the poster.":
    "Pôster salvo, mas a capa própria deste disco continua aparecendo primeiro. Remova-a para ver o pôster.",
  "Poster saved.": "Pôster salvo.",
  // poster picker
  "Current match": "Resultado atual",
  "Posters of {name}": "Pôsteres de {name}",
  "Other titles found": "Outros títulos encontrados",
  "Titles found": "Títulos encontrados",
  "series": "série",
  "Pick a poster. One from another title also takes that title’s details.":
    "Escolha um pôster. Um de outro título também traz os detalhes desse título.",
  "No posters found. Try another name, e.g. the film alone or “Name (1997)”.":
    "Nenhum pôster encontrado. Tente outro nome, por exemplo só o filme ou “Nome (1997)”.",
  "This disc has its own cover, which is still shown first: remove it in the editor to see the poster.":
    "Este disco tem capa própria, que continua aparecendo primeiro: remova-a no editor para ver o pôster.",
  "Search failed.": "A busca falhou.",
  "Could not load the posters.": "Não foi possível carregar os pôsteres.",
  "Saving the poster…": "Salvando o pôster…",
  "Could not save the poster.": "Não foi possível salvar o pôster.",
  "Choose a poster: {title}": "Escolher um pôster: {title}",
  "Search": "Buscar",
  "Search for": "Buscar por",
  "Use this poster": "Usar este pôster",
  "Also use it for the other disc of this film": "Usar também no outro disco deste filme",
  "Also use it for the other disc of this season": "Usar também no outro disco desta temporada",
  "Also use it for the {n} other discs of this film": "Usar também nos outros {n} discos deste filme",
  "Also use it for the {n} other discs of this season": "Usar também nos outros {n} discos desta temporada",
  "Poster": "Pôster",
  "Loading…": "Carregando…",
  "All posters": "Todos os pôsteres",
};

const TABLES: Record<string, Record<string, string>> = { pt: PT };
const STORE = "streamisoLanguage";

function base(language: string | null | undefined): string {
  return String(language || "").toLowerCase().split(/[-_]/)[0];
}

function stored(): string {
  try {
    return localStorage.getItem(STORE) || "";
  } catch {
    return "";
  }
}

// Until the server says, the language it said last time, or else the browser's.
let table: Record<string, string> | undefined = TABLES[base(stored() || (typeof navigator !== "undefined" ? navigator.language : ""))];

/** The server's language ("pt-BR"); kept for the next visit, so the first paint is already in it. */
export function setLanguage(language: string | null | undefined): void {
  table = TABLES[base(language)];
  try {
    if (language) localStorage.setItem(STORE, language);
  } catch {
    /* no localStorage */
  }
}

/** The text in the page's language, with "{name}" filled in from vars. */
export function t(text: string, vars?: Record<string, string | number>): string {
  const s = (table && table[text]) || text;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}
