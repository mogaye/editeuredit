import type { CSSProperties } from "react";
import {
  AlertTriangle,
  Award,
  BookMarked,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Compass,
  Feather,
  FlaskConical,
  Globe2,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Info,
  Landmark,
  Laptop,
  Leaf,
  Lightbulb,
  MessageCircle,
  PenTool,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import {
  SPECIAL_ELEMENT_MAP,
  type SpecialElementDef,
} from "../data/specialElementsCatalog";
import type { CollectionThemeId, PageWidget } from "../types/textbook";

function tonePalette(widget: PageWidget) {
  const stroke =
    widget.shapeStroke === "transparent" || widget.shapeStroke === "none"
      ? "none"
      : widget.shapeStroke || "#1D4ED8";
  const fill =
    widget.shapeFill === "transparent" || widget.shapeFill === "none"
      ? "none"
      : widget.shapeFill || "#DBEAFE";
  return { fill, stroke };
}

function makeStarPoints(cx: number, cy: number, outerR: number, innerR: number, spikes: number): string {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function safeSvgDataUrl(rawSvg?: string): string {
  const trimmed = (rawSvg || "").trim();
  if (!trimmed.toLowerCase().includes("<svg")) {
    return "";
  }
  // Strip any script tags or inline event handlers before encoding as image source
  const cleaned = trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, "");
  return `data:image/svg+xml;utf8,${encodeURIComponent(cleaned)}`;
}

function renderGeometryOrArrowOrLineSvg(
  id: string,
  fill: string,
  stroke: string
) {
  switch (id) {
    // 1. Formes géométriques (1–30)
    case "g_001_carre":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <rect x="8" y="8" width="104" height="104" fill={fill} stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case "g_002_rectangle":
      return (
        <svg viewBox="0 0 200 110" className="w-full h-full" preserveAspectRatio="none">
          <rect x="4" y="4" width="192" height="102" fill={fill} stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_003_rectangle_arrondi":
      return (
        <svg viewBox="0 0 200 110" className="w-full h-full" preserveAspectRatio="none">
          <rect x="4" y="4" width="192" height="102" rx="18" fill={fill} stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_004_cercle":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <circle cx="60" cy="60" r="52" fill={fill} stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case "g_005_ellipse":
      return (
        <svg viewBox="0 0 200 120" className="w-full h-full" preserveAspectRatio="none">
          <ellipse cx="100" cy="60" rx="94" ry="52" fill={fill} stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_006_triangle":
      return (
        <svg viewBox="0 0 140 120" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="70,6 134,114 6,114" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_007_triangle_inverse":
      return (
        <svg viewBox="0 0 140 120" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="6,6 134,6 70,114" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_008_triangle_rectangle":
      return (
        <svg viewBox="0 0 140 120" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="10,10 10,110 130,110" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <polyline points="10,94 26,94 26,110" fill="none" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case "g_009_losange":
      return (
        <svg viewBox="0 0 140 120" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="70,6 134,60 70,114 6,60" fill={fill} stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_010_trapeze":
      return (
        <svg viewBox="0 0 180 110" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="36,8 144,8 174,102 6,102" fill={fill} stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_011_parallelogramme":
      return (
        <svg viewBox="0 0 190 110" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="36,8 184,8 154,102 6,102" fill={fill} stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_012_pentagone":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points="60,6 114,45 93,110 27,110 6,45" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "g_013_hexagone":
      return (
        <svg viewBox="0 0 140 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points="36,8 104,8 134,60 104,112 36,112 6,60" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "g_014_octogone":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points="38,8 82,8 112,38 112,82 82,112 38,112 8,82 8,38" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "g_015_polygone_personnalise":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points={makeStarPoints(60, 60, 52, 42, 7)} fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "g_016_etoile_5":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points={makeStarPoints(60, 62, 54, 22, 5)} fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case "g_017_etoile_6":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points={makeStarPoints(60, 60, 54, 27, 6)} fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case "g_018_etoile_8":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points={makeStarPoints(60, 60, 54, 26, 8)} fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case "g_019_demi_cercle":
      return (
        <svg viewBox="0 0 160 90" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 10,80 A 70,70 0 0 1 150,80 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "g_020_quart_cercle":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 16,104 L 16,16 A 88,88 0 0 1 104,104 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "g_021_anneau":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path
            fillRule="evenodd"
            d="M 60,8 A 52,52 0 1 0 60,112 A 52,52 0 1 0 60,8 Z M 60,32 A 28,28 0 1 1 60,88 A 28,28 0 1 1 60,32 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.4"
          />
        </svg>
      );
    case "g_022_croissant":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path
            d="M 76,12 A 48,48 0 1 0 104,88 A 36,36 0 1 1 76,12 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "g_023_coeur":
      return (
        <svg viewBox="0 0 120 110" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M60,98 C60,98 10,68 10,36 C10,19 24,8 39,8 C49,8 56,14 60,21 C64,14 71,8 81,8 C96,8 110,19 110,36 C110,68 60,98 60,98 Z" fill={fill} stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case "g_024_nuage":
      return (
        <svg viewBox="0 0 200 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path
            d="M 46,96 C 24,96 12,82 12,66 C 12,51 24,39 40,38 C 46,20 65,10 86,12 C 103,14 117,24 123,38 C 132,32 145,30 157,34 C 175,40 186,56 184,74 C 182,88 170,96 154,96 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "g_025_goutte":
      return (
        <svg viewBox="0 0 100 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 50,8 C 50,8 86,52 86,76 A 36,36 0 1 1 14,76 C 14,52 50,8 50,8 Z" fill={fill} stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case "g_026_capsule":
      return (
        <svg viewBox="0 0 200 84" className="w-full h-full" preserveAspectRatio="none">
          <rect x="4" y="4" width="192" height="76" rx="38" fill={fill} stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_027_croix":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points="44,10 76,10 76,44 110,44 110,76 76,76 76,110 44,110 44,76 10,76 10,44 44,44" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case "g_028_plus":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <rect x="48" y="14" width="24" height="92" rx="4" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <rect x="14" y="48" width="92" height="24" rx="4" fill={fill} stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case "g_029_moins":
      return (
        <svg viewBox="0 0 140 60" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <rect x="14" y="18" width="112" height="24" rx="6" fill={fill} stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case "g_030_forme_libre":
      return (
        <svg viewBox="0 0 180 130" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path
            d="M 42,20 C 82,4 146,16 164,48 C 180,78 148,118 104,116 C 68,114 48,104 26,88 C 4,72 10,34 42,20 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
          />
        </svg>
      );

    // 2. Flèches (31–45)
    case "g_031_fleche_droite":
      return (
        <svg viewBox="0 0 200 60" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="6,20 146,20 146,8 194,30 146,52 146,40 6,40" fill={fill} stroke={stroke} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_032_fleche_gauche":
      return (
        <svg viewBox="0 0 200 60" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="194,20 54,20 54,8 6,30 54,52 54,40 194,40" fill={fill} stroke={stroke} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_033_fleche_haut":
      return (
        <svg viewBox="0 0 80 140" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points="40,6 70,46 52,46 52,134 28,134 28,46 10,46" fill={fill} stroke={stroke} strokeWidth="2.2" />
        </svg>
      );
    case "g_034_fleche_bas":
      return (
        <svg viewBox="0 0 80 140" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points="28,6 52,6 52,94 70,94 40,134 10,94 28,94" fill={fill} stroke={stroke} strokeWidth="2.2" />
        </svg>
      );
    case "g_035_fleche_double":
      return (
        <svg viewBox="0 0 220 60" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="6,30 44,8 44,20 176,20 176,8 214,30 176,52 176,40 44,40 44,52" fill={fill} stroke={stroke} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_036_fleche_courbee":
      return (
        <svg viewBox="0 0 180 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 16,80 Q 86,10 158,42" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="172,50 146,31 153,55" fill={stroke} />
        </svg>
      );
    case "g_037_fleche_circulaire":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 94,40 A 38,38 0 1 0 98,74" fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
          <polygon points="104,24 76,34 96,52" fill={stroke} />
        </svg>
      );
    case "g_038_fleche_angle":
      return (
        <svg viewBox="0 0 160 110" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 24,20 L 24,78 L 122,78" fill="none" stroke={stroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="148,78 118,60 118,96" fill={stroke} />
        </svg>
      );
    case "g_039_fleche_epaisse":
      return (
        <svg viewBox="0 0 200 76" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="6,16 132,16 132,4 194,38 132,72 132,60 6,60" fill={stroke} stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_040_fleche_fine":
      return (
        <svg viewBox="0 0 200 40" className="w-full h-full" preserveAspectRatio="none">
          <line x1="8" y1="20" x2="180" y2="20" stroke={stroke} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          <polyline points="172,11 188,20 172,29" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "g_041_fleche_ruban":
      return (
        <svg viewBox="0 0 220 68" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="6,8 186,8 214,34 186,60 6,60 28,34" fill={fill} stroke={stroke} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_043_fleche_liaison":
      return (
        <svg viewBox="0 0 180 96" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 16,20 H 88 V 74 H 154" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="16" cy="20" r="5" fill={stroke} />
          <polygon points="168,74 150,65 150,83" fill={stroke} />
        </svg>
      );
    case "g_044_fleche_multidirectionnelle":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon
            points="60,6 76,24 67,24 67,53 96,53 96,44 114,60 96,76 96,67 67,67 67,96 76,96 60,114 44,96 53,96 53,67 24,67 24,76 6,60 24,44 24,53 53,53 53,24 44,24"
            fill={fill}
            stroke={stroke}
            strokeWidth="2"
          />
        </svg>
      );
    case "g_045_fleche_arc":
      return (
        <svg viewBox="0 0 180 96" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 20,76 A 74,64 0 0 1 156,64" fill="none" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="166,76 140,66 158,50" fill={stroke} />
        </svg>
      );

    // 3. Lignes et séparateurs (46–60)
    case "g_046_ligne_horizontale":
      return (
        <svg viewBox="0 0 260 24" className="w-full h-full" preserveAspectRatio="none">
          <line x1="6" y1="12" x2="254" y2="12" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_047_ligne_verticale":
      return (
        <svg viewBox="0 0 24 180" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <line x1="12" y1="6" x2="12" y2="174" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "g_048_ligne_diagonale":
      return (
        <svg viewBox="0 0 180 100" className="w-full h-full" preserveAspectRatio="none">
          <line x1="10" y1="90" x2="170" y2="10" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_049_ligne_pointillee":
      return (
        <svg viewBox="0 0 260 24" className="w-full h-full" preserveAspectRatio="none">
          <line x1="6" y1="12" x2="254" y2="12" stroke={stroke} strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_050_ligne_discontinue":
      return (
        <svg viewBox="0 0 260 24" className="w-full h-full" preserveAspectRatio="none">
          <line x1="6" y1="12" x2="254" y2="12" stroke={stroke} strokeWidth="2.8" strokeDasharray="10 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_051_ligne_ondulee":
      return (
        <svg viewBox="0 0 260 32" className="w-full h-full" preserveAspectRatio="none">
          <path d="M 6,16 Q 22,4 38,16 T 70,16 T 102,16 T 134,16 T 166,16 T 198,16 T 230,16 T 254,16" fill="none" stroke={stroke} strokeWidth="2.6" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_052_ligne_courbee":
      return (
        <svg viewBox="0 0 240 60" className="w-full h-full" preserveAspectRatio="none">
          <path d="M 8,48 C 72,6 168,54 232,12" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_053_ligne_double":
      return (
        <svg viewBox="0 0 260 24" className="w-full h-full" preserveAspectRatio="none">
          <line x1="6" y1="8" x2="254" y2="8" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <line x1="6" y1="16" x2="254" y2="16" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      );
    case "g_054_ligne_fleche":
      return (
        <svg viewBox="0 0 260 32" className="w-full h-full" preserveAspectRatio="none">
          <line x1="6" y1="16" x2="242" y2="16" stroke={stroke} strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
          <polygon points="254,16 238,8 238,24" fill={stroke} />
        </svg>
      );
    case "g_055_ligne_deux_fleches":
      return (
        <svg viewBox="0 0 260 32" className="w-full h-full" preserveAspectRatio="none">
          <line x1="18" y1="16" x2="242" y2="16" stroke={stroke} strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
          <polygon points="6,16 22,8 22,24" fill={stroke} />
          <polygon points="254,16 238,8 238,24" fill={stroke} />
        </svg>
      );
    case "g_056_separateur_decoratif":
      return (
        <svg viewBox="0 0 320 36" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <line x1="10" y1="18" x2="132" y2="18" stroke={stroke} strokeWidth="1.6" />
          <polygon points="160,6 172,18 160,30 148,18" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <circle cx="140" cy="18" r="2.5" fill={stroke} />
          <circle cx="180" cy="18" r="2.5" fill={stroke} />
          <line x1="188" y1="18" x2="310" y2="18" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case "g_057_separateur_floral":
      return (
        <svg viewBox="0 0 320 40" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <line x1="10" y1="20" x2="128" y2="20" stroke={stroke} strokeWidth="1.4" />
          <path d="M 160,20 C 150,8 134,12 136,20 C 134,28 150,32 160,20 Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <path d="M 160,20 C 170,8 186,12 184,20 C 186,28 170,32 160,20 Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <circle cx="160" cy="20" r="4" fill={stroke} />
          <line x1="192" y1="20" x2="310" y2="20" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case "g_058_separateur_geometrique":
      return (
        <svg viewBox="0 0 320 36" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <line x1="10" y1="18" x2="112" y2="18" stroke={stroke} strokeWidth="1.6" />
          {[126, 148, 170, 192].map((x) => (
            <polygon key={x} points={`${x},10 ${x + 8},18 ${x},26 ${x - 8},18`} fill={fill} stroke={stroke} strokeWidth="1.6" />
          ))}
          <line x1="208" y1="18" x2="310" y2="18" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case "g_059_separateur_ornements":
      return (
        <svg viewBox="0 0 320 40" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <path d="M 12,20 Q 75,20 132,12 Q 148,10 156,20 Q 164,30 180,28 Q 245,20 308,20" fill="none" stroke={stroke} strokeWidth="2" />
          <circle cx="160" cy="20" r="5" fill={fill} stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case "g_060_separateur_zigzag":
      return (
        <svg viewBox="0 0 280 32" className="w-full h-full" preserveAspectRatio="none">
          <polyline
            points="6,22 22,10 38,22 54,10 70,22 86,10 102,22 118,10 134,22 150,10 166,22 182,10 198,22 214,10 230,22 246,10 262,22 274,10"
            fill="none"
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );
    default:
      return null;
  }
}

function getPreviewSummary(def: SpecialElementDef): {
  kind: "svg" | "callout" | "banner" | "decor" | "nav" | "exercise" | "info" | "image" | "icon" | "layout" | "special";
} {
  if (def.category === "geometrie" || def.category === "fleches" || def.category === "lignes") {
    return { kind: "svg" };
  }
  if (def.category === "encadres") return { kind: "callout" };
  if (def.category === "bandeaux") return { kind: "banner" };
  if (def.category === "decoratifs") return { kind: "decor" };
  if (def.category === "navigation") return { kind: "nav" };
  if (def.category === "exercices") return { kind: "exercise" };
  if (def.category === "infographie") return { kind: "info" };
  if (def.category === "images") return { kind: "image" };
  if (def.category === "icones") return { kind: "icon" };
  if (def.category === "mise_en_page") return { kind: "layout" };
  return { kind: "special" };
}

function getCategoryIcon(id: string) {
  switch (id) {
    case "g_193_icones_scolaires":
    case "g_075_encadre_objectifs":
      return GraduationCap;
    case "g_194_icones_lecture":
    case "g_195_icones_livres":
    case "g_070_encadre_vocabulaire":
      return BookOpen;
    case "g_196_icones_ecriture":
    case "g_069_encadre_methode":
      return PenTool;
    case "g_197_icones_scientifiques":
    case "g_066_encadre_exemple":
      return FlaskConical;
    case "g_198_icones_mathematiques":
      return Calculator;
    case "g_199_icones_historiques":
    case "g_072_encadre_culture":
      return Landmark;
    case "g_200_icones_geographiques":
      return Globe2;
    case "g_201_icones_informatiques":
      return Laptop;
    case "g_202_icones_communication":
      return MessageCircle;
    case "g_203_icones_sante":
      return HeartPulse;
    case "g_204_icones_nature":
      return Leaf;
    case "g_205_icones_correction":
    case "g_206_icones_validation":
    case "g_078_encadre_reponse":
    case "g_074_encadre_bilan":
      return CheckCircle2;
    case "g_207_icones_avertissement":
    case "g_064_encadre_attention":
    case "g_079_encadre_erreur":
      return AlertTriangle;
    case "g_208_icones_information":
    case "g_062_encadre_definition":
    case "g_073_encadre_resume":
      return Info;
    case "g_209_icones_question":
    case "g_077_encadre_question":
    case "g_071_encadre_savais_tu":
      return HelpCircle;
    case "g_210_icones_succes":
    case "g_076_encadre_competences":
      return Award;
    case "g_063_encadre_astuce":
    case "g_068_encadre_conseil":
      return Lightbulb;
    case "g_065_encadre_important":
    case "g_061_encadre_retenir":
      return Target;
    case "g_080_encadre_aller_loin":
      return Compass;
    case "g_119_plumes_decoratives":
      return Feather;
    default:
      return Sparkles;
  }
}

export function SpecialGraphicPreview({ graphicId }: { graphicId: string }) {
  const def = SPECIAL_ELEMENT_MAP[graphicId];
  if (!def) return null;
  const stroke = def.defaultStroke || "#1D4ED8";
  const fill = def.defaultFill || "#DBEAFE";

  const svgDirect = renderGeometryOrArrowOrLineSvg(graphicId, fill, stroke);
  if (svgDirect) {
    return <div className="w-7 h-7 flex items-center justify-center shrink-0">{svgDirect}</div>;
  }

  const summary = getPreviewSummary(def);
  const Icon = getCategoryIcon(graphicId);

  if (summary.kind === "decor") {
    return (
      <div className="w-7 h-7 rounded border border-dashed border-amber-500/70 bg-amber-50/70 flex items-center justify-center shrink-0">
        <Sparkles className="w-3.5 h-3.5 text-amber-700" />
      </div>
    );
  }
  if (summary.kind === "image") {
    return (
      <div className="w-7 h-7 rounded border border-slate-300 bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
        <div
          className={`w-5 h-5 bg-sky-200 border border-sky-500 ${
            graphicId.includes("circulaire") || graphicId.includes("ovale")
              ? "rounded-full"
              : graphicId.includes("losange")
              ? "rotate-45 scale-75"
              : "rounded-xs"
          }`}
        />
      </div>
    );
  }
  if (summary.kind === "info") {
    return (
      <div className="w-7 h-7 rounded border border-blue-200 bg-blue-50 flex items-end justify-center gap-0.5 p-1 shrink-0">
        <span className="w-1 h-2 bg-blue-500 rounded-t-xs" />
        <span className="w-1 h-4 bg-blue-700 rounded-t-xs" />
        <span className="w-1 h-3 bg-emerald-600 rounded-t-xs" />
      </div>
    );
  }
  if (summary.kind === "banner") {
    return (
      <div className="w-7 h-7 rounded border border-slate-200 bg-white flex items-center justify-center px-0.5 shrink-0">
        <div className="w-full h-3 rounded-xs bg-blue-700" />
      </div>
    );
  }
  if (summary.kind === "nav") {
    return (
      <div className="w-7 h-7 rounded border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
        <BookMarked className="w-3.5 h-3.5 text-slate-700" />
      </div>
    );
  }

  return (
    <div className="w-7 h-7 rounded border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
      <Icon className="w-3.5 h-3.5 text-blue-700" />
    </div>
  );
}

interface SpecialGraphicRendererProps {
  widget: PageWidget;
  themeId: CollectionThemeId;
  typoStyle?: CSSProperties;
  bodyTypo?: string;
}

export function SpecialGraphicRenderer({
  widget,
  typoStyle,
  bodyTypo = "",
}: SpecialGraphicRendererProps) {
  const graphicId = widget.graphicId || "g_001_carre";
  const def = SPECIAL_ELEMENT_MAP[graphicId];
  const { fill, stroke } = tonePalette(widget);
  const Icon = getCategoryIcon(graphicId);

  // 1-3: Pure SVG Geometry, Arrows (except g_042 process), Lines & Separators
  const directSvg = renderGeometryOrArrowOrLineSvg(graphicId, fill, stroke);
  if (directSvg) {
    return (
      <div className="relative h-full w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">{directSvg}</div>
        {(widget.title || widget.content) && (
          <div
            style={typoStyle}
            className={`relative z-10 px-3 py-1 text-center text-xs font-semibold text-slate-900 ${bodyTypo}`}
          >
            {widget.title && <p>{widget.title}</p>}
            {widget.content && <p className="text-[11px] font-normal mt-0.5">{widget.content}</p>}
          </div>
        )}
      </div>
    );
  }

  // 42. Flèche de processus
  if (graphicId === "g_042_fleche_processus") {
    const steps = widget.items ?? ["Analyser", "Calculer", "Conclure"];
    return (
      <div className="h-full w-full flex items-center gap-1 overflow-hidden px-1">
        {steps.map((step, i) => (
          <div
            key={i}
            className="flex-1 h-12 flex items-center justify-center text-[11px] font-semibold text-white px-3 text-center"
            style={{
              backgroundColor: stroke,
              opacity: Math.max(0.65, 1 - i * 0.14),
              clipPath:
                i === 0
                  ? "polygon(0% 0%, 88% 0%, 100% 50%, 88% 100%, 0% 100%)"
                  : "polygon(0% 0%, 88% 0%, 100% 50%, 88% 100%, 0% 100%, 12% 50%)",
            }}
          >
            <span className="truncate">{step}</span>
          </div>
        ))}
      </div>
    );
  }

  // 4. Encadrés pédagogiques (61–80)
  if (def?.category === "encadres") {
    const isQuote = graphicId === "g_067_encadre_citation";
    return (
      <div
        className="h-full rounded-lg border p-3 overflow-hidden flex flex-col"
        style={{ backgroundColor: `${fill}66`, borderColor: stroke, borderLeftWidth: "4px" }}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold text-white shrink-0"
              style={{ backgroundColor: stroke }}
            >
              <Icon className="w-3 h-3" aria-hidden="true" />
              <span>{widget.badge || def.label.replace("Encadré ", "")}</span>
            </span>
            {widget.title && (
              <h3 className={`text-xs font-semibold truncate text-slate-900 ${bodyTypo}`}>
                {widget.title}
              </h3>
            )}
          </div>
        </div>
        {widget.content && (
          <p
            style={typoStyle}
            className={`text-[12px] text-slate-800 whitespace-pre-line leading-snug ${
              isQuote ? "italic font-serif" : ""
            } ${bodyTypo}`}
          >
            {widget.content}
          </p>
        )}
        {widget.subtitle && (
          <p className="mt-1 text-right text-[11px] text-slate-600 font-medium">— {widget.subtitle}</p>
        )}
        {(widget.items ?? []).length > 0 && (
          <ul className="mt-1 space-y-0.5 text-[11.5px] text-slate-800">
            {(widget.items ?? []).map((it, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span style={{ color: stroke }} className="font-bold">•</span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // 5. Bandeaux et titres (81–98)
  if (def?.category === "bandeaux") {
    if (graphicId === "g_085_ruban_titre") {
      return (
        <div className="relative h-full w-full flex items-center justify-center">
          <svg viewBox="0 0 320 64" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <polygon points="8,16 38,16 38,54 8,54 20,35" fill={stroke} opacity="0.35" />
            <polygon points="312,16 282,16 282,54 312,54 300,35" fill={stroke} opacity="0.35" />
            <rect x="28" y="8" width="264" height="40" rx="4" fill={stroke} />
          </svg>
          <span className="relative z-10 text-sm font-serif font-bold text-white px-6 truncate">
            {widget.title || "Titre en ruban"}
          </span>
        </div>
      );
    }
    if (graphicId === "g_086_etiquette_titre") {
      return (
        <div className="relative h-full w-full flex items-center">
          <svg viewBox="0 0 260 56" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <polygon points="6,6 234,6 254,28 234,50 6,50" fill={fill} stroke={stroke} strokeWidth="2.2" />
            <circle cx="22" cy="28" r="4.5" fill="#fff" stroke={stroke} strokeWidth="1.8" />
          </svg>
          <span className="relative z-10 pl-9 pr-6 text-xs font-bold truncate" style={{ color: stroke }}>
            {widget.title || "Étiquette de titre"}
          </span>
        </div>
      );
    }
    if (graphicId === "g_093_titre_degrade") {
      return (
        <div
          className="h-full rounded-lg px-4 flex items-center text-white font-serif font-bold text-base shadow-xs"
          style={{ background: `linear-gradient(90deg, ${stroke}, #0f172a)` }}
        >
          {widget.title || "Titre en dégradé"}
        </div>
      );
    }
    if (graphicId === "g_094_titre_ligne_decor") {
      return (
        <div className="h-full flex flex-col justify-center px-1">
          <h2 className="font-serif text-lg font-bold truncate" style={{ color: stroke }}>
            {widget.title || "Titre souligné"}
          </h2>
          <div className="mt-1 flex items-center gap-2">
            <span className="h-1 w-14 rounded" style={{ backgroundColor: stroke }} />
            <span className="h-px flex-1 bg-slate-300" />
          </div>
        </div>
      );
    }
    if (graphicId === "g_095_onglet_lateral") {
      return (
        <div
          className="h-full rounded-r-xl border-l-4 px-3 flex flex-col justify-center text-white"
          style={{ backgroundColor: stroke, borderColor: "#ffffff66" }}
        >
          {widget.badge && <span className="text-[9.5px] uppercase tracking-wider opacity-85">{widget.badge}</span>}
          <span className="text-xs font-bold truncate">{widget.title || "Onglet"}</span>
        </div>
      );
    }
    if (graphicId === "g_096_badge_chapitre" || graphicId === "g_097_badge_section" || graphicId === "g_098_badge_niveau") {
      return (
        <div
          className="h-full rounded-md px-3 flex items-center justify-center text-xs font-bold tracking-wide text-white shadow-xs"
          style={{ backgroundColor: stroke }}
        >
          {widget.title}
        </div>
      );
    }
    if (graphicId === "g_089_titre_numero_cercle" || graphicId === "g_090_titre_numero_carre" || graphicId === "g_087_titre_numerote") {
      const isCircle = graphicId === "g_089_titre_numero_cercle";
      return (
        <div className="h-full flex items-center gap-3 px-2 border-b border-slate-200 bg-white">
          <span
            className={`w-9 h-9 flex items-center justify-center font-serif font-bold text-sm text-white shrink-0 ${
              isCircle ? "rounded-full" : "rounded-md"
            }`}
            style={{ backgroundColor: stroke }}
          >
            {widget.badge || "1"}
          </span>
          <h2 className="font-serif text-base font-bold text-slate-900 truncate">{widget.title}</h2>
        </div>
      );
    }
    if (graphicId === "g_088_titre_icone") {
      return (
        <div className="h-full flex items-center gap-2.5 px-3 rounded-lg border bg-white" style={{ borderColor: stroke }}>
          <span className="w-8 h-8 rounded-md flex items-center justify-center text-white shrink-0" style={{ backgroundColor: stroke }}>
            <Icon className="w-4 h-4" />
          </span>
          <h2 className="font-serif text-base font-bold text-slate-900 truncate">{widget.title}</h2>
        </div>
      );
    }
    // 81..84, 91, 92
    const isBorderOnly = graphicId === "g_092_titre_bordure";
    return (
      <div
        className="h-full rounded-lg px-4 py-2 flex items-center justify-between gap-3 overflow-hidden"
        style={{
          backgroundColor: isBorderOnly ? "#ffffff" : graphicId === "g_091_titre_fond_colore" ? fill : stroke,
          border: `2px solid ${stroke}`,
          color: isBorderOnly || graphicId === "g_091_titre_fond_colore" ? stroke : "#ffffff",
        }}
      >
        <div className="min-w-0">
          {widget.badge && (
            <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">{widget.badge}</p>
          )}
          <h2 className="font-serif text-base sm:text-lg font-bold truncate">{widget.title}</h2>
          {widget.subtitle && <p className="text-[11px] opacity-85 truncate">{widget.subtitle}</p>}
        </div>
      </div>
    );
  }

  // 6. Éléments décoratifs (99–120)
  if (def?.category === "decoratifs") {
    return (
      <div className="relative h-full w-full flex items-center justify-center overflow-hidden">
        {graphicId === "g_099_cadre_simple" && (
          <div className="w-full h-full border-2 bg-white/70" style={{ borderColor: stroke }} />
        )}
        {graphicId === "g_100_cadre_double" && (
          <div className="w-full h-full border-2 p-1.5 bg-white/70" style={{ borderColor: stroke }}>
            <div className="w-full h-full border" style={{ borderColor: stroke }} />
          </div>
        )}
        {graphicId === "g_101_cadre_arrondi" && (
          <div className="w-full h-full rounded-2xl border-2 bg-white/70" style={{ borderColor: stroke }} />
        )}
        {(graphicId === "g_102_cadre_vintage" ||
          graphicId === "g_103_cadre_classique" ||
          graphicId === "g_104_cadre_floral" ||
          graphicId === "g_105_cadre_geometrique" ||
          graphicId === "g_106_cadre_dore" ||
          graphicId === "g_107_cadre_artistique") && (
          <svg viewBox="0 0 260 150" className="w-full h-full" preserveAspectRatio="none">
            <rect
              x="6"
              y="6"
              width="248"
              height="138"
              rx={graphicId === "g_102_cadre_vintage" ? 14 : 2}
              fill={fill}
              fillOpacity="0.35"
              stroke={stroke}
              strokeWidth={graphicId === "g_106_cadre_dore" ? "3.5" : "2.2"}
              strokeDasharray={graphicId === "g_107_cadre_artistique" ? "8 4" : undefined}
              vectorEffect="non-scaling-stroke"
            />
            <rect x="14" y="14" width="232" height="122" fill="none" stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <circle cx="14" cy="14" r="5" fill={stroke} />
            <circle cx="246" cy="14" r="5" fill={stroke} />
            <circle cx="14" cy="136" r="5" fill={stroke} />
            <circle cx="246" cy="136" r="5" fill={stroke} />
          </svg>
        )}
        {graphicId === "g_108_coins_decoratifs" && (
          <svg viewBox="0 0 260 150" className="w-full h-full" preserveAspectRatio="none">
            <path d="M 8,36 V 8 H 36 M 224,8 H 252 V 36 M 8,114 V 142 H 36 M 224,142 H 252 V 114" fill="none" stroke={stroke} strokeWidth="3.2" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        {graphicId === "g_109_arabesques" && (
          <svg viewBox="0 0 220 90" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            <path d="M 14,45 C 40,12 72,12 88,45 C 104,78 136,78 156,45 C 174,16 196,24 206,45" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <circle cx="48" cy="24" r="5" fill={fill} stroke={stroke} strokeWidth="2" />
            <circle cx="172" cy="64" r="5" fill={fill} stroke={stroke} strokeWidth="2" />
          </svg>
        )}
        {(graphicId === "g_110_motifs_vegetaux" || graphicId === "g_118_feuilles_decoratives") && (
          <svg viewBox="0 0 200 96" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            <path d="M 20,76 Q 100,20 180,32" fill="none" stroke={stroke} strokeWidth="2.5" />
            <path d="M 60,54 Q 56,22 86,24 Q 88,52 60,54 Z" fill={fill} stroke={stroke} strokeWidth="2" />
            <path d="M 105,40 Q 110,12 138,18 Q 134,44 105,40 Z" fill={fill} stroke={stroke} strokeWidth="2" />
            <path d="M 136,44 Q 152,68 124,74 Q 116,52 136,44 Z" fill={fill} stroke={stroke} strokeWidth="2" />
          </svg>
        )}
        {graphicId === "g_111_motifs_floraux" && (
          <svg viewBox="0 0 180 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="90"
                cy="30"
                rx="11"
                ry="20"
                fill={fill}
                stroke={stroke}
                strokeWidth="1.8"
                transform={`rotate(${deg} 90 50)`}
              />
            ))}
            <circle cx="90" cy="50" r="10" fill={stroke} />
          </svg>
        )}
        {(graphicId === "g_112_motifs_geometriques" || graphicId === "g_113_motifs_repetitifs") && (
          <svg viewBox="0 0 260 72" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            {[24, 72, 120, 168, 216].map((cx) => (
              <g key={cx}>
                <polygon points={`${cx},12 ${cx + 18},36 ${cx},60 ${cx - 18},36`} fill={fill} stroke={stroke} strokeWidth="2" />
                <circle cx={cx} cy="36" r="5" fill={stroke} />
              </g>
            ))}
          </svg>
        )}
        {(graphicId === "g_114_ornements_classiques" || graphicId === "g_115_ornements_modernes" || graphicId === "g_120_filets_decoratifs") && (
          <svg viewBox="0 0 260 60" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            <line x1="12" y1="30" x2="96" y2="30" stroke={stroke} strokeWidth="2.2" />
            <rect x="112" y="16" width="36" height="28" rx={graphicId === "g_115_ornements_modernes" ? 8 : 2} fill={fill} stroke={stroke} strokeWidth="2.2" />
            <circle cx="130" cy="30" r="5" fill={stroke} />
            <line x1="164" y1="30" x2="248" y2="30" stroke={stroke} strokeWidth="2.2" />
          </svg>
        )}
        {graphicId === "g_116_rosaces" && (
          <svg viewBox="0 0 120 120" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            <circle cx="60" cy="60" r="50" fill={fill} stroke={stroke} strokeWidth="2" />
            {[0, 45, 90, 135].map((deg) => (
              <ellipse key={deg} cx="60" cy="60" rx="16" ry="44" fill="none" stroke={stroke} strokeWidth="1.6" transform={`rotate(${deg} 60 60)`} />
            ))}
            <circle cx="60" cy="60" r="10" fill={stroke} />
          </svg>
        )}
        {graphicId === "g_117_etoiles_decoratives" && (
          <svg viewBox="0 0 180 84" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            <polygon points={makeStarPoints(42, 46, 18, 8, 5)} fill={fill} stroke={stroke} strokeWidth="2" />
            <polygon points={makeStarPoints(90, 36, 26, 11, 5)} fill={stroke} stroke={stroke} strokeWidth="2" />
            <polygon points={makeStarPoints(138, 46, 18, 8, 5)} fill={fill} stroke={stroke} strokeWidth="2" />
          </svg>
        )}
        {graphicId === "g_119_plumes_decoratives" && (
          <svg viewBox="0 0 180 96" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            <path d="M 24,80 C 44,44 96,16 156,14 C 136,48 92,74 42,74" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="20" y1="84" x2="148" y2="18" stroke={stroke} strokeWidth="2" />
          </svg>
        )}
        {widget.title && (
          <span className="absolute inset-x-4 text-center text-xs font-serif font-semibold text-slate-800 pointer-events-none">
            {widget.title}
          </span>
        )}
      </div>
    );
  }

  // 7. Éléments de navigation (121–134)
  if (def?.category === "navigation") {
    if (graphicId === "g_125_signet") {
      return (
        <svg viewBox="0 0 90 130" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <polygon points="12,6 78,6 78,122 45,98 12,122" fill={stroke} />
          <text x="45" y="56" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
            {widget.title || "Signet"}
          </text>
        </svg>
      );
    }
    if (graphicId === "g_127_barre_progression" || graphicId === "g_126_indicateur_progression") {
      const pct = Math.max(10, Math.min(100, parseInt(widget.badge || "75", 10) || 75));
      return (
        <div className="h-full rounded-lg border border-slate-200 bg-white px-3 py-2 flex flex-col justify-center gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800">
            <span className="truncate">{widget.title}</span>
            <span className="font-mono" style={{ color: stroke }}>{widget.badge || `${pct}%`}</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: stroke }} />
          </div>
        </div>
      );
    }
    if (graphicId === "g_132_pastille_numerotee") {
      return (
        <div className="h-full flex items-center justify-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-xl font-bold text-white shadow-sm"
            style={{ backgroundColor: stroke }}
          >
            {widget.title || "1"}
          </div>
        </div>
      );
    }
    if (graphicId === "g_134_ruban_lateral") {
      return (
        <div
          className="h-full rounded-md flex items-center justify-center text-white font-bold tracking-widest text-xs"
          style={{ backgroundColor: stroke, writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          {widget.title || "BILAN"}
        </div>
      );
    }
    return (
      <div
        className="h-full rounded-md border px-3 py-1.5 flex items-center justify-between gap-2 bg-white"
        style={{ borderColor: stroke }}
      >
        {widget.badge && (
          <span className="px-2 py-0.5 rounded text-[10.5px] font-bold text-white shrink-0" style={{ backgroundColor: stroke }}>
            {widget.badge}
          </span>
        )}
        <span className="text-xs font-semibold text-slate-900 truncate">{widget.title}</span>
      </div>
    );
  }

  // 8. Éléments d'exercices (135–155)
  if (def?.category === "exercices") {
    if (graphicId === "g_135_case_cocher") {
      return (
        <div className="h-full flex items-center gap-2.5 px-3 rounded-md border border-slate-200 bg-white">
          <span className="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0" style={{ borderColor: stroke }}>
            <Check className="w-3.5 h-3.5" style={{ color: stroke }} />
          </span>
          <span className="text-xs font-medium text-slate-800 truncate">{widget.title}</span>
        </div>
      );
    }
    if (graphicId === "g_136_case_reponse") {
      return (
        <div className="h-full rounded-md border-2 border-dashed p-2.5 bg-white flex flex-col justify-between" style={{ borderColor: stroke }}>
          <span className="text-[11px] font-semibold text-slate-600">{widget.title}</span>
          <div className="h-6 border-b border-slate-300" />
        </div>
      );
    }
    if (graphicId === "g_137_zone_redaction" || graphicId === "g_138_ligne_ecriture") {
      const lineCount = graphicId === "g_138_ligne_ecriture" ? 3 : 5;
      return (
        <div className="h-full rounded-lg border border-slate-300 bg-white p-3 flex flex-col justify-between overflow-hidden">
          {widget.title && <p className="text-[11px] font-semibold text-slate-700 mb-1">{widget.title}</p>}
          <div className="flex-1 flex flex-col justify-evenly">
            {Array.from({ length: lineCount }, (_, idx) => (
              <div key={idx} className="border-b border-blue-200/90 h-4" />
            ))}
          </div>
        </div>
      );
    }
    if (graphicId === "g_139_zone_calcul") {
      return (
        <div
          className="h-full rounded-lg border border-slate-300 p-2.5 flex flex-col overflow-hidden"
          style={{
            backgroundColor: "#ffffff",
            backgroundImage:
              "linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        >
          {widget.title && (
            <span className="self-start px-2 py-0.5 rounded bg-white/95 border border-slate-200 text-[10.5px] font-semibold text-slate-700">
              {widget.title}
            </span>
          )}
        </div>
      );
    }
    if (graphicId === "g_140_tableau_notation" || graphicId === "g_142_grille_evaluation") {
      const rows = widget.items ?? ["Critère 1 | / 4", "Critère 2 | / 4"];
      return (
        <div className="h-full rounded-lg border bg-white overflow-hidden flex flex-col" style={{ borderColor: stroke }}>
          <div className="px-3 py-1.5 text-xs font-semibold text-white shrink-0" style={{ backgroundColor: stroke }}>
            {widget.title}
          </div>
          <div className="p-2.5 space-y-1 text-[11px] text-slate-800">
            {rows.map((r, i) => {
              const [c, pts] = r.split("|");
              return (
                <div key={i} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1 last:border-0">
                  <span className="truncate">{(c ?? "").trim()}</span>
                  <span className="font-mono text-[10.5px] font-semibold text-slate-600 shrink-0">
                    {(pts ?? "☐ ☐ ☐").trim()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    if (
      graphicId === "g_143_badge_difficulte" ||
      graphicId === "g_144_badge_facile" ||
      graphicId === "g_145_badge_moyen" ||
      graphicId === "g_146_badge_difficile" ||
      graphicId === "g_147_badge_bonne_reponse" ||
      graphicId === "g_148_badge_mauvaise_reponse" ||
      graphicId === "g_152_etiquette_sujet" ||
      graphicId === "g_153_etiquette_consigne" ||
      graphicId === "g_154_etiquette_corrige" ||
      graphicId === "g_155_etiquette_application"
    ) {
      const isGood = graphicId === "g_147_badge_bonne_reponse";
      const isBad = graphicId === "g_148_badge_mauvaise_reponse";
      return (
        <div
          className="h-full rounded-md px-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-white"
          style={{ backgroundColor: stroke }}
        >
          {isGood && <Check className="w-3.5 h-3.5" />}
          {isBad && <X className="w-3.5 h-3.5" />}
          <span className="truncate">{widget.title}</span>
        </div>
      );
    }
    return (
      <div className="h-full rounded-lg border p-2.5 bg-white flex flex-col justify-center" style={{ borderColor: stroke, backgroundColor: `${fill}55` }}>
        <div className="flex items-center gap-2">
          {widget.badge && (
            <span className="px-2 py-0.5 rounded text-[10.5px] font-bold text-white" style={{ backgroundColor: stroke }}>
              {widget.badge}
            </span>
          )}
          <span className="text-xs font-bold text-slate-900 truncate">{widget.title}</span>
        </div>
        {widget.content && <p className="mt-1 text-[11px] text-slate-700 leading-snug">{widget.content}</p>}
      </div>
    );
  }

  // 9. Éléments d'infographie (156–175)
  if (def?.category === "infographie") {
    const items = widget.items ?? ["Étape 1", "Étape 2", "Étape 3"];
    if (graphicId === "g_159_graphique_lineaire") {
      const parsed = items.map((it) => {
        const [lbl, v] = it.split("|");
        return { label: (lbl ?? "").trim(), value: Number(v) || 30 };
      });
      const maxV = Math.max(10, ...parsed.map((p) => p.value));
      const pts = parsed
        .map((p, i) => {
          const x = 18 + (i * 224) / Math.max(1, parsed.length - 1);
          const y = 96 - (p.value / maxV) * 76;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col" style={{ borderColor: stroke }}>
          <p className="text-xs font-semibold text-slate-900 mb-1 truncate">{widget.title}</p>
          <svg viewBox="0 0 260 115" className="flex-1 w-full">
            <line x1="16" y1="98" x2="246" y2="98" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="16" y1="14" x2="16" y2="98" stroke="#cbd5e1" strokeWidth="1.5" />
            <polyline points={pts} fill="none" stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" />
            {parsed.map((p, i) => {
              const x = 18 + (i * 224) / Math.max(1, parsed.length - 1);
              const y = 96 - (p.value / maxV) * 76;
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r="4" fill="#fff" stroke={stroke} strokeWidth="2.2" />
                  <text x={x} y="111" textAnchor="middle" fontSize="9" fill="#475569">{p.label}</text>
                </g>
              );
            })}
          </svg>
        </div>
      );
    }
    if (graphicId === "g_157_diagramme_circulaire" || graphicId === "g_160_graphique_secteurs") {
      const palette = [stroke, "#059669", "#d97706", "#7c3aed"];
      const parsed = items.map((it) => {
        const [lbl, v] = it.split("|");
        return { label: (lbl ?? "").trim(), value: Math.max(1, Number(v) || 25) };
      });
      const total = parsed.reduce((s, d) => s + d.value, 0);
      let angle = -Math.PI / 2;
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col" style={{ borderColor: stroke }}>
          <p className="text-xs font-semibold text-slate-900 mb-1 truncate">{widget.title}</p>
          <div className="flex-1 flex items-center justify-center gap-3 min-h-0">
            <svg viewBox="0 0 100 100" className="w-24 h-24 shrink-0">
              {parsed.map((d, idx) => {
                const slice = (d.value / total) * 2 * Math.PI;
                const a0 = angle;
                const a1 = angle + slice;
                angle = a1;
                const large = slice > Math.PI ? 1 : 0;
                const x0 = 50 + 44 * Math.cos(a0);
                const y0 = 50 + 44 * Math.sin(a0);
                const x1 = 50 + 44 * Math.cos(a1);
                const y1 = 50 + 44 * Math.sin(a1);
                return (
                  <path
                    key={idx}
                    d={`M 50 50 L ${x0.toFixed(1)} ${y0.toFixed(1)} A 44 44 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`}
                    fill={palette[idx % palette.length]}
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                );
              })}
              {graphicId === "g_160_graphique_secteurs" && <circle cx="50" cy="50" r="20" fill="#ffffff" />}
            </svg>
            <ul className="space-y-0.5 text-[10.5px]">
              {parsed.map((d, idx) => (
                <li key={idx} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: palette[idx % palette.length] }} />
                  <span className="truncate">{d.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }
    if (graphicId === "g_158_diagramme_barres" || graphicId === "g_175_histogramme") {
      const parsed = items.map((it) => {
        const [lbl, v] = it.split("|");
        return { label: (lbl ?? "").trim(), value: Math.max(1, Number(v) || 30) };
      });
      const maxV = Math.max(1, ...parsed.map((d) => d.value));
      const isHist = graphicId === "g_175_histogramme";
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col" style={{ borderColor: stroke }}>
          <p className="text-xs font-semibold text-slate-900 mb-1 truncate">{widget.title}</p>
          <div className={`flex-1 flex items-end pt-2 px-1 border-b border-l border-slate-300 ${isHist ? "gap-0.5" : "gap-2"}`}>
            {parsed.map((d, i) => (
              <div key={i} className="flex-1 h-full flex flex-col items-center justify-end gap-0.5">
                <span className="text-[9.5px] font-mono text-slate-600">{d.value}</span>
                <div
                  className="w-full rounded-t-xs"
                  style={{ height: `${Math.max(10, Math.round((d.value / maxV) * 82))}%`, backgroundColor: stroke, opacity: 0.88 - (i % 3) * 0.14 }}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-1 pt-1">
            {parsed.map((d, i) => (
              <span key={i} className="flex-1 text-center text-[9.5px] text-slate-600 truncate">{d.label}</span>
            ))}
          </div>
        </div>
      );
    }
    if (graphicId === "g_163_diagramme_venn") {
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col" style={{ borderColor: stroke }}>
          <p className="text-xs font-semibold text-slate-900 mb-1 truncate">{widget.title}</p>
          <svg viewBox="0 0 260 130" className="flex-1 w-full">
            <circle cx="96" cy="66" r="52" fill={fill} fillOpacity="0.65" stroke={stroke} strokeWidth="2.2" />
            <circle cx="164" cy="66" r="52" fill="#bbf7d0" fillOpacity="0.55" stroke="#047857" strokeWidth="2.2" />
            <text x="70" y="70" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">{items[0] || "A"}</text>
            <text x="130" y="70" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">{items[1] || "A∩B"}</text>
            <text x="190" y="70" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">{items[2] || "B"}</text>
          </svg>
        </div>
      );
    }
    if (graphicId === "g_174_jauge_progression") {
      const pct = Math.max(0, Math.min(100, Number(widget.badge) || 72));
      const angle = Math.PI - (pct / 100) * Math.PI;
      const nx = 90 + 54 * Math.cos(angle);
      const ny = 92 - 54 * Math.sin(angle);
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col items-center justify-center" style={{ borderColor: stroke }}>
          <svg viewBox="0 0 180 110" className="w-44 h-24">
            <path d="M 24,92 A 66,66 0 0 1 156,92" fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
            <path d="M 24,92 A 66,66 0 0 1 156,92" fill="none" stroke={stroke} strokeWidth="14" strokeDasharray={`${Math.round((pct / 100) * 207)} 220`} strokeLinecap="round" />
            <line x1="90" y1="92" x2={nx.toFixed(1)} y2={ny.toFixed(1)} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <circle cx="90" cy="92" r="6" fill="#0f172a" />
            <text x="90" y="78" textAnchor="middle" fontSize="15" fontWeight="bold" fill={stroke}>{pct}%</text>
          </svg>
          <p className="text-xs font-semibold text-slate-800 truncate">{widget.title}</p>
        </div>
      );
    }
    if (graphicId === "g_164_pyramide") {
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col" style={{ borderColor: stroke }}>
          <p className="text-xs font-semibold text-slate-900 mb-1.5 truncate">{widget.title}</p>
          <div className="flex-1 flex flex-col items-center justify-center gap-1">
            {items.map((lvl, idx) => (
              <div
                key={idx}
                className="py-1 px-2 rounded text-center text-[11px] font-semibold text-white truncate"
                style={{ width: `${Math.round(40 + ((idx + 1) / Math.max(1, items.length)) * 58)}%`, backgroundColor: stroke, opacity: Math.max(0.55, 1 - idx * 0.16) }}
              >
                {lvl}
              </div>
            ))}
          </div>
        </div>
      );
    }
    if (graphicId === "g_165_cycle_circulaire") {
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col" style={{ borderColor: stroke }}>
          <p className="text-xs font-semibold text-slate-900 mb-1 truncate">{widget.title}</p>
          <div className="flex-1 grid grid-cols-2 gap-2 items-center">
            {items.slice(0, 4).map((step, i) => (
              <div key={i} className="rounded-md border p-1.5 text-center text-[11px] font-semibold" style={{ borderColor: stroke, backgroundColor: fill }}>
                {i + 1}. {step}
              </div>
            ))}
          </div>
        </div>
      );
    }
    if (graphicId === "g_170_chronologie_verticale") {
      return (
        <div className="h-full rounded-lg border bg-white p-3 flex flex-col overflow-hidden" style={{ borderColor: stroke }}>
          <p className="text-xs font-semibold text-slate-900 mb-2 truncate">{widget.title}</p>
          <div className="space-y-2 border-l-2 pl-3 ml-1.5" style={{ borderColor: stroke }}>
            {items.map((it, i) => {
              const [d, lbl] = it.split("|");
              return (
                <div key={i} className="relative text-[11px]">
                  <span className="w-2.5 h-2.5 rounded-full absolute -left-[18px] top-1" style={{ backgroundColor: stroke }} />
                  <strong className="font-mono text-slate-900 mr-1.5">{(d ?? "").trim()}</strong>
                  <span className="text-slate-700">{(lbl ?? it).trim()}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    // Organigramme / Mindmap / Frises / Processus / Arbres / Relations
    return (
      <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col overflow-hidden" style={{ borderColor: stroke }}>
        <p className="text-xs font-semibold text-slate-900 mb-2 truncate">{widget.title}</p>
        <div className="flex-1 flex flex-col justify-center gap-2">
          <div className="self-center px-3 py-1 rounded text-[11px] font-bold text-white" style={{ backgroundColor: stroke }}>
            {widget.content || widget.title}
          </div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, items.length))}, minmax(0, 1fr))` }}>
            {items.map((it, i) => (
              <div key={i} className="rounded border p-1.5 text-center text-[10.5px] font-medium text-slate-800" style={{ borderColor: stroke, backgroundColor: `${fill}70` }}>
                {it}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 10. Présentation des images (176–192)
  if (def?.category === "images") {
    const imgUrl = widget.imageUrl || "/src/assets/images/diagram_volcano_structure_1796135447241.jpg";
    if (graphicId === "g_179_cadre_polaroid") {
      return (
        <div className="h-full bg-white border border-slate-300 shadow-md p-2.5 pb-6 flex flex-col">
          <img src={imgUrl} alt={widget.title} className="w-full flex-1 min-h-0 object-cover border border-slate-200" />
          <p className="mt-2 text-center font-serif italic text-xs text-slate-700 truncate">{widget.title}</p>
        </div>
      );
    }
    if (graphicId === "g_184_cadre_etoile" || graphicId === "g_185_cadre_losange") {
      const clip =
        graphicId === "g_184_cadre_etoile"
          ? "polygon(50% 2%, 61% 35%, 96% 35%, 68% 57%, 79% 92%, 50% 70%, 21% 92%, 32% 57%, 4% 35%, 39% 35%)"
          : "polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)";
      return (
        <div className="h-full flex flex-col items-center justify-center p-1">
          <div className="w-full flex-1 min-h-0 overflow-hidden" style={{ clipPath: clip }}>
            <img src={imgUrl} alt={widget.title} className="w-full h-full object-cover" />
          </div>
          {widget.title && <p className="text-[10.5px] font-semibold text-slate-700 mt-1 truncate">{widget.title}</p>}
        </div>
      );
    }
    const isCircle = graphicId === "g_177_cadre_photo_circulaire";
    const isOval = graphicId === "g_178_cadre_photo_ovale";
    const isTilted = graphicId === "g_180_cadre_incline";
    const isRounded = graphicId === "g_183_cadre_coins_arrondis";
    const hasShadow = graphicId === "g_181_cadre_ombre";
    return (
      <div
        className={`relative h-full bg-white border p-2 flex flex-col overflow-hidden ${
          hasShadow ? "shadow-lg" : ""
        } ${isRounded ? "rounded-2xl" : "rounded-md"}`}
        style={{
          borderColor: stroke,
          transform: isTilted ? "rotate(-2.5deg)" : undefined,
        }}
      >
        <div
          className={`relative flex-1 min-h-0 overflow-hidden bg-slate-100 ${
            isCircle || isOval ? "rounded-full" : isRounded ? "rounded-xl" : "rounded-xs"
          }`}
        >
          <img src={imgUrl} alt={widget.title} className="w-full h-full object-cover" />
          {graphicId === "g_187_image_numero" && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10.5px] font-bold text-white" style={{ backgroundColor: stroke }}>
              {widget.badge || "Fig. 1"}
            </span>
          )}
          {graphicId === "g_188_image_annotation" && (
            <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-white/95 border text-[10.5px] font-semibold text-slate-900 shadow-xs" style={{ borderColor: stroke }}>
              • {widget.badge || "Zone clé"}
            </span>
          )}
          {graphicId === "g_189_image_zoom" && (
            <span className="absolute bottom-2 right-2 w-10 h-10 rounded-full border-2 bg-white/90 flex items-center justify-center shadow-sm" style={{ borderColor: stroke }}>
              <Search className="w-4 h-4" style={{ color: stroke }} />
            </span>
          )}
          {graphicId === "g_190_image_reperes" && (
            <>
              <span className="absolute top-4 left-6 w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center" style={{ backgroundColor: stroke }}>1</span>
              <span className="absolute top-1/2 left-1/2 w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center" style={{ backgroundColor: stroke }}>2</span>
              <span className="absolute bottom-4 right-8 w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center" style={{ backgroundColor: stroke }}>3</span>
            </>
          )}
          {graphicId === "g_191_image_etiquette" && (
            <span className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold text-white rounded-xs" style={{ backgroundColor: stroke }}>
              {widget.badge || "DOCUMENT"}
            </span>
          )}
          {graphicId === "g_192_image_fleche_explicative" && (
            <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/95 px-2 py-0.5 rounded border text-[10.5px] font-semibold" style={{ borderColor: stroke }}>
              <span>→</span>
              <span>{widget.title}</span>
            </div>
          )}
        </div>
        {(widget.title || widget.content) && graphicId !== "g_192_image_fleche_explicative" && (
          <div className="mt-1.5 text-[11px] text-slate-700 shrink-0">
            {widget.title && <p className="font-semibold truncate">{widget.title}</p>}
            {widget.content && <p className="text-[10.5px] text-slate-500 line-clamp-2">{widget.content}</p>}
          </div>
        )}
      </div>
    );
  }

  // 11. Icônes et pictogrammes (193–210)
  if (def?.category === "icones") {
    return (
      <div
        className="h-full rounded-xl border p-2.5 flex flex-col items-center justify-center gap-1.5 text-center"
        style={{ backgroundColor: `${fill}70`, borderColor: stroke }}
      >
        <div
          className="w-11 h-11 rounded-lg flex items-center justify-center text-white shadow-xs"
          style={{ backgroundColor: stroke }}
        >
          <Icon className="w-6 h-6" />
        </div>
        {widget.title && (
          <span className="text-xs font-semibold text-slate-900 truncate max-w-full">{widget.title}</span>
        )}
      </div>
    );
  }

  // 12. Mise en page avancée (211–225)
  if (def?.category === "mise_en_page") {
    if (graphicId === "g_212_double_colonne") {
      return (
        <div className="h-full rounded-lg border border-slate-200 bg-white p-3 overflow-hidden flex flex-col">
          {widget.title && <h3 className="text-xs font-bold mb-1.5" style={{ color: stroke }}>{widget.title}</h3>}
          <p style={typoStyle} className={`columns-2 gap-4 text-[11.5px] text-slate-700 leading-relaxed ${bodyTypo}`}>
            {widget.content}
          </p>
        </div>
      );
    }
    if (graphicId === "g_217_bloc_texte_image") {
      const imgUrl = widget.imageUrl || "/src/assets/images/diagram_volcano_structure_1796135447241.jpg";
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex gap-3 overflow-hidden" style={{ borderColor: stroke }}>
          <img src={imgUrl} alt={widget.title} className="w-32 h-full object-cover rounded shrink-0 border border-slate-200" />
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <h3 className="text-xs font-bold mb-1 truncate" style={{ color: stroke }}>{widget.title}</h3>
            <p className="text-[11.5px] text-slate-700 leading-snug">{widget.content}</p>
          </div>
        </div>
      );
    }
    if (graphicId === "g_224_bloc_comparaison") {
      const cols = widget.items ?? ["Notion A | Détail", "Notion B | Détail"];
      return (
        <div className="h-full rounded-lg border bg-white p-2.5 flex flex-col overflow-hidden" style={{ borderColor: stroke }}>
          <h3 className="text-xs font-bold mb-2 truncate" style={{ color: stroke }}>{widget.title}</h3>
          <div className="flex-1 grid grid-cols-2 gap-2">
            {cols.slice(0, 2).map((col, idx) => {
              const [h, b] = col.split("|");
              return (
                <div key={idx} className="rounded border p-2" style={{ borderColor: stroke, backgroundColor: `${fill}50` }}>
                  <p className="text-[11px] font-bold text-slate-900">{(h ?? "").trim()}</p>
                  <p className="text-[10.5px] text-slate-700 mt-0.5">{(b ?? "").trim()}</p>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return (
      <div
        className={`h-full rounded-lg p-3 overflow-hidden flex flex-col ${
          graphicId === "g_215_bloc_texte_ombre" ? "shadow-md border border-slate-200 bg-white" : "border"
        }`}
        style={
          graphicId === "g_215_bloc_texte_ombre"
            ? undefined
            : {
                borderColor: stroke,
                backgroundColor: graphicId === "g_213_bloc_texte_colore" ? fill : "#ffffff",
              }
        }
      >
        <div className="flex items-center gap-2 mb-1">
          {widget.badge && (
            <span className="px-2 py-0.5 rounded text-[10.5px] font-bold text-white" style={{ backgroundColor: stroke }}>
              {widget.badge}
            </span>
          )}
          <h3 className="text-xs font-bold text-slate-900 truncate">{widget.title}</h3>
        </div>
        {widget.content && <p className="text-[11.5px] text-slate-700 leading-snug whitespace-pre-line">{widget.content}</p>}
        {widget.subtitle && <p className="mt-1 text-right text-[11px] italic text-slate-500">— {widget.subtitle}</p>}
        {(widget.items ?? []).length > 0 && (
          <ul className="mt-1 space-y-0.5 text-[11px] text-slate-700">
            {(widget.items ?? []).map((it, i) => (
              <li key={i}>• {it}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // 13. Éléments spéciaux personnalisables (226–240)
  if (graphicId === "g_227_forme_vectorielle_perso" || graphicId === "g_228_illustration_svg_importee") {
    const svgUri = safeSvgDataUrl(widget.customSvg);
    return (
      <div className="h-full w-full flex flex-col items-center justify-center overflow-hidden p-1">
        {svgUri ? (
          <img src={svgUri} alt={widget.title || "Illustration SVG"} className="w-full h-full object-contain pointer-events-none" />
        ) : (
          <div className="w-full h-full border border-dashed border-slate-300 rounded flex items-center justify-center text-[11px] text-slate-500">
            Code SVG vide — modifiez-le dans Format
          </div>
        )}
      </div>
    );
  }
  if (graphicId === "g_226_forme_main") {
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        <svg viewBox="0 0 220 110" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <path d="M 10,16 Q 112,6 208,14 Q 214,56 206,96 Q 108,104 14,94 Q 6,54 10,16 Z" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 14,20 Q 110,10 204,18" fill="none" stroke={stroke} strokeWidth="1" opacity="0.5" />
        </svg>
        <span className="relative z-10 text-xs font-serif italic font-semibold text-slate-900 px-4 text-center">{widget.title}</span>
      </div>
    );
  }
  if (graphicId === "g_229_tampon_graphique") {
    return (
      <div className="h-full flex items-center justify-center">
        <div
          className="px-4 py-1.5 border-4 border-double rounded-md font-mono font-extrabold text-sm tracking-widest uppercase -rotate-6"
          style={{ borderColor: stroke, color: stroke, backgroundColor: `${fill}55` }}
        >
          {widget.title || "VALIDÉ"}
        </div>
      </div>
    );
  }
  if (graphicId === "g_230_sceau_decoratif") {
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <polygon points={makeStarPoints(60, 60, 54, 44, 14)} fill={fill} stroke={stroke} strokeWidth="2.2" />
          <circle cx="60" cy="60" r="36" fill="none" stroke={stroke} strokeWidth="1.6" strokeDasharray="3 2" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          {widget.badge && <span className="text-[10px] font-bold" style={{ color: stroke }}>{widget.badge}</span>}
          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-900">{widget.title}</span>
        </div>
      </div>
    );
  }
  if (graphicId === "g_231_ruban_plie" || graphicId === "g_233_banniere_incurvee") {
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        <svg viewBox="0 0 280 76" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <path d="M 10,18 Q 140,4 270,18 L 260,54 Q 140,40 20,54 Z" fill={stroke} />
        </svg>
        <span className="relative z-10 text-xs font-serif font-bold text-white px-6 truncate">{widget.title}</span>
      </div>
    );
  }
  if (graphicId === "g_232_etiquette_suspendue") {
    return (
      <div className="relative h-full w-full flex flex-col items-center">
        <svg viewBox="0 0 120 130" className="w-full h-full">
          <line x1="60" y1="2" x2="60" y2="26" stroke={stroke} strokeWidth="2" />
          <polygon points="24,38 60,16 96,38 96,122 24,122" fill={fill} stroke={stroke} strokeWidth="2.2" />
          <circle cx="60" cy="30" r="4.5" fill="#fff" stroke={stroke} strokeWidth="2" />
        </svg>
        <div className="absolute inset-0 pt-10 flex flex-col items-center justify-center text-center px-3">
          {widget.badge && <span className="text-[10px] font-bold" style={{ color: stroke }}>{widget.badge}</span>}
          <span className="text-xs font-bold text-slate-900 truncate max-w-full">{widget.title}</span>
        </div>
      </div>
    );
  }
  if (graphicId === "g_234_bulle_dialogue" || graphicId === "g_235_bulle_pensee" || graphicId === "g_236_bulle_explicative") {
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        <svg viewBox="0 0 220 120" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <path
            d="M 16,8 H 204 A 12,12 0 0 1 214,18 V 78 A 12,12 0 0 1 204,88 H 72 L 40,114 L 48,88 H 16 A 12,12 0 0 1 6,78 V 18 A 12,12 0 0 1 16,8 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
          />
        </svg>
        <div className="relative z-10 px-4 pb-4 text-center">
          {widget.badge && <span className="text-[10px] font-bold uppercase block" style={{ color: stroke }}>{widget.badge}</span>}
          <p className="text-xs font-medium text-slate-900 leading-snug">{widget.title}</p>
        </div>
      </div>
    );
  }
  if (graphicId === "g_237_pastille_decor") {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-20 h-20 rounded-full border-4 border-white shadow-md flex items-center justify-center text-xs font-extrabold text-white" style={{ backgroundColor: stroke }}>
          {widget.title}
        </div>
      </div>
    );
  }
  if (graphicId === "g_238_etiquette_adhesive") {
    return (
      <div className="relative h-full rounded-sm border p-3 shadow-sm flex flex-col justify-between" style={{ backgroundColor: "#FEF9C3", borderColor: "#EAB308" }}>
        <p className="text-xs font-bold text-amber-950">{widget.title}</p>
        {widget.content && <p className="text-[11px] text-amber-900 leading-snug">{widget.content}</p>}
      </div>
    );
  }
  if (graphicId === "g_239_effet_surligneur") {
    return (
      <div className="h-full flex items-center px-2">
        <span
          className="px-3 py-1 rounded-xs text-sm font-semibold text-slate-900"
          style={{ background: `linear-gradient(180deg, transparent 30%, ${fill} 30%, ${fill} 92%, transparent 92%)` }}
        >
          {widget.title}
        </span>
      </div>
    );
  }
  // g_240_zone_surbrillance
  return (
    <div
      className="h-full rounded-xl border-2 p-3 flex flex-col justify-center"
      style={{ backgroundColor: `${fill}88`, borderColor: stroke, boxShadow: `0 0 0 4px ${fill}66` }}
    >
      <p className="text-xs font-bold text-slate-900">{widget.title}</p>
      {widget.content && <p className="text-[11px] text-slate-700 mt-0.5">{widget.content}</p>}
    </div>
  );
}
