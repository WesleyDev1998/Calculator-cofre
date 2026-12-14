export interface VaultMediaItem {
  id: string;
  encryptedFileName: string;
  originalName: string;
  mimeType: string;
  timestamp: number;
  sizeLabel: string;
  resolution: string;
  ivHex: string;
  previewDataUrl: string;
  caption: string;
}

function svgToDataUrl(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;
}

export const INITIAL_REAL_VAULT_MEDIA: VaultMediaItem[] = [
  {
    id: 'eb47a91c-82f0-4c91-9a14-7183c0291a01',
    encryptedFileName: 'eb47a91c82f04c919a147183c0291a01.bin',
    originalName: 'Passaporte_Biometrico_Digital.jpg',
    mimeType: 'image/jpeg',
    timestamp: Date.now() - 1000 * 60 * 42,
    sizeLabel: '3,4 MB',
    resolution: '3840 × 2160',
    ivHex: '8f3a19c402e7b15d94a0c6e2',
    caption: 'Documento de identificação e registro consular protegido com AES-256-GCM.',
    previewDataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0D1526"/>
            <stop offset="55%" stop-color="#14233C"/>
            <stop offset="100%" stop-color="#090D16"/>
          </linearGradient>
          <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F6D365"/>
            <stop offset="100%" stop-color="#FDA085"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#bg1)"/>
        <circle cx="950" cy="180" r="280" fill="#FF7425" opacity="0.08"/>
        <rect x="180" y="110" width="840" height="580" rx="28" fill="#111C30" stroke="#2D4263" stroke-width="2"/>
        <rect x="230" y="160" width="740" height="80" rx="12" fill="#182742"/>
        <text x="265" y="210" fill="#F6D365" font-family="sans-serif" font-size="26" font-weight="bold" letter-spacing="4">DOCUMENTO CONFIDENCIAL · ID #9482-BR</text>
        <rect x="235" y="280" width="220" height="270" rx="16" fill="#0B1322" stroke="#3A527A" stroke-width="2"/>
        <circle cx="345" cy="375" r="46" fill="#2A3F63"/>
        <path d="M275 510 C275 450, 415 450, 415 510" fill="#2A3F63"/>
        <text x="500" y="315" fill="#8DA2C0" font-family="sans-serif" font-size="18">TITULAR DA CREDENCIAL</text>
        <text x="500" y="352" fill="#FFFFFF" font-family="sans-serif" font-size="28" font-weight="bold">REGISTRO CRIPTOGRAFADO</text>
        <text x="500" y="415" fill="#8DA2C0" font-family="sans-serif" font-size="18">ASSINATURA SHA-256 / GCM</text>
        <text x="500" y="450" fill="#FF7425" font-family="monospace" font-size="22">8F3A-19C4-02E7-B15D-94A0</text>
        <rect x="500" y="490" width="440" height="58" rx="10" fill="#0B1322"/>
        <text x="524" y="526" fill="#94A3B8" font-family="monospace" font-size="20">P&lt;BRA8492019482&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;02</text>
        <text x="235" y="625" fill="#64748B" font-family="monospace" font-size="18">AES-256-GCM · PBKDF2 65.536 ITERAÇÕES · ZERO-KNOWLEDGE</text>
      </svg>
    `),
  },
  {
    id: 'c3910b4e-18d2-4e77-b093-552019f8a102',
    encryptedFileName: 'c3910b4e18d24e77b093552019f8a102.bin',
    originalName: 'Chaves_Recuperacao_Seed_24Palavras.png',
    mimeType: 'image/png',
    timestamp: Date.now() - 1000 * 60 * 195,
    sizeLabel: '1,8 MB',
    resolution: '2560 × 1440',
    ivHex: '4d91b07e6c12f83a5501e9d4',
    caption: 'Backup offline de chaves privadas e frase-semente de hardware wallet.',
    previewDataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#09090B"/>
            <stop offset="100%" stop-color="#18181B"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#bg2)"/>
        <rect x="140" y="95" width="920" height="610" rx="24" fill="#121215" stroke="#27272A" stroke-width="2"/>
        <circle cx="205" cy="155" r="14" fill="#FF7425"/>
        <text x="238" y="164" fill="#FFFFFF" font-family="sans-serif" font-size="26" font-weight="bold">COLD STORAGE SEED · VAULT BACKUP</text>
        <line x1="180" y1="200" x2="1020" y2="200" stroke="#27272A" stroke-width="2"/>
        <g font-family="monospace" font-size="22" fill="#E4E4E7">
          <rect x="190" y="235" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="215" y="275"><tspan fill="#FF7425">01.</tspan> orbital</text>
          <rect x="475" y="235" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="500" y="275"><tspan fill="#FF7425">02.</tspan> granite</text>
          <rect x="760" y="235" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="785" y="275"><tspan fill="#FF7425">03.</tspan> cipher</text>

          <rect x="190" y="325" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="215" y="365"><tspan fill="#FF7425">04.</tspan> meridian</text>
          <rect x="475" y="325" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="500" y="365"><tspan fill="#FF7425">05.</tspan> quartz</text>
          <rect x="760" y="325" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="785" y="365"><tspan fill="#FF7425">06.</tspan> vector</text>

          <rect x="190" y="415" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="215" y="455"><tspan fill="#FF7425">07.</tspan> eclipse</text>
          <rect x="475" y="415" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="500" y="455"><tspan fill="#FF7425">08.</tspan> bastion</text>
          <rect x="760" y="415" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="785" y="455"><tspan fill="#FF7425">09.</tspan> Cobalt</text>

          <rect x="190" y="505" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="215" y="545"><tspan fill="#FF7425">10.</tspan> zenith</text>
          <rect x="475" y="505" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="500" y="545"><tspan fill="#FF7425">11.</tspan> paradox</text>
          <rect x="760" y="505" width="250" height="64" rx="12" fill="#18181C" stroke="#2E2E34"/>
          <text x="785" y="545"><tspan fill="#FF7425">12.</tspan> harbor</text>
        </g>
        <text x="190" y="640" fill="#71717A" font-family="monospace" font-size="18">FINGERPRINT: 7A09 · E41C · 992B · DESCRIPTOGRAFADO EM MEMÓRIA RAM</text>
      </svg>
    `),
  },
  {
    id: '9a82f103-54c9-4108-8f2a-109482c7d303',
    encryptedFileName: '9a82f10354c941088f2a109482c7d303.bin',
    originalName: 'Expedicao_Alpes_Suicos_Crepusculo.jpg',
    mimeType: 'image/jpeg',
    timestamp: Date.now() - 1000 * 60 * 640,
    sizeLabel: '5,1 MB',
    resolution: '4032 × 3024',
    ivHex: 'c7019e3482b6a150f4e2918c',
    caption: 'Fotografia privada em alta resolução capturada nos Alpes a 3.100m.',
    previewDataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0B0F19"/>
            <stop offset="55%" stop-color="#1E293B"/>
            <stop offset="85%" stop-color="#7C2D12"/>
            <stop offset="100%" stop-color="#F97316"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#sky)"/>
        <circle cx="820" cy="430" r="95" fill="#FDBA74" opacity="0.85"/>
        <polygon points="0,620 280,290 590,620" fill="#1E293B"/>
        <polygon points="240,650 610,210 980,650" fill="#0F172A"/>
        <polygon points="610,210 730,350 560,410" fill="#334155" opacity="0.5"/>
        <polygon points="580,680 920,310 1200,640 1200,800 0,800" fill="#090D16"/>
        <rect y="670" width="1200" height="130" fill="#05070B"/>
        <text x="60" y="745" fill="#94A3B8" font-family="monospace" font-size="20">ISO 100 · 35mm f/1.4 · ZERMATT 46°01'N 07°44'E</text>
      </svg>
    `),
  },
  {
    id: '7f19d04b-32a1-48c0-9d11-603928e4b404',
    encryptedFileName: '7f19d04b32a148c09d11603928e4b404.bin',
    originalName: 'Reuniao_Conselho_Acionistas_4K.mp4',
    mimeType: 'video/mp4',
    timestamp: Date.now() - 1000 * 60 * 1440,
    sizeLabel: '48,6 MB',
    resolution: '3840 × 2160 · 60fps',
    ivHex: '3e82a109f4c67b21d093e5a7',
    caption: 'Gravação de vídeo protegida por streaming AES-256-GCM em blocos de 64KB.',
    previewDataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
        <defs>
          <linearGradient id="vidbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#111827"/>
            <stop offset="50%" stop-color="#090D16"/>
            <stop offset="100%" stop-color="#1F1209"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#vidbg)"/>
        <g stroke="#1E293B" stroke-width="2" opacity="0.6">
          <line x1="0" y1="200" x2="1200" y2="200"/>
          <line x1="0" y1="400" x2="1200" y2="400"/>
          <line x1="0" y1="600" x2="1200" y2="600"/>
          <line x1="300" y1="0" x2="300" y2="800"/>
          <line x1="600" y1="0" x2="600" y2="800"/>
          <line x1="900" y1="0" x2="900" y2="800"/>
        </g>
        <path d="M 120 520 Q 280 280, 440 440 T 760 320 T 1080 240" fill="none" stroke="#FF7425" stroke-width="8"/>
        <circle cx="600" cy="400" r="88" fill="#000000" opacity="0.7" stroke="#FF7425" stroke-width="4"/>
        <polygon points="578,358 578,442 648,400" fill="#FF7425"/>
        <rect x="80" y="650" width="1040" height="68" rx="14" fill="#0B0F17" stroke="#27272A"/>
        <text x="115" y="692" fill="#E4E4E7" font-family="monospace" font-size="22">STREAMING AES-256-GCM · 00:04:18 / 00:12:45 · 64KB BUFFER</text>
      </svg>
    `),
  },
];

export const INITIAL_DECOY_VAULT_MEDIA: VaultMediaItem[] = [
  {
    id: 'd100a200-300b-400c-800d-900000000001',
    encryptedFileName: 'd100a200300b400c800d900000000001.bin',
    originalName: 'Comprovante_Estacionamento_Shopping.jpg',
    mimeType: 'image/jpeg',
    timestamp: Date.now() - 1000 * 60 * 320,
    sizeLabel: '840 KB',
    resolution: '1920 × 1080',
    ivHex: '1a2b3c4d5e6f708192a3b4c5',
    caption: 'Comprovante digitalizado e armazenado com criptografia AES-256-GCM.',
    previewDataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
        <rect width="1200" height="800" fill="#18181B"/>
        <rect x="350" y="80" width="500" height="640" rx="16" fill="#F4F4F5"/>
        <text x="600" y="165" text-anchor="middle" fill="#18181B" font-family="monospace" font-size="28" font-weight="bold">RECIBO ESTACIONAMENTO</text>
        <line x1="400" y1="200" x2="800" y2="200" stroke="#A1A1AA" stroke-width="2" stroke-dasharray="8 6"/>
        <text x="410" y="265" fill="#3F3F46" font-family="monospace" font-size="22">ENTRADA: 14:10</text>
        <text x="410" y="315" fill="#3F3F46" font-family="monospace" font-size="22">SAÍDA:   16:45</text>
        <text x="410" y="385" fill="#18181B" font-family="monospace" font-size="28" font-weight="bold">VALOR PAGO: R$ 18,00</text>
        <line x1="400" y1="435" x2="800" y2="435" stroke="#A1A1AA" stroke-width="2" stroke-dasharray="8 6"/>
        <rect x="430" y="490" width="340" height="90" fill="#27272A"/>
        <text x="600" y="640" text-anchor="middle" fill="#71717A" font-family="monospace" font-size="18">DOCUMENTO ARQUIVADO · AES-256-GCM</text>
      </svg>
    `),
  },
  {
    id: 'd200a200-300b-400c-800d-900000000002',
    encryptedFileName: 'd200a200300b400c800d900000000002.bin',
    originalName: 'Lista_Supermercado_Mensal.png',
    mimeType: 'image/png',
    timestamp: Date.now() - 1000 * 60 * 980,
    sizeLabel: '620 KB',
    resolution: '1920 × 1080',
    ivHex: '9f8e7d6c5b4a39281706f5e4',
    caption: 'Anotação pessoal protegida em armazenamento privado.',
    previewDataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
        <rect width="1200" height="800" fill="#121316"/>
        <rect x="240" y="100" width="720" height="600" rx="20" fill="#1E2028" stroke="#323644" stroke-width="2"/>
        <text x="300" y="185" fill="#FF7425" font-family="sans-serif" font-size="30" font-weight="bold">Notas &amp; Lembretes da Semana</text>
        <g fill="#D4D4D8" font-family="sans-serif" font-size="24">
          <text x="300" y="265">✓ Café torrado em grãos (500g)</text>
          <text x="300" y="330">✓ Azeite de oliva extra virgem</text>
          <text x="300" y="395">✓ Sabão líquido e itens de limpeza</text>
          <text x="300" y="460">✓ Trocar lâmpada da garagem</text>
          <text x="300" y="525">✓ Revisão de 20.000 km na quinta-feira</text>
        </g>
      </svg>
    `),
  },
];
