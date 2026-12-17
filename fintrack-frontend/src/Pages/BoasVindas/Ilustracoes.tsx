/*
 * Ilustrações dos slides de boas-vindas. Os valores são só de exemplo.
 * Cores: paleta do Tailwind usada no tema (azul do logo, verde de receita,
 * vermelho de despesa, cores dos gráficos).
 */

const CARD = "#1d293d";
const BORDA = "rgba(255,255,255,.1)";
const TRACO = "#45556c";
const TEXTO = "#f8fafc";
const SUAVE = "#90a1b9";
const AZUL = "#155dfc";
const VERDE = "#00bc7d";
const VERDE_TEXTO = "#00d492";
const VERMELHO = "#fb2c36";
const VERMELHO_TEXTO = "#ff6467";

const svgProps = {
  viewBox: "0 0 480 360",
  className: "size-full",
  "aria-hidden": true,
} as const;

function Linha({
  y,
  largura,
  valor,
  entrada,
}: {
  y: number;
  largura: number;
  valor: string;
  entrada: boolean;
}) {
  const cor = entrada ? VERDE_TEXTO : VERMELHO_TEXTO;
  return (
    <>
      <circle
        cx="150"
        cy={y}
        r="17"
        fill={entrada ? VERDE : VERMELHO}
        opacity=".2"
      />
      <path
        d={
          entrada ? `M150 ${y - 8} V${y + 8} M142 ${y} H158` : `M142 ${y} H158`
        }
        stroke={cor}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="178" y={y - 5} width={largura} height="10" rx="5" fill={TRACO} />
      <text
        x="350"
        y={y + 5}
        textAnchor="end"
        fontSize="15"
        fontWeight="700"
        fill={cor}
      >
        {valor}
      </text>
    </>
  );
}

export function IlustracaoRegistrar() {
  return (
    <svg {...svgProps}>
      <circle cx="392" cy="70" r="80" fill="#1447e6" opacity=".22" />
      <circle cx="76" cy="300" r="56" fill={VERDE} opacity=".16" />
      <rect
        x="104"
        y="44"
        width="272"
        height="272"
        rx="26"
        fill={CARD}
        stroke={BORDA}
      />
      <text x="132" y="84" fontSize="14" fontWeight="600" fill={SUAVE}>
        Saldo atual
      </text>
      <text
        x="132"
        y="120"
        fontFamily="Sora"
        fontSize="30"
        fontWeight="700"
        fill={TEXTO}
      >
        R$ 2.480
      </text>
      <Linha y={166} largura={86} valor="+ 3.500" entrada />
      <Linha y={216} largura={64} valor="− 120" entrada={false} />
      <Linha y={266} largura={100} valor="− 89" entrada={false} />
      <circle
        cx="372"
        cy="306"
        r="30"
        fill={AZUL}
        stroke="#0f172b"
        strokeWidth="6"
      />
      <path
        d="M372 294 V318 M360 306 H384"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IlustracaoGraficos() {
  // rosca: circunferência ≈ 440; cada fatia é um traço com deslocamento acumulado
  const fatias = [
    { cor: AZUL, tamanho: 172, inicio: 0 },
    { cor: VERDE, tamanho: 106, inicio: 176 },
    { cor: "#fd9a00", tamanho: 84, inicio: 286 },
    { cor: "#ad46ff", tamanho: 62, inicio: 374 },
  ];
  const barras = [
    { x: 292, altura: 60 },
    { x: 318, altura: 98 },
    { x: 344, altura: 76 },
    { x: 370, altura: 136, destaque: true },
  ];
  return (
    <svg {...svgProps}>
      <circle cx="70" cy="70" r="64" fill="#ad46ff" opacity=".14" />
      <circle cx="420" cy="310" r="70" fill="#1447e6" opacity=".2" />
      <rect
        x="56"
        y="56"
        width="368"
        height="248"
        rx="26"
        fill={CARD}
        stroke={BORDA}
      />
      <g transform="rotate(-90 168 180)" fill="none" strokeWidth="28">
        {fatias.map((f) => (
          <circle
            key={f.cor}
            cx="168"
            cy="180"
            r="70"
            stroke={f.cor}
            strokeDasharray={`${f.tamanho} ${440 - f.tamanho}`}
            strokeDashoffset={-f.inicio}
          />
        ))}
      </g>
      <text
        x="168"
        y="176"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill={SUAVE}
      >
        despesas
      </text>
      <text
        x="168"
        y="196"
        textAnchor="middle"
        fontFamily="Sora"
        fontSize="18"
        fontWeight="700"
        fill={TEXTO}
      >
        R$ 1.240
      </text>
      <line
        x1="288"
        y1="262"
        x2="392"
        y2="262"
        stroke="rgba(255,255,255,.15)"
        strokeWidth="2"
      />
      {barras.map((b) => (
        <rect
          key={b.x}
          x={b.x}
          y={262 - b.altura}
          width="18"
          height={b.altura}
          rx="5"
          fill={b.destaque ? AZUL : TRACO}
        />
      ))}
      <rect x="288" y="98" width="70" height="10" rx="5" fill={TRACO} />
    </svg>
  );
}

const ETIQUETAS = [
  { nome: "Moradia", cor: AZUL, x: 70, y: 70, largura: 150, giro: -6 },
  { nome: "Alimentação", cor: "#fd9a00", x: 252, y: 88, largura: 168, giro: 4 },
  {
    nome: "Salário",
    cor: TEXTO,
    x: 96,
    y: 154,
    largura: 132,
    giro: 3,
    cheia: true,
  },
  { nome: "Lazer", cor: "#ad46ff", x: 262, y: 166, largura: 120, giro: -4 },
  { nome: "Transporte", cor: "#51a2ff", x: 80, y: 238, largura: 160, giro: -3 },
  { nome: "Pets", cor: "#f6339a", x: 276, y: 244, largura: 104, giro: 5 },
];

export function IlustracaoCategorias() {
  return (
    <svg {...svgProps}>
      <circle cx="240" cy="180" r="130" fill="#1447e6" opacity=".12" />
      <g fontSize="17" fontWeight="700">
        {ETIQUETAS.map((e) => {
          const cx = e.x + e.largura / 2;
          const cy = e.y + 23;
          return (
            <g key={e.nome} transform={`rotate(${e.giro} ${cx} ${cy})`}>
              <rect
                x={e.x}
                y={e.y}
                width={e.largura}
                height="46"
                rx="23"
                fill={e.cheia ? VERDE : CARD}
                stroke={e.cheia ? undefined : "rgba(255,255,255,.12)"}
              />
              <circle cx={e.x + 26} cy={cy} r="7" fill={e.cor} />
              <text
                x={e.x + 42}
                y={e.y + 29}
                fill={e.cheia ? "#022f2e" : TEXTO}
              >
                {e.nome}
              </text>
            </g>
          );
        })}
      </g>
      <circle cx="408" cy="300" r="24" fill={AZUL} />
      <path
        d="M408 290 V310 M398 300 H418"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IlustracaoSimular() {
  return (
    <svg {...svgProps}>
      <circle cx="400" cy="80" r="70" fill={VERDE} opacity=".16" />
      <circle cx="80" cy="290" r="60" fill="#1447e6" opacity=".2" />
      <rect
        x="84"
        y="48"
        width="312"
        height="264"
        rx="26"
        fill={CARD}
        stroke={BORDA}
      />
      <g fontSize="14" fontWeight="600" fill={SUAVE}>
        <text x="112" y="90">
          Saldo hoje
        </text>
        <text x="112" y="152">
          Compra
        </text>
        <text x="112" y="194">
          Depois da compra
        </text>
      </g>
      <rect x="112" y="102" width="256" height="16" rx="8" fill={AZUL} />
      <text
        x="368"
        y="152"
        textAnchor="end"
        fontSize="15"
        fontWeight="700"
        fill={VERMELHO_TEXTO}
      >
        − R$ 450
      </text>
      <rect x="112" y="206" width="256" height="16" rx="8" fill="#314158" />
      <rect x="112" y="206" width="210" height="16" rx="8" fill={VERDE} />
      <text
        x="112"
        y="276"
        fontFamily="Sora"
        fontSize="24"
        fontWeight="700"
        fill={TEXTO}
      >
        Sobram R$ 2.030
      </text>
      <circle cx="352" cy="268" r="18" fill={VERDE} opacity=".2" />
      <path
        d="M344 268 L350 274 L361 262"
        stroke={VERDE_TEXTO}
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
