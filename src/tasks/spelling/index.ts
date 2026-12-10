import { escapeHtml, getBool, getString } from '../../core/options';
import { pickDistinct } from '../../core/rng';
import type { Options, TaskModule } from '../../core/types';

/** Spelling difficulty: which pair of letters the pupil must choose between. */
export type GapKind = 'rz' | 'u' | 'h';

const KIND_OF: Record<string, GapKind> = { rz: 'rz', ż: 'rz', ó: 'u', u: 'u', ch: 'h', h: 'h' };
const HINT: Record<GapKind, string> = { rz: 'rz / ż', u: 'ó / u', h: 'ch / h' };

export type Length = 'short' | 'medium' | 'long';

/** How many texts of each length fit on one A4 page. */
const PER_PAGE: Record<Length, number> = { short: 3, medium: 2, long: 1 };
const LENGTH_LABEL: Record<Length, string> = { short: 'Krótki', medium: 'Średni', long: 'Długi' };

export interface DictationText {
  id: string;
  length: Length;
  title: string;
  /** Every rz/ż, ó/u, ch/h is in brackets; only brackets of the chosen kinds become gaps. */
  body: string;
}

export const TEXTS: DictationText[] = [
  // --- short ---
  {
    id: 'kot',
    length: 'short',
    title: 'Kot Mruczek',
    body: 'Mr[u]czek to d[u][ż]y r[u]dy kot. L[u]bi spać na ciepłym piec[u]. Gdy [ch]ce jeść, głośno mr[u]czy i ociera się o nogi.',
  },
  {
    id: 'deszcz',
    length: 'short',
    title: 'Deszcz',
    body: 'Od rana pada deszcz. Na [u]licy są d[u][ż]e kał[u][ż]e. [H]ania wło[ż]yła kalosze i wzięła parasol. Teraz mo[ż]e skakać po wodzie.',
  },
  {
    id: 'ptaki',
    length: 'short',
    title: 'Ptaki zimą',
    body: 'Zimą ptaki sz[u]kają jedzenia. Wr[ó]ble i sikorki p[rz]ylat[u]ją do karmnika. Tomek sypie im ziarno i kawałki [ch]leba.',
  },
  {
    id: 'laka',
    length: 'short',
    title: 'Na łące',
    body: 'Na łące rosną [ż][ó]łte kwiaty. Nad nimi b[rz]ęczą pszczoły. Ola i [H]enio le[ż]ą na koc[u] i pat[rz]ą w niebo.',
  },
  {
    id: 'pies',
    length: 'short',
    title: 'Mój pies',
    body: 'Mam psa, kt[ó]ry nazywa się B[u]rek. Codziennie wy[ch]odzę z nim na spacer. B[u]rek l[u]bi gonić piłkę. To m[ó]j najlepszy p[rz]yjaciel.',
  },
  {
    id: 'sniadanie',
    length: 'short',
    title: 'Śniadanie',
    body: 'Rano mama zrobiła [ch]r[u]piące g[rz]anki. Do picia była ciepła [h]erbata z cytryną. Na stole stał te[ż] mi[ó]d. Wszystkim bardzo smakowało.',
  },
  // --- medium ---
  {
    id: 'zima',
    length: 'medium',
    title: 'Zimowy poranek',
    body: 'Rano spadł świe[ż]y śnieg. Ola wło[ż]yła ciepłą k[u]rtkę, czapkę i rękawiczki. Razem z bratem [ch]ciała zrobić bałwana. Dzieci t[u]rlały d[u][ż]e k[u]le, a pies skakał wok[ó]ł ni[ch]. Bałwan dostał nos z mar[ch]ewki i stary kapel[u]sz. Na koniec dzieci wypiły gorącą [h]erbatę z miodem.',
  },
  {
    id: 'las',
    length: 'medium',
    title: 'W lesie',
    body: 'W sobotę [ch]łopcy poszli z dziadkiem do las[u]. Pod wysoką sosną rosły [rz]ędem g[rz]yby. Ja[rz]ębina miała czerwone owoce. Na gałęzi siedziała r[u]da wiewi[ó]rka. Nagle z k[rz]ak[ó]w wyszedł je[ż]. Dziadek pokazał wn[u]kom mrowisko pełne mr[ó]wek. Wieczorem w kosz[u] było d[u][ż]o g[rz]yb[ó]w.',
  },
  {
    id: 'wies',
    length: 'medium',
    title: 'Na wsi',
    body: 'Latem Zosia poje[ch]ała do babci na wieś. Na podw[ó]rk[u] biegały k[u]ry i kaczki. Babcia [h]od[u]je te[ż] kr[ó]liki i kozy. Zosia co rano zbierała jajka i karmiła [ż][ó]łte k[u]rczęta. Wieczorem sł[u][ch]ała, jak w trawie grają koniki polne. Na po[ż]egnanie babcia dała jej słoik malinowego sok[u].',
  },
  {
    id: 'urodziny',
    length: 'medium',
    title: 'Urodziny',
    body: 'W piątek K[u]ba miał [u]rodziny. Mama [u]piekła d[u][ż]y tort z tr[u]skawkami. P[rz]yszli koledzy z klasy. Ka[ż]dy p[rz]yni[ó]sł mały prezent. Najbardziej spodobał się K[u]bie [ż][ó]łty [h]elikopter. Dzieci śpiewały, grały w gry i głośno się śmiały. Na koniec wszyscy zjedli po kawałk[u] tort[u].',
  },
  {
    id: 'jesien',
    length: 'medium',
    title: 'Jesień w parku',
    body: 'Jesienią park wygląda pięknie. Liście na d[rz]ewa[ch] są [ż][ó]łte, czerwone i brązowe. Wiatr [h][u]śta gałęziami, a w kał[u][ż]a[ch] odbijają się [ch]m[u]ry. Ania zbiera kasztany i [ż]ołędzie. Jej młodszy brat skacze po liścia[ch] i głośno [h]ałas[u]je. W dom[u] dzieci zrobią z nic[h] l[u]dziki i zwie[rz]ątka.',
  },
  {
    id: 'morze',
    length: 'medium',
    title: 'Nad morzem',
    body: 'W wakacje poje[ch]aliśmy nad mo[rz]e. Codziennie b[u]dowałem zamki z piask[u]. Mama czytała ksią[ż]kę pod parasolem, a tata pływał w zimnej wodzie. Nad pla[ż]ą krą[ż]yły mewy. Wieczorem zbieraliśmy m[u]szelki i oglądaliśmy za[ch][ó]d słońca. To były wspaniałe wakacje!',
  },
  {
    id: 'sklep',
    length: 'medium',
    title: 'W sklepie',
    body: 'Mama poprosiła Jasia o zrobienie zak[u]p[ó]w. Jaś wziął kosz i pobiegł do sklep[u]. K[u]pił [ch]leb, masło, ser i dwa kilogramy jabłek. Pani sp[rz]edawczyni dała m[u] resztę i [u]śmie[ch]nęła się. W drodze powrotnej [ch]łopiec spotkał kolegę z klasy. Razem wr[ó]cili do dom[u].',
  },
  // --- long ---
  {
    id: 'gory',
    length: 'long',
    title: 'Wycieczka w góry',
    body: 'W wakacje cała rodzina poje[ch]ała w g[ó]ry. Pierwszego dnia wyr[u]szyliśmy na wysoki szczyt. Ście[ż]ka prowadziła p[rz]ez las i kamienistą łąkę. Po drodze widzieliśmy wiewi[ó]rkę i [ż][ó]łtego motyla. Tata ni[ó]sł plecak z kanapkami, a mama termos z gorącą [h]erbatą. Na g[ó][rz]e wiał silny wiatr, ale widok był piękny. Daleko w dole widzieliśmy małe domki i krętą [rz]ekę. Odpoczywaliśmy na d[u][ż]ym kamieni[u] i jedliśmy kanapki. Wieczorem wszyscy byli bardzo zmęczeni, ale szczęśliwi.',
  },
  {
    id: 'szkola',
    length: 'long',
    title: 'Pierwszy dzień w szkole',
    body: 'We w[rz]eśniu Antek poszedł pierwszy raz do szkoły. Rano tro[ch]ę się bał. Mama odprowadziła go pod same d[rz]wi. W klasie czekała na dzieci miła pani Zofia. Na ściana[ch] wisiały kolorowe obrazki, a na p[ó]łka[ch] stały ksią[ż]ki. Pani pokazała dzieciom, gdzie będą siedzieć. Antek [u]siadł w ławce obok K[u]by. [Ch]łopcy od razu się pol[u]bili. Na p[rz]erwie razem grali w piłkę na boisk[u]. Po lekcja[ch] Antek opowiadał mamie, jak było wesoło. J[u][ż] nie m[ó]gł się doczekać j[u]tra.',
  },
  {
    id: 'burza',
    length: 'long',
    title: 'Burza',
    body: 'Było gorące, d[u]szne popoł[u]dnie. Nagle niebo zrobiło się ciemne, a wiatr zaczął szarpać gałęziami d[rz]ew. Zosia z bratem szybko wr[ó]ciła do dom[u]. Po [ch]wili zaczął padać deszcz. Na niebie błyskały pior[u]ny, a g[rz]moty były coraz głośniejsze. Pies s[ch]ował się pod ł[ó][ż]ko i ci[ch]o skomlał. Mama zapaliła świeczkę i opowiadała dzieciom bajki. Po godzinie b[u][rz]a [u]ci[ch]ła. Na niebie pojawiła się kolorowa tęcza. Wszyscy wybiegli na dw[ó]r, [ż]eby ją podziwiać.',
  },
  {
    id: 'zoo',
    length: 'long',
    title: 'Wizyta w zoo',
    body: 'W niedzielę poje[ch]aliśmy do zoo. Najpierw zobaczyliśmy [ż]yrafy, kt[ó]re jadły liście z wysoki[ch] d[rz]ew. Obok, w d[u][ż]ym basenie, pływały [h]ipopotamy. Małpy skakały po lina[ch] i głośno k[rz]yczały. Najbardziej podobały mi się małe pingwiny. [Ch]odziły śmiesznie, kołysząc się na boki. Potem karmiliśmy kozy w małej zagrodzie. Na koniec k[u]piłem pl[u]szowego [ż][ó]łwia. To był wspaniały dzień!',
  },
  {
    id: 'ciasto',
    length: 'long',
    title: 'Pieczenie ciasta',
    body: 'W sobotę babcia [u]czyła mnie piec ciasto. Najpierw [u]myłyśmy ręce i zało[ż]yłyśmy fart[u][ch]y. Do d[u][ż]ej miski wsypałam mąkę i c[u]kier. Babcia dodała jajka, masło i tro[ch]ę mleka. Mieszałam wszystko drewnianą ły[ż]ką tak dł[u]go, a[ż] ciasto było gładkie. Potem pokroiłyśmy jabłka i [u]ło[ż]yłyśmy je na wie[rz][ch][u]. Ciasto piekło się w piekarnik[u] p[rz]ez godzinę. W całym dom[u] pięknie pa[ch]niało. Szarlotka była pyszna, a babcia powiedziała, [ż]e jestem prawdziwą k[u][ch]arką.',
  },
];

/** Plain text, or a gap; `kind` is null for letters the teacher marked by hand. */
export type Part = string | { answer: string; kind: GapKind | null };

export interface DictationTask {
  title: string;
  paragraphs: Part[][];
}

/** Splits "g[ó]ra" into plain text and gaps. Brackets of kinds not in `kinds` are shown as plain letters. */
export function parseParts(text: string, kinds: GapKind[] | 'any'): { parts: Part[]; gaps: number } {
  const parts: Part[] = [];
  let gaps = 0;
  for (const m of text.matchAll(/\[([^\]]*)\]|[^[]+/g)) {
    if (m[1] === undefined) {
      parts.push(m[0]);
      continue;
    }
    const answer = m[1];
    const kind = KIND_OF[answer.toLowerCase()] ?? null;
    if (answer && (kinds === 'any' || (kind && kinds.includes(kind)))) {
      parts.push({ answer, kind });
      gaps++;
    } else {
      parts.push(answer);
    }
  }
  return { parts, gaps };
}

const KINDS: Record<string, GapKind[]> = {
  all: ['rz', 'u', 'h'],
  rz: ['rz'],
  u: ['u'],
  h: ['h'],
};

/** Turns a text into a task; null when the chosen kinds leave nothing to fill in. */
export function dictation(title: string, body: string, kinds: GapKind[] | 'any'): DictationTask | null {
  const paragraphs = body
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => parseParts(p, kinds));
  if (!paragraphs.some((p) => p.gaps)) return null;
  return { title, paragraphs: paragraphs.map((p) => p.parts) };
}

const custom = (o: Options) => getString(o, 'custom').trim();
const chosen = (o: Options) => TEXTS.find((t) => t.id === getString(o, 'text'));
const lengthOf = (o: Options): Length => {
  const v = getString(o, 'length');
  return v === 'short' || v === 'long' ? v : 'medium';
};

/** Number of texts on the page. */
export function textsPerPage(o: Options): number {
  return custom(o) || chosen(o) ? 1 : PER_PAGE[lengthOf(o)];
}

export function generateDictation(rng: () => number, o: Options): DictationTask[] {
  const kinds = KINDS[getString(o, 'set')] ?? KINDS.all;
  const own = custom(o);
  if (own) {
    const t = dictation('', own, 'any');
    return t ? [t] : [];
  }
  const one = chosen(o);
  const source = one ? [one] : TEXTS.filter((t) => t.length === lengthOf(o));
  const pool = source.map((t) => dictation(t.title, t.body, kinds)).filter((t): t is DictationTask => t !== null);
  return pickDistinct(rng, pool, textsPerPage(o));
}

function partsHtml(parts: Part[], hints: boolean): string {
  return parts
    .map((p) =>
      typeof p === 'string'
        ? escapeHtml(p)
        : `<span class="gap">${hints && p.kind ? `<span class="gap-hint">${HINT[p.kind]}</span>` : ''}</span>`,
    )
    .join('');
}

export const spellingModule: TaskModule<DictationTask> = {
  id: 'spelling',
  name: 'Dyktando — uzupełnij litery',
  category: 'Pisanie',
  numbered: false,
  options: [
    {
      type: 'select',
      key: 'text',
      label: 'Tekst',
      choices: [
        { value: 'random', label: 'Losowe (długość poniżej)' },
        ...TEXTS.map((t) => ({ value: t.id, label: `${LENGTH_LABEL[t.length]}: ${t.title}` })),
      ],
      default: 'random',
      disabledWhen: (o) => custom(o) !== '',
    },
    {
      type: 'select',
      key: 'length',
      label: 'Długość losowych tekstów',
      choices: [
        { value: 'short', label: 'Krótkie (3 na stronie)' },
        { value: 'medium', label: 'Średnie (2 na stronie)' },
        { value: 'long', label: 'Długie (1 na stronie)' },
      ],
      default: 'medium',
      disabledWhen: (o) => custom(o) !== '' || chosen(o) !== undefined,
    },
    {
      type: 'select',
      key: 'set',
      label: 'Trudność',
      choices: [
        { value: 'all', label: 'Wszystkie (rz/ż, ó/u, ch/h)' },
        { value: 'rz', label: 'rz czy ż' },
        { value: 'u', label: 'ó czy u' },
        { value: 'h', label: 'ch czy h' },
      ],
      default: 'all',
    },
    { type: 'checkbox', key: 'hints', label: 'Podpowiedź pod luką (np. rz / ż)', default: true },
    {
      type: 'text',
      key: 'custom',
      label: 'Własny tekst — litery do uzupełnienia w nawiasach [ ]',
      placeholder: 'np. Na podw[ó]rk[u] biegały k[u]ry.',
      multiline: true,
      maxLength: 1500,
      default: '',
    },
  ],
  counts: [1],
  defaultCount: 1,
  hideCount: () => true,

  defaultInstruction: () => 'Przeczytaj tekst i uzupełnij brakujące litery.',

  layout: (_count, o) => ({ columns: 1, rows: textsPerPage(o) }),

  generate: (rng, _count, o) => generateDictation(rng, o),

  renderTask(t, ctx) {
    const hints = getBool(ctx.options, 'hints');
    const title = t.title ? `<h2>${escapeHtml(t.title)}</h2>` : '';
    const body = t.paragraphs.map((p) => `<p>${partsHtml(p, hints)}</p>`).join('');
    return `<div class="spelling-text">${title}${body}</div>`;
  },
};
