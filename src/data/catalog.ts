import type { Locale } from "@/i18n/config";

export type LocalizedText = Record<Locale, string>;

export type WeavePattern =
  | "chiffon"
  | "crepe"
  | "satin"
  | "georgette"
  | "voile"
  | "metallic-jacquard"
  | "self-jacquard"
  | "viscose"
  | "nylon"
  | "dobby"
  | "slub"
  | "specialty"
  | "uniform";

export interface FabricCategory {
  slug: string;
  sortOrder: number;
  pattern: WeavePattern;
  name: LocalizedText;
  seoTitle?: LocalizedText;
  seoH1?: LocalizedText;
  seoDescription?: LocalizedText;
  shortTagline: LocalizedText;
  intro: LocalizedText;
  regionalCopy?: LocalizedText;
  listedQualities: string[];
  verifiedNote?: LocalizedText;
  relatedFinishedSlugs?: string[];
}

export interface FabricProduct {
  slug: string;
  canonicalCategory: string;
  crossLinkedCategories: string[];
  tradeName: string;
  pattern: WeavePattern;
  isFeaturedDemo?: boolean;
  shortSummary: LocalizedText;
  description: LocalizedText;
  seoDescription: LocalizedText;
  specs: {
    composition: LocalizedText;
    gsm: LocalizedText;
    width: LocalizedText;
    weave: LocalizedText;
    finish: LocalizedText;
    colours: LocalizedText;
    packing: LocalizedText;
    moq: LocalizedText;
    delivery: LocalizedText;
  };
  applications: Record<Locale, string[]>;
  regionalMarkets: string[];
}

export interface FinishedProduct {
  slug: string;
  name: LocalizedText;
  shortDesc: LocalizedText;
  description: LocalizedText;
  dimensions: LocalizedText;
  fabricChoices: LocalizedText;
  finishing: LocalizedText;
  linkFromUniformHub?: boolean;
}

export interface ApplicationHub {
  slug: string;
  isRegional: boolean;
  title: LocalizedText;
  h1: LocalizedText;
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
  summary: LocalizedText;
  body: LocalizedText;
  countriesOrFocus?: LocalizedText;
  recommendedCategories: string[];
  subSections?: {
    heading: LocalizedText;
    body: LocalizedText;
  }[];
  ctaNote?: LocalizedText;
}

export const FABRIC_CATEGORIES: FabricCategory[] = [
  {
    slug: "chiffon",
    sortOrder: 1,
    pattern: "chiffon",
    name: {
      en: "Chiffon Fabrics",
      fr: "Tissus Mousseline (Chiffon)",
      ar: "أقمشة الشيفون",
      es: "Tejidos Chiffon (Gasa)",
    },
    shortTagline: {
      en: "Hi-Multi, Weightless, 60 Gram, Dani, Satin Chiffon & Nylon Chiffon",
      fr: "Hi-Multi, Weightless, 60 Gram, Dani, Satin Mousseline & Nylon",
      ar: "هاي-ملتي، ويتليس، 60 غرام، داني، ساتان شيفون ونايلون شيفون",
      es: "Hi-Multi, Weightless, 60 Gram, Dani, Satin Chiffon y Nylon Chiffon",
    },
    intro: {
      en: "Lightweight sheer and semi-sheer woven chiffon qualities supplied in solid-dyed and printable finishes for scarves, modest fashion, embroidery bases and layered apparel.",
      fr: "Qualités de tissu mousseline (chiffon) légères, teintes unies ou prêtes pour impression, adaptées aux foulards, broderies et superpositions.",
      ar: "خامات شيفون منسوجة خفيفة الوزن متوفرة بألوان سادة وقابلة للطباعة للأوشحة والحجاب والتطريز والطبقات الخفيفة.",
      es: "Calidades ligeras de gasa chiffon teñidas en liso o preparadas para estampación, ideales para pañuelos, bordado y capas ligeras.",
    },
    regionalCopy: {
      en: "Selected Chiffon qualities may be considered for scarves, hijabs, Shaylas (Sheilas), embroidery and lightweight garments. Gulf applications include headscarves and Jalabiya layers. In North Africa, including Morocco, Algeria and Egypt, suitable qualities may be used for Caftan, Gandoura and Galabeya decorative layers. Somali Dirac (Diraac) and Garbasaar applications depend on fabric specifications.",
      fr: "Certaines qualités de mousseline peuvent convenir aux foulards, hijabs, shaylas, broderies et vêtements légers. Au Golfe pour les foulards et jalabiyas ; en Afrique du Nord (Maroc, Algérie, Égypte) pour le tissu pour caftan, tissu pour gandoura et galabeya ; en Afrique de l'Est pour le dirac selon les spécifications.",
      ar: "قد تناسب بعض أصناف الشيفون الأوشحة والحجاب والشيلات والتطريز والملابس الخفيفة. تشمل الاستخدامات في الخليج أغطية الرأس وطبقات الجلابية، وفي شمال أفريقيا (المغرب والجزائر ومصر) طبقات القفطان والقندورة والجلابية، وفي الصومال الديرا والغربسار حسب المواصفات.",
      es: "Determinadas calidades de chiffon pueden emplearse en bufandas, hijabs, shaylas, bordados y prendas ligeras; en el Golfo para pañuelos y jalabiyas, y en el Norte de África para capas decorativas de caftán, gandoura y galabeya.",
    },
    listedQualities: [
      "Hi-Multi Chiffon",
      "Weightless Chiffon",
      "60 Gram Chiffon",
      "Dani Chiffon",
      "Satin Chiffon",
      "Nylon Chiffon",
    ],
  },
  {
    slug: "crepe",
    sortOrder: 2,
    pattern: "crepe",
    name: {
      en: "Crepe Fabrics",
      fr: "Tissus Crêpe",
      ar: "أقمشة الكريب",
      es: "Tejidos Crepé",
    },
    shortTagline: {
      en: "American, French, Moss, Satin Crepe & Viscose Natural Crepe",
      fr: "Crêpe Américain, Français, Moss, Satin Crêpe & Viscose Naturel",
      ar: "كريب أمريكي، فرنسي، موس، ساتان كريب وفيسكوز ناتشورال كريب",
      es: "Crepé Americano, Francés, Moss, Satén Crepé y Viscosa Natural",
    },
    intro: {
      en: "Textured pebble-hand woven crepes engineered for graceful drape across dresses, robes, embroidery, digital printing and modest outerwear.",
      fr: "Tissus crêpe au toucher grainé offrant un drapé fluide pour robes, abayas, caftans, broderie et impression numérique.",
      ar: "أقمشة كريب منسوجة بملمس مميز وانسيابية عالية للفساتين والأرواب والعبايات والتطريز والطباعة الرقمية.",
      es: "Tejidos crepé con caída fluida y textura granulada para vestidos, túnicas, bordado, estampación digital y moda modesta.",
    },
    regionalCopy: {
      en: "American, French, Satin and Moss Crepe qualities may be considered for dresses, robes, embroidery and modest fashion. North African applications include Caftan, Gandoura and Galabeya styles; Gulf applications include Abaya and Jalabiya (Jellabiya). Selected qualities may suit women's West African Boubou (Bubu) garments.",
      fr: "Les crêpes américain, français, satin et moss conviennent aux robes, broderies et mode pudique : caftans, gandouras et galabeyas en Afrique du Nord ; abayas et jalabiyas dans le Golfe ; boubous féminins en Afrique de l'Ouest.",
      ar: "تناسب خامات الكريب الأمريكي والفرنسي والساتان والموس الفساتين والأرواب والتطريز؛ في شمال أفريقيا للقفطان والقندورة والجلابية، وفي الخليج للعباية والجلابية، وفي غرب أفريقيا لملابس البوبو النسائية.",
      es: "Los crepés americano, francés, satén y moss se adaptan a vestidos, caftanes, gandouras, abayas, jalabiyas y prendas femeninas Boubou de África Occidental.",
    },
    listedQualities: [
      "American Crepe",
      "French Crepe",
      "Moss Crepe",
      "Satin Crepe",
      "Viscose Natural Crepe",
    ],
  },
  {
    slug: "satin",
    sortOrder: 3,
    pattern: "satin",
    name: {
      en: "Satin Fabrics",
      fr: "Tissus Satin",
      ar: "أقمشة الساتان",
      es: "Tejidos Satén",
    },
    shortTagline: {
      en: "Japanese Satin Crepe, Moss Satin, Dull Satin & Satin Plain",
      fr: "Japanese Satin Crepe, Moss Satin, Satin Mat & Satin Uni",
      ar: "كريب ساتان ياباني، موس ساتان، ساتان مطفي وساتان سادة",
      es: "Satin Crepé Japonés, Moss Satin, Satén Mate y Satén Liso",
    },
    intro: {
      en: "Lustrous and matte-finish satin woven fabrics designed for apparel, nightwear, robes, linings and traditional occasion garments.",
      fr: "Tissus satin brillants et mats conçus pour l'habillement, les robes de chambre, la lingerie et les tenues traditionnelles.",
      ar: "أقمشة ساتان بلمعة ناعمة أو مطفية للملابس وملابس النوم والأرواب والأزياء التقليدية الفاخرة.",
      es: "Tejidos de satén con brillo sutil o acabado mate para vestidos, batas, lencería y vestimenta tradicional.",
    },
    regionalCopy: {
      en: "Japanese Satin Crepe, Moss Satin and Dull Satin may suit dresses, nightwear and robes. Selected qualities may be considered for Moroccan Caftan and Takchita, Algerian occasion-wear details, Egyptian Galabeya styles and Gulf Jalabiya, kimono-style robes and dressing gowns.",
      fr: "Le Japanese Satin Crepe, Moss Satin et Dull Satin conviennent aux robes, nuisettes, peignoirs style kimono, ainsi qu'au caftan et takchita marocains, détails de cérémonie algériens, galabeyas égyptiennes et jalabiyas du Golfe.",
      ar: "تناسب خامات كريب الساتان الياباني وموس ساتان والساتان المطفي الفساتين وملابس النوم والأرواب، وكذلك القفطان والتكشيطة المغربية وتفاصيل الأزياء الجزائرية والجلابية المصرية والخليجية.",
      es: "Japanese Satin Crepe, Moss Satin y Dull Satin resultan aptos para vestidos, batas tipo kimono, caftanes y takchitas marroquíes, galabeyas egipcias y jalabiyas del Golfo.",
    },
    listedQualities: [
      "Japanese Satin Crepe",
      "Moss Satin",
      "Dull Satin",
      "Satin Plain",
    ],
  },
  {
    slug: "georgette",
    sortOrder: 4,
    pattern: "georgette",
    name: {
      en: "Georgette Fabrics",
      fr: "Tissus Georgette",
      ar: "أقمشة الجورجيت",
      es: "Tejidos Georgette",
    },
    shortTagline: {
      en: "Russian Georgette, Lion Georgette & Uniform Georgette",
      fr: "Georgette Russe, Lion Georgette & Georgette Uniforme",
      ar: "جورجيت روسي، ليون جورجيت وجورجيت الزي الموحد",
      es: "Georgette Ruso, Lion Georgette y Georgette para Uniformes",
    },
    intro: {
      en: "High-twist resilient georgette qualities balancing breathability, controlled sheer drape and durability for dresses, sarees, dupattas and uniform wear.",
      fr: "Tissus georgette haute torsion alliant respirabilité, tombé fluide et résistance pour robes, saris, dupattas et uniformes.",
      ar: "أقمشة جورجيت عالية الفتل تجمع بين الانسيابية والمتانة للفساتين والساري والدوباتا والزي الموحد.",
      es: "Georgettes de alta torsión que combinan caída elegante y resistencia para vestidos, saris, dupattas y uniformes.",
    },
    regionalCopy: {
      en: "Georgette fabrics may be considered for dresses, sarees, dupattas, uniforms, Gulf Abaya overlays and Jalabiya, North African decorative garment layers and women's West African Boubou-style clothing.",
      fr: "La georgette convient aux robes, saris, dupattas, uniformes, superpositions d'abayas et jalabiyas du Golfe, couches décoratives en Afrique du Nord et boubous en Afrique de l'Ouest.",
      ar: "يناسب الجورجيت الفساتين والساري والدوباتا والزي الموحد وطبقات العبايات والجلابيات في الخليج والملابس المزخرفة في شمال وغرب أفريقيا.",
      es: "Los tejidos georgette son adecuados para vestidos, saris, dupattas, uniformes, capas de abaya y jalabiya en el Golfo y estilos Boubou en África Occidental.",
    },
    listedQualities: [
      "Russian Georgette",
      "Lion Georgette",
      "Uniform Georgette",
    ],
  },
  {
    slug: "voile",
    sortOrder: 5,
    pattern: "voile",
    name: {
      en: "Voile Fabrics",
      fr: "Tissus Voile",
      ar: "أقمشة الفوال",
      es: "Tejidos Voile",
    },
    shortTagline: {
      en: "Cotton Feel Voile (soft handfeel; actual fibre composition specified per quality)",
      fr: "Voile Toucher Coton (composition exacte précisée par fiche technique)",
      ar: "فوال بملمس قطني (تُحدد تركيبة الألياف الفعلية في المواصفات)",
      es: "Voile Tacto Algodón (composición real especificada por calidad)",
    },
    intro: {
      en: "Breathable, soft-touch voile qualities crafted for headwear, scarves, hijabs, Shaylas and summer wraps with verified yarn composition disclosed on every spec sheet.",
      fr: "Voiles respirants au toucher doux pour foulards, hijabs, shaylas et étoles légères, avec composition exacte des fibres indiquée sur chaque fiche.",
      ar: "أقمشة فوال ناعمة ومريحة لأغطية الرأس والأوشحة والحجاب والشيلات، مع توضيح التركيبة الفعلية للألياف في كل بطاقة مواصفات.",
      es: "Tejidos voile transpirables y suaves para pañuelos, hijabs y shaylas, con composición exacta detallada en cada ficha.",
    },
    regionalCopy: {
      en: "Cotton Feel Voile offers a soft, cotton-like feel for scarves, hijabs, Shaylas (Sheilas), dupattas and lightweight headwear. Selected qualities may be considered for Gulf headscarves, Mauritanian Melhfa (Malahfa) and Somali Garbasaar, depending on dimensions, opacity and finish.",
      fr: "Le Voile Toucher Coton offre une main douce pour foulards, hijabs, shaylas et dupattas, ainsi que les foulards du Golfe, la Melhfa mauritanienne et le Garbasaar somalien selon les dimensions et l'opacité.",
      ar: "يوفر فوال بملمس قطني نعومة فائقة للأوشحة والحجاب والشيلات والدوباتا، وقد يناسب أغطية الرأس الخليجية والملحفة الموريتانية والغربسار الصومالي حسب المقاسات والشفافية.",
      es: "Cotton Feel Voile aporta tacto suave para pañuelos, hijabs, shaylas, dupattas, Melhfa mauritana y Garbasaar somalí según dimensiones y opacidad.",
    },
    verifiedNote: {
      en: "Note: 'Cotton Feel' describes tactile handfeel; exact fibre composition (polyester/blends) is always published in technical specifications.",
      fr: "Note : « Toucher Coton » décrit le toucher ; la composition exacte des fibres figure dans la fiche technique.",
      ar: "ملاحظة: يشير الملمس القطني إلى نعومة القماش؛ وتُذكر تركيبة الألياف الحقيقية في المواصفات الفنية.",
      es: "Nota: 'Tacto Algodón' describe el acabado táctil; la composición real se especifica en cada ficha.",
    },
    listedQualities: ["Cotton Feel Voile"],
  },
  {
    slug: "metallic-jacquard",
    sortOrder: 6,
    pattern: "metallic-jacquard",
    name: {
      en: "Metallic Jacquard",
      fr: "Jacquard Métallique",
      ar: "جاكار معدني (ميتاليك)",
      es: "Jacquard Metálico",
    },
    shortTagline: {
      en: "Metallic Chiffon, Metallic Satin & Verified Roto / Zari / Lurex Weaves",
      fr: "Mousseline Métallique, Satin Métallique & Roto/Zari/Lurex vérifiés",
      ar: "شيفون معدني، ساتان معدني وخيوط روتو / زاري / لوريكس المعتمدة",
      es: "Chiffon Metálico, Satén Metálico y Roto / Zari / Lurex verificados",
    },
    intro: {
      en: "Decorative woven jacquard designs incorporating verified metallic-effect yarns in chiffon and satin grounds for festive and ceremonial apparel.",
      fr: "Tissus jacquard décoratifs intégrant des fils à effet métallique sur bases mousseline ou satin pour tenues de cérémonie.",
      ar: "تصاميم جاكار منسوجة مزخرفة بخيوط ذات تأثير معدني على قواعد شيفون وساتان للمناسبات والملابس الاحتفالية.",
      es: "Diseños jacquard tejidos con hilos de efecto metálico verificados sobre bases de gasa y satén para prendas festivas.",
    },
    regionalCopy: {
      en: "Decorative woven designs with metallic-effect yarns may suit selected North African Caftan, Takchita, Gandoura and Karakou decorative applications, Gulf Jalabiya and West African occasion wear. Exact yarn composition and garment suitability vary by quality.",
      fr: "Les motifs tissés à fils métallisés conviennent aux détails de Caftan, Takchita, Gandoura et Karakou en Afrique du Nord, Jalabiya du Golfe et tenues d'occasion en Afrique de l'Ouest.",
      ar: "تناسب التصاميم المنسوجة ذات الخيوط المعدنية تطبيقات القفطان والتكشيطة والقندورة والكراكو في شمال أفريقيا والجلابية الخليجية وملابس المناسبات في غرب أفريقيا.",
      es: "Los diseños con hilos metálicos se adaptan a detalles de caftán, takchita, gandoura, karakou, jalabiya del Golfo y ropa de ceremonia en África Occidental.",
    },
    listedQualities: [
      "Metallic Chiffon Jacquard",
      "Metallic Satin Jacquard",
      "Roto / Zari / Lurex Qualities (verified per lot)",
    ],
  },
  {
    slug: "self-jacquard",
    sortOrder: 7,
    pattern: "self-jacquard",
    name: {
      en: "Self Jacquard",
      fr: "Jacquard Ton sur Ton (Self Jacquard)",
      ar: "جاكار سادة (سيلف جاكار)",
      es: "Jacquard Liso (Self Jacquard)",
    },
    shortTagline: {
      en: "Self-Patterned Chiffon, Satin & French Crepe Jacquard",
      fr: "Mousseline, Satin & Crêpe Français Jacquard ton sur ton",
      ar: "شيفون منقوش ذاتياً، ساتان جاكار وكريب فرنسي جاكار",
      es: "Chiffon, Satén y Crepé Francés con diseño Self Jacquard",
    },
    intro: {
      en: "Subtle tone-on-tone woven motifs integrated directly into chiffon, satin and French crepe constructions for understated luxury apparel and modest wear.",
      fr: "Motifs tissés ton sur ton intégrés aux bases mousseline, satin et crêpe français pour une élégance sobre.",
      ar: "نقوش منسوجة بنفس اللون مدمجة في نسيج الشيفون والساتان والكريب الفرنسي لأناقة راقية ومحتشمة.",
      es: "Motivos tejidos tono sobre tono integrados en gasa, satén y crepé francés para prendas sofisticadas y moda modesta.",
    },
    regionalCopy: {
      en: "Self Jacquard fabrics feature woven patterns in Chiffon, Satin, Crepe and other constructions. Selected qualities may suit dresses, robes, North African Caftan, Gandoura and Jabador, Gulf Jalabiya and Abaya overlays, depending on garment requirements.",
      fr: "Les tissus Self Jacquard offrent des motifs tissés sur mousseline, satin et crêpe pour robes, peignoirs, Caftan, Gandoura, Jabador, Jalabiya et Abaya.",
      ar: "تتميز أقمشة السيلف جاكار بنقوش منسوجة على الشيفون والساتان والكريب وتناسب الفساتين والأرواب والقفطان والقندورة والجبادور والجلابية والعباية.",
      es: "Los tejidos Self Jacquard combinan motivos tejidos sobre chiffon, satén y crepé para vestidos, caftanes, gandouras, jabador, jalabiyas y capas de abaya.",
    },
    listedQualities: [
      "Self-Patterned Chiffon Jacquard",
      "Self-Patterned Satin Jacquard",
      "French Crepe Self Jacquard",
    ],
  },
  {
    slug: "viscose-rayon",
    sortOrder: 8,
    pattern: "viscose",
    name: {
      en: "Viscose / Rayon",
      fr: "Viscose / Rayonne",
      ar: "فيسكوز / رايون",
      es: "Viscosa / Rayón",
    },
    shortTagline: {
      en: "LIVA Rayon (verified), Spun Viscose, Natural Crepe & Digital Print Qualities",
      fr: "Rayonne LIVA (vérifiée), Viscose Filée, Crêpe Naturel & Qualités Imprimées",
      ar: "رايون LIVA (المعتمد)، فيسكوز مغزول، كريب طبيعي وخامات الطباعة الرقمية",
      es: "Rayón LIVA (verificado), Viscosa Hilada, Crepé Natural y Estampación Digital",
    },
    intro: {
      en: "Breathable cellulosic-feel viscose and spun rayon woven qualities engineered for high dye absorption, digital printing and fluid summer apparel.",
      fr: "Tissus en viscose et rayonne respirants offrant une excellente tenue à l'impression numérique et aux vêtements fluides.",
      ar: "أقمشة فيسكوز ورايون عالية النفاذية للهواء ومثالية للطباعة الرقمية والملابس الصيفية الانسيابية.",
      es: "Tejidos de viscosa y rayón transpirables con excelente absorción para estampación digital y confección fluida.",
    },
    verifiedNote: {
      en: "Licence & certification claims (including LIVA accreditation) are displayed only against verified lot documentation.",
      fr: "Les certifications (y compris LIVA) ne sont affichées qu'après vérification documentaire.",
      ar: "تُعرض شهادات الاعتماد (مثل LIVA) فقط بناءً على المستندات الموثقة المعتمدة.",
      es: "Las acreditaciones (incluida LIVA) se muestran únicamente tras verificación documental.",
    },
    listedQualities: [
      "LIVA Rayon (licence verified)",
      "Spun Viscose",
      "Viscose Natural Crepe",
      "Digitally Printed Viscose Qualities",
    ],
  },
  {
    slug: "nylon",
    sortOrder: 9,
    pattern: "nylon",
    name: {
      en: "Nylon Fabrics",
      fr: "Tissus Nylon",
      ar: "أقمشة النايلون",
      es: "Tejidos de Nylon",
    },
    shortTagline: {
      en: "Nylon Chiffon, Nylon Dupatta Fabric & Nylon Mesh / Filter Fabric",
      fr: "Mousseline Nylon, Tissu Dupatta Nylon & Maille / Filtre Nylon",
      ar: "شيفون نايلون، قماش دوباتا نايلون وشبك نايلون / قماش فلترة",
      es: "Chiffon de Nylon, Tejido para Dupatta y Malla / Filtro de Nylon",
    },
    intro: {
      en: "High-tenacity nylon woven fabrics including crisp dupatta bases, sheer nylon chiffon and specialized industrial/technical mesh structures.",
      fr: "Tissus en nylon haute ténacité incluant mousseline nylon, bases dupattas et mailles techniques/filtrantes.",
      ar: "أقمشة نايلون عالية المتانة تشمل شيفون النايلون وأقمشة الدوباتا والشبك الفني.",
      es: "Tejidos de nylon de alta tenacidad que abarcan chiffon, bases para dupatta y mallas técnicas o de filtrado.",
    },
    listedQualities: [
      "Nylon Chiffon",
      "Nylon Dupatta Fabric",
      "Nylon Mesh / Filter Fabric",
    ],
  },
  {
    slug: "dobby-chanderi",
    sortOrder: 10,
    pattern: "dobby",
    name: {
      en: "Dobby & Chanderi",
      fr: "Dobby & Chanderi",
      ar: "دوبي وتشانديري",
      es: "Dobby y Chanderi",
    },
    shortTagline: {
      en: "PV Dobby, PV Chanderi Dobby, Chanderi Chiffon & Tissue Chiffon",
      fr: "PV Dobby, PV Chanderi Dobby, Chanderi Mousseline & Tissue Mousseline",
      ar: "بي في دوبي، بي في تشانديري دوبي، تشانديري شيفون وتيشو شيفون",
      es: "PV Dobby, PV Chanderi Dobby, Chanderi Chiffon y Tissue Chiffon",
    },
    intro: {
      en: "Micro-geometric dobby textures and crisp, translucent Chanderi & tissue constructions tailored for ethnic ensembles, dupattas and festive overlays.",
      fr: "Textures dobby micro-géométriques et étoffes Chanderi & Tissue translucides pour tenues ethniques, dupattas et sur-robes.",
      ar: "أنسجة دوبي هندسية دقيقة وخامات تشانديري وتيشو شبه شفافة للأزياء التقليدية والدوباتا.",
      es: "Texturas dobby geométricas y construcciones Chanderi y Tissue translúcidas para conjuntos tradicionales y dupattas.",
    },
    listedQualities: [
      "PV Dobby",
      "PV Chanderi Dobby",
      "Chanderi Chiffon",
      "Tissue Chiffon",
    ],
  },
  {
    slug: "slub-linen-look",
    sortOrder: 11,
    pattern: "slub",
    name: {
      en: "Slub & Linen-Look",
      fr: "Slub & Aspect Lin",
      ar: "سلاب وإيحاء الكتان",
      es: "Slub y Efecto Lino",
    },
    shortTagline: {
      en: "Linen Slub, Poly Linen Slub & Poly Linen (verified fibre content)",
      fr: "Linen Slub, Poly Linen Slub & Poly Lin (teneur en fibres vérifiée)",
      ar: "لينين سلاب، بولي لينين سلاب وبولي لينين",
      es: "Linen Slub, Poly Linen Slub y Poly Linen (contenido verificado)",
    },
    intro: {
      en: "Natural-look irregular slub yarns offering crisp tailoring texture and visual linen character with predictable care and consistent bulk dyeability.",
      fr: "Fils flammés à l'aspect lin naturel offrant tenue structurée et constance de teinture en grande série.",
      ar: "خيوط سلاب بمظهر كتان طبيعي تجمع بين الملمس الأنيق وثبات الصباغة في كميات الجملة.",
      es: "Hilados slub de textura orgánica con caída estructurada y teñido uniforme para pedidos mayoristas.",
    },
    verifiedNote: {
      en: "Exact fibre ratio (linen vs. polyester blend) is confirmed per quality in the master technical sheet.",
      fr: "Le pourcentage exact de fibres (lin / polyester) est confirmé par qualité dans la fiche technique.",
      ar: "يتم تأكيد نسبة الألياف الدقيقة لكل صنف في جدول المواصفات الفني.",
      es: "La proporción exacta de fibra se confirma por calidad en la ficha técnica maestra.",
    },
    listedQualities: ["Linen Slub", "Poly Linen Slub", "Poly Linen"],
  },
  {
    slug: "specialty",
    sortOrder: 12,
    pattern: "specialty",
    name: {
      en: "Specialty Fabrics",
      fr: "Tissus Spéciaux",
      ar: "أقمشة خاصة (سبيشياليتي)",
      es: "Tejidos Especiales",
    },
    shortTagline: {
      en: "Sofelene, Sapphire, Saffron Plus, Honey Silk, Rich Look & Semi Lazer",
      fr: "Sofelene, Sapphire, Saffron Plus, Honey Silk, Rich Look & Semi Lazer",
      ar: "سوفيلين، سافاير، سافرون بلس، هوني سيلك، ريتش لوك وسيمي ليزر",
      es: "Sofelene, Sapphire, Saffron Plus, Honey Silk, Rich Look y Semi Lazer",
    },
    intro: {
      en: "Proprietary and signature Surat trade qualities crafted for distinct surface sheen, structural handfeel and specialized garment silhouettes.",
      fr: "Qualités exclusives de Surat conçues pour des touchers, tombés et rendus de surface spécifiques.",
      ar: "خامات تجارية مميزة من سورات مصممة بلمعة وملمس خاص لقصات ملابس متفردة.",
      es: "Calidades comerciales exclusivas de Surat diseñadas con acabados de superficie y caída distintivos.",
    },
    listedQualities: [
      "Sofelene",
      "Sapphire",
      "Saffron Plus",
      "Honey Silk",
      "Rich Look",
      "Semi Lazer",
    ],
  },
  {
    slug: "uniform-fabrics",
    sortOrder: 13,
    pattern: "uniform",
    name: {
      en: "Uniform Fabrics",
      fr: "Tissus pour Uniformes",
      ar: "أقمشة الزي الموحد",
      es: "Tejidos para Uniformes",
    },
    seoTitle: {
      en: "Uniform Saree & Dupatta Fabrics | Vaibhav Silks",
      fr: "Tissus pour Saris et Dupattas d'Uniformes | Vaibhav Silks",
      ar: "أقمشة ساري ودوباتا الزي الموحد | Vaibhav Silks",
      es: "Tejidos para Saris y Dupattas de Uniforme | Vaibhav Silks",
    },
    seoH1: {
      en: "Uniform Fabrics, Sarees & Dupattas",
      fr: "Tissus, Saris & Dupattas d'Uniformes",
      ar: "أقمشة وساري ودوباتا الزي الموحد",
      es: "Tejidos, Saris y Dupattas para Uniformes",
    },
    seoDescription: {
      en: "Explore woven fabrics and finished sarees and dupattas for uniform requirements. Bulk supply from Vaibhav Silks, Surat.",
      fr: "Tissus tissés et saris/dupattas finis pour uniformes institutionnels. Fourniture en gros depuis Surat, Inde.",
      ar: "استكشف الأقمشة المنسوجة والساري والدوباتا الجاهزة لمتطلبات الزي الموحد بكميات الجملة من سورات.",
      es: "Explore tejidos planos y saris/dupattas terminados para uniformes institucionales al por mayor desde Surat.",
    },
    shortTagline: {
      en: "Russian Georgette, 70x68 Georgette & Poly Crepe Uniform Qualities + Finished Sarees & Dupattas",
      fr: "Georgette Russe, Georgette 70x68 & Poly Crêpe Uniforme + Saris & Dupattas finis",
      ar: "جورجيت روسي، جورجيت 70x68 وبولي كريب للزي الموحد + ساري ودوباتا جاهزة",
      es: "Georgette Ruso, Georgette 70x68 y Poly Crepé + Saris y Dupattas de Uniforme",
    },
    intro: {
      en: "Vaibhav Silks manufactures and supplies woven fabrics for uniform applications, including Uniform Saree Fabrics and Uniform Dupatta Fabrics. Our range includes Russian Georgette, 70x68 Georgette, Poly Crepe and other suitable qualities according to customer specifications. We cater to uniform wholesalers, distributors, institutions and garment manufacturers. Finished uniform sarees and dupattas are available for suitable bulk orders.",
      fr: "Vaibhav Silks fabrique et fournit des tissus pour uniformes, notamment des tissus pour saris et dupattas d'uniformes : Georgette Russe, Georgette 70x68 et Poly Crêpe pour distributeurs, institutions et confectionneurs.",
      ar: "تصنع وتورد Vaibhav Silks أقمشة مخصصة للزي الموحد بما في ذلك أقمشة ساري ودوباتا الزي الموحد (جورجيت روسي، جورجيت 70x68 وبولي كريب) لتجار الجملة والمؤسسات، مع توفر المنتجات الجاهزة لطلبات الجملة المناسبة.",
      es: "Vaibhav Silks fabrica y suministra tejidos para uniformes, incluyendo telas para saris y dupattas institucionales en calidades Georgette Ruso, 70x68 y Poly Crepé para mayoristas, instituciones y fabricantes.",
    },
    listedQualities: [
      "Russian Georgette",
      "70x68 Georgette",
      "Poly Crepe Uniform Quality",
    ],
    relatedFinishedSlugs: ["uniform-sarees", "uniform-dupattas"],
  },
];

export const FABRIC_PRODUCTS: FabricProduct[] = [
  {
    slug: "japanese-satin-crepe",
    canonicalCategory: "satin",
    crossLinkedCategories: ["satin", "crepe"],
    tradeName: "Japanese Satin Crepe",
    pattern: "satin",
    isFeaturedDemo: true,
    shortSummary: {
      en: "Signature high-drape woven satin crepe suited for dresses, robes, nightwear and traditional garments.",
      fr: "Satin crêpe fluide pour robes, peignoirs, lingerie et tenues traditionnelles (caftans, jalabiyas).",
      ar: "كريب ساتان ياباني بانسيابية عالية للفساتين والأرواب وملابس النوم والقفطان والجلابية.",
      es: "Satén crepé japonés de caída fluida para vestidos, batas, lencería y vestimenta tradicional.",
    },
    description: {
      en: "Vaibhav Silks offers Japanese Satin Crepe Fabric for wholesale textile buyers and garment manufacturers. Selected qualities may be used for dresses, robes, nightwear and fashion garments, including Moroccan Caftans, Gulf Jalabiyas and kimono-style robes, depending on fabric weight, width, drape and finish. Share your required specifications, colours, quantity and destination for a quotation.",
      fr: "Vaibhav Silks propose le tissu Japanese Satin Crepe aux acheteurs en gros et confectionneurs. Selon le grammage, la laize, le drapé et la finition, certaines qualités conviennent aux robes, peignoirs style kimono, nuisettes, caftans marocains et jalabiyas du Golfe. Indiquez vos spécifications, coloris, quantité et destination pour un devis.",
      ar: "تقدم Vaibhav Silks قماش كريب الساتان الياباني لمشتري الأقمشة بالجملة ومصانع الملابس. تناسب بعض الأصناف الفساتين والأرواب وملابس النوم والأزياء بما فيها القفطان المغربي والجلابية الخليجية وأرواب الكيمونو، وذلك حسب الوزن والعرض والانسيابية والتشطيب. شاركنا مواصفاتك وكمياتك وميناء الوصول للحصول على عرض سعر.",
      es: "Vaibhav Silks ofrece tejido Japanese Satin Crepe para compradores mayoristas y fabricantes de prendas. Según gramaje, ancho, caída y acabado, resulta idóneo para vestidos, batas tipo kimono, caftanes marroquíes y jalabiyas del Golfo. Comparta sus especificaciones, colores, cantidad y destino.",
    },
    seoDescription: {
      en: "Japanese Satin Crepe fabric for apparel, robes and selected traditional wear. Bulk fabric supply from Vaibhav Silks, Surat, India.",
      fr: "Tissu Japanese Satin Crepe pour habillement, peignoirs et tenues traditionnelles. Fourniture en gros depuis Surat, Inde.",
      ar: "قماش كريب ساتان ياباني للملابس والأرواب والأزياء التقليدية. توريد بالجملة من Vaibhav Silks في سورات، الهند.",
      es: "Tejido Japanese Satin Crepe para vestidos, batas y vestimenta tradicional. Suministro mayorista desde Surat, India.",
    },
    specs: {
      composition: {
        en: "Polyester / Blended (Confirmed per approved master quality sheet)",
        fr: "Polyester / Mélangé (Confirmé selon fiche technique maître)",
        ar: "بوليستر / مخلوط (يؤكد حسب ملف المواصفات المعتمد)",
        es: "Poliéster / Mezcla (Confirmado según ficha técnica maestra)",
      },
      gsm: {
        en: "Per buyer spec / pending owner master table confirmation",
        fr: "Selon cahier des charges / en attente de fiche maître",
        ar: "حسب مواصفة المشتري / قيد التأكيد من ملف المالك",
        es: "Según requerimiento / pendiente de ficha maestra",
      },
      width: {
        en: "Usable & full width confirmed per quality (typically 44 in / 58 in range)",
        fr: "Laize utile et totale confirmées par qualité",
        ar: "العرض الصافي والكامل يؤكد لكل صنف",
        es: "Ancho útil y total confirmados por calidad",
      },
      weave: {
        en: "Satin-face woven crepe back construction",
        fr: "Armure satin endroit / envers crêpe tissé",
        ar: "نسيج بوجه ساتان وظهر كريب",
        es: "Ligamento satén en cara y crepé en revés",
      },
      finish: {
        en: "Solid-dyed, PFD (Prepared for Dyeing/Printing) or digitally printed",
        fr: "Teint uni, prêt à teindre/imprimer (PFD) ou impression numérique",
        ar: "مصبوغ سادة أو جاهز للصباغة أو مطبوع رقمياً",
        es: "Teñido liso, preparado para estampación o estampado digital",
      },
      colours: {
        en: "Custom Pantone shade dyeing & active shade card matching",
        fr: "Teinture sur nuancier Pantone ou carte couleurs active",
        ar: "صباغة مخصصة حسب درجات بانتون أو كتالوج الألوان",
        es: "Teñido personalizado Pantone o carta de colores activa",
      },
      packing: {
        en: "Export-grade roll / flat-fold bale or carton packing at Surat facility",
        fr: "Rouleaux ou plis conditionnés en balles/cartons export à Surat",
        ar: "تغليف رولات أو أثواب مطوية للتصدير في منشأتنا بسورات",
        es: "Embalaje exportación en rollos o fardos/cajas en Surat",
      },
      moq: {
        en: "Wholesale & container-load MOQ confirmed on quotation",
        fr: "MOQ gros / conteneur confirmé sur devis",
        ar: "الحد الأدنى لطلبات الجملة والحاويات يؤكد عند عرض السعر",
        es: "MOQ mayorista / contenedor confirmado en cotización",
      },
      delivery: {
        en: "Order-specific dispatch schedule per shade quantity & destination port",
        fr: "Délai spécifique selon quantité par coloris et port de destination",
        ar: "جدول التسليم يُحدد حسب الكمية وميناء الوصول",
        es: "Plazo específico según cantidad por color y puerto de destino",
      },
    },
    applications: {
      en: [
        "Moroccan Caftans & Takchitas",
        "Gulf Jalabiyas & Modest Dresses",
        "Kimono-Style Robes & Dressing Gowns",
        "Nightwear & Fashion Apparel",
      ],
      fr: [
        "Caftans & Takchitas marocains",
        "Jalabiyas du Golfe & Robes pudiques",
        "Peignoirs style kimono & Robes de chambre",
        "Lingerie de nuit & Prêt-à-porter",
      ],
      ar: [
        "القفطان والتكشيطة المغربية",
        "الجلابية الخليجية والفساتين المحتشمة",
        "أرواب الكيمونو وملابس المنزل",
        "ملابس النوم والأزياء النسائية",
      ],
      es: [
        "Caftanes y Takchitas marroquíes",
        "Jalabiyas del Golfo y Vestidos",
        "Batas tipo kimono",
        "Lencería de noche y Moda femenina",
      ],
    },
    regionalMarkets: ["North Africa", "Gulf Region", "Domestic Wholesale"],
  },
  {
    slug: "hi-multi-chiffon",
    canonicalCategory: "chiffon",
    crossLinkedCategories: ["chiffon"],
    tradeName: "Hi-Multi Chiffon",
    pattern: "chiffon",
    shortSummary: {
      en: "Versatile sheer-soft woven chiffon widely specified for scarves, hijabs, embroidery and layered apparel.",
      fr: "Tissu mousseline polyvalent au toucher doux pour foulards, hijabs, broderie et superpositions.",
      ar: "شيفون هاي-ملتي ناعم ومتعدد الاستخدامات للأوشحة والحجاب والتطريز والطبقات الخفيفة.",
      es: "Gasa chiffon versátil de tacto suave para pañuelos, hijabs, bordado y capas.",
    },
    description: {
      en: "Hi-Multi Chiffon delivers balanced transparency, flowing drape and reliable dye uptake across bulk shade assortments for headscarves, hijabs, Shaylas and decorative garment layers.",
      fr: "La mousseline Hi-Multi offre une transparence équilibrée, un tombé fluide et une excellente uniformité de teinture en série.",
      ar: "يوفر شيفون هاي-ملتي توازناً مثالياً بين الخفة والانسيابية وثبات الألوان لطلبات الجملة.",
      es: "Hi-Multi Chiffon ofrece transparencia equilibrada, caída fluida y teñido uniforme en lotes mayoristas.",
    },
    seoDescription: {
      en: "Hi-Multi Chiffon wholesale woven fabric from Vaibhav Silks, Surat. Suited for scarves, hijabs, embroidery and lightweight garments.",
      fr: "Tissu mousseline Hi-Multi en gros de Vaibhav Silks, Surat pour foulards, hijabs et broderie.",
      ar: "قماش شيفون هاي-ملتي بالجملة من Vaibhav Silks في سورات للأوشحة والحجاب والتطريز.",
      es: "Tejido Hi-Multi Chiffon al por mayor de Vaibhav Silks, Surat para pañuelos, hijabs y bordado.",
    },
    specs: {
      composition: {
        en: "100% Polyester (Confirmed per quality card)",
        fr: "100% Polyester (Confirmé par fiche technique)",
        ar: "١٠٠٪ بوليستر (تؤكد حسب بطاقة الصنف)",
        es: "100% Poliéster (Confirmado por ficha)",
      },
      gsm: {
        en: "Confirmed per buyer requirement & master sheet",
        fr: "Confirmé selon besoin acheteur et fiche maître",
        ar: "يؤكد حسب متطلبات المشتري والجدول الرئيسي",
        es: "Confirmado según requerimiento y ficha maestra",
      },
      width: {
        en: "44 in / 58 in options confirmed per order",
        fr: "Options 44 / 58 pouces confirmées par commande",
        ar: "خيارات عرض ٤٤ / ٥٨ بوصة حسب الطلب",
        es: "Opciones de 44 / 58 pulgadas según pedido",
      },
      weave: {
        en: "Plain high-twist woven chiffon",
        fr: "Armure toile mousseline haute torsion",
        ar: "نسيج سادة شيفون عالي الفتل",
        es: "Ligamento tafetán chiffon alta torsión",
      },
      finish: {
        en: "Solid-dyed, PFD or printed",
        fr: "Teint uni, PFD ou imprimé",
        ar: "مصبوغ سادة أو جاهز للطباعة أو مطبوع",
        es: "Teñido liso, PFD o estampado",
      },
      colours: {
        en: "Bulk solid shades & custom lab-dips",
        fr: "Nuances unies en gros et contre-types",
        ar: "ألوان سادة بالجملة ومطابقة عينات مخبرية",
        es: "Tonos sólidos al por mayor y muestras de laboratorio",
      },
      packing: {
        en: "Export roll or folded bale packing",
        fr: "Conditionnement export en rouleaux ou balles",
        ar: "تغليف تصدير رولات أو بالات",
        es: "Embalaje de exportación en rollos o fardos",
      },
      moq: {
        en: "Bulk wholesale / export MOQ on quotation",
        fr: "MOQ gros / export sur devis",
        ar: "الحد الأدنى للطلب بالجملة والتصدير عند عرض السعر",
        es: "MOQ mayorista / exportación bajo cotización",
      },
      delivery: {
        en: "Order-specific schedule upon spec confirmation",
        fr: "Délai spécifique après validation technique",
        ar: "يُحدد موعد التسليم عند تأكيد المواصفات",
        es: "Plazo específico al confirmar especificaciones",
      },
    },
    applications: {
      en: ["Scarves, Hijabs & Shaylas", "Embroidery Base", "Caftan & Jalabiya Overlays", "Somali Dirac (per spec)"],
      fr: ["Foulards, Hijabs & Shaylas", "Support de broderie", "Sur-couches Caftan & Jalabiya", "Dirac somalien (selon specs)"],
      ar: ["أوشحة وحجاب وشيلات", "قماش أساس للتطريز", "طبقات القفطان والجلابية", "الديرع الصومالي (حسب المواصفات)"],
      es: ["Pañuelos, Hijabs y Shaylas", "Base de bordado", "Capas para Caftán y Jalabiya", "Dirac somalí (según ficha)"],
    },
    regionalMarkets: ["Gulf Region", "North Africa", "East Africa"],
  },
  {
    slug: "60-gram-chiffon",
    canonicalCategory: "chiffon",
    crossLinkedCategories: ["chiffon"],
    tradeName: "60 Gram Chiffon",
    pattern: "chiffon",
    shortSummary: {
      en: "Classic trade-standard chiffon quality used across printed and solid-dyed apparel and headwear.",
      fr: "Qualité mousseline classique pour vêtements imprimés/unis et foulards.",
      ar: "صنف شيفون قياسي شائع للملابس المطبوعة والسادة وأغطية الرأس.",
      es: "Chiffon estándar comercial para prendas lisas o estampadas y pañuelos.",
    },
    description: {
      en: "60 Gram Chiffon provides dependable weave density for embroidery work, digital printing, dupattas and flowing modest garments.",
      fr: "La mousseline 60 Gram offre une densité adaptée à la broderie, à l'impression et aux dupattas.",
      ar: "يوفر شيفون 60 غرام كثافة نسيج مناسبة للتطريز والطباعة الرقمية والدوباتا والملابس الانسيابية.",
      es: "El Chiffon 60 Gram brinda densidad equilibrada para bordado, estampación y dupattas.",
    },
    seoDescription: {
      en: "60 Gram Chiffon fabric manufacturer & exporter in Surat, India | Vaibhav Silks.",
      fr: "Fabricant de tissu mousseline 60 Gram à Surat, Inde | Vaibhav Silks.",
      ar: "مصنع ومصدر قماش شيفون 60 غرام في سورات، الهند | Vaibhav Silks.",
      es: "Fabricante de tejido Chiffon 60 Gram en Surat, India | Vaibhav Silks.",
    },
    specs: {
      composition: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد حسب الجدول الرئيسي", es: "Confirmado por ficha maestra" },
      gsm: { en: "Standard trade quality; exact GSM confirmed on spec", fr: "Qualité standard ; GSM exact confirmé sur fiche", ar: "صنف تجاري قياسي؛ يُؤكد الوزن بالغرام عند الطلب", es: "Calidad estándar; GSM exacto confirmado en ficha" },
      width: { en: "Confirmed per quality sheet", fr: "Confirmé par fiche qualité", ar: "يؤكد حسب بطاقة الصنف", es: "Confirmado según ficha de calidad" },
      weave: { en: "Balanced plain chiffon weave", fr: "Toile mousseline équilibrée", ar: "نسيج شيفون متوازن", es: "Ligamento chiffon equilibrado" },
      finish: { en: "Solid-dyed / Printable", fr: "Teint uni / Imprimable", ar: "مصبوغ سادة / قابل للطباعة", es: "Teñido liso / Estampable" },
      colours: { en: "Custom Pantone / Shade card", fr: "Pantone / Carte couleurs", ar: "ألوان بانتون مخصصة", es: "Pantone / Carta de colores" },
      packing: { en: "Export rolls / bales", fr: "Rouleaux / Balles export", ar: "رولات / بالات تصدير", es: "Rollos / Fardos exportación" },
      moq: { en: "Confirmed on quotation", fr: "Confirmé sur devis", ar: "يؤكد عند عرض السعر", es: "Confirmado en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Dupattas & Scarves", "Embroidery Bases", "Lightweight Dresses"],
      fr: ["Dupattas & Foulards", "Supports de broderie", "Robes légères"],
      ar: ["دوباتا وأوشحة", "أساس للتطريز", "فساتين خفيفة"],
      es: ["Dupattas y Pañuelos", "Bases de bordado", "Vestidos ligeros"],
    },
    regionalMarkets: ["Gulf Region", "North Africa", "Domestic Wholesale"],
  },
  {
    slug: "french-crepe",
    canonicalCategory: "crepe",
    crossLinkedCategories: ["crepe"],
    tradeName: "French Crepe",
    pattern: "crepe",
    shortSummary: {
      en: "Smooth matte-drape crepe ideal for Caftans, Abayas, Jalabiyas, robes and fashion dresses.",
      fr: "Crêpe fluide au tombé mat idéal pour caftans, abayas, jalabiyas et robes.",
      ar: "كريب فرنسي ناعم بانسيابية مطفية للقفطان والعباية والجلابية والفساتين.",
      es: "Crepé francés mate fluido para caftanes, abayas, jalabiyas y vestidos.",
    },
    description: {
      en: "French Crepe is widely specified by apparel manufacturers and modest-wear importers seeking an opaque, comfortable drape with minimal sheen.",
      fr: "Le Crêpe Français est prisé des confectionneurs et importateurs de mode pudique pour son opacité et son tombé fluide.",
      ar: "يُطلب الكريب الفرنسي بكثرة من مصانع الملابس والمستوردين لقوامه المتماسك وملمسه المريح.",
      es: "El Crepé Francés es demandado por fabricantes e importadores por su caída fluida y opacidad equilibrada.",
    },
    seoDescription: {
      en: "French Crepe woven fabric manufacturer & exporter in Surat | Vaibhav Silks.",
      fr: "Tissu Crêpe Français en gros fabricant exportateur | Vaibhav Silks.",
      ar: "مصنع ومصدر قماش كريب فرنسي بالجملة من سورات | Vaibhav Silks.",
      es: "Fabricante y exportador de Crepé Francés al por mayor | Vaibhav Silks.",
    },
    specs: {
      composition: { en: "Polyester / Blended (Confirmed per spec)", fr: "Polyester / Mélangé (Confirmé sur fiche)", ar: "بوليستر / مخلوط (يؤكد بالمواصفات)", es: "Poliéster / Mezcla (Confirmado)" },
      gsm: { en: "Confirmed per master spreadsheet", fr: "Confirmé par tableau maître", ar: "يؤكد حسب الجدول الرئيسي", es: "Confirmado por ficha maestra" },
      width: { en: "44 in / 58 in range per quality", fr: "Largeur 44 / 58 pouces selon qualité", ar: "عرض ٤٤ / ٥٨ بوصة حسب الصنف", es: "Ancho 44 / 58 pulgadas según calidad" },
      weave: { en: "Twisted crepe weave", fr: "Armure crêpe torsadée", ar: "نسيج كريب مفتول", es: "Ligamento crepé torcido" },
      finish: { en: "Soft matte finish, dyed or printed", fr: "Finition mate douce, teinte ou imprimée", ar: "تشطيب مطفي ناعم، مصبوغ أو مطبوع", es: "Acabado mate suave, teñido o estampado" },
      colours: { en: "Custom Pantone & export shade assortments", fr: "Nuances Pantone & assortiments export", ar: "درجات بانتون وتشكيلات تصدير", es: "Tonos Pantone y surtidos de exportación" },
      packing: { en: "Export roll / bale packing", fr: "Rouleaux / Balles export", ar: "رولات / بالات تصدير", es: "Rollos / Fardos de exportación" },
      moq: { en: "Wholesale bulk MOQ on enquiry", fr: "MOQ gros sur demande", ar: "الحد الأدنى لطلبات الجملة عند الاستفسار", es: "MOQ mayorista bajo consulta" },
      delivery: { en: "Order-specific per destination port", fr: "Selon commande et port de destination", ar: "حسب الطلب وميناء الوصول", es: "Según pedido y puerto de destino" },
    },
    applications: {
      en: ["Moroccan Caftans & Gandoura", "Gulf Abayas & Jalabiyas", "Robes & Nightwear", "West African Boubou"],
      fr: ["Caftans & Gandouras", "Abayas & Jalabiyas", "Peignoirs & Lingerie", "Boubous d'Afrique de l'Ouest"],
      ar: ["القفطان والقندورة", "العبايات والجلابيات", "الأرواب وملابس النوم", "البوبو لغرب أفريقيا"],
      es: ["Caftanes y Gandouras", "Abayas y Jalabiyas", "Batas y Lencería", "Boubou de África Occidental"],
    },
    regionalMarkets: ["North Africa", "Gulf Region", "West Africa"],
  },
  {
    slug: "russian-georgette",
    canonicalCategory: "georgette",
    crossLinkedCategories: ["georgette", "uniform-fabrics"],
    tradeName: "Russian Georgette",
    pattern: "georgette",
    shortSummary: {
      en: "Structured, resilient georgette quality widely chosen for uniform sarees, dupattas and formal drapes.",
      fr: "Georgette structurée et résistante très demandée pour saris d'uniformes, dupattas et robes.",
      ar: "جورجيت روسي متين ومطلوب لساري الزي الموحد والدوباتا والأزياء الرسمية.",
      es: "Georgette ruso resistente, elegido para saris de uniforme, dupattas y vestidos.",
    },
    description: {
      en: "Russian Georgette offers dependable recovery, crisp surface grain and wash durability suited for institutional uniform sarees, dupattas and everyday apparel.",
      fr: "La Georgette Russe offre tenue, grain net et durabilité au lavage pour les uniformes et le prêt-à-porter.",
      ar: "يتميز الجورجيت الروسي بثبات الشكل ومتانة الغسيل مما يجعله مثالياً لساري الزي الموحد والدوباتا.",
      es: "El Georgette Ruso ofrece excelente recuperación, grano definido y durabilidad al lavado para uniformes y confección.",
    },
    seoDescription: {
      en: "Russian Georgette fabric manufacturer for uniforms, sarees & apparel | Vaibhav Silks Surat.",
      fr: "Tissu Georgette Russe pour uniformes, saris et confection | Vaibhav Silks Surat.",
      ar: "مصنع قماش جورجيت روسي للزي الموحد والساري والملابس | Vaibhav Silks سورات.",
      es: "Fabricante de Georgette Ruso para uniformes, saris y confección | Vaibhav Silks Surat.",
    },
    specs: {
      composition: { en: "100% Polyester (Confirmed per master sheet)", fr: "100% Polyester (Confirmé par fiche maître)", ar: "١٠٠٪ بوليستر (يؤكد بالجدول الرئيسي)", es: "100% Poliéster (Confirmado por ficha)" },
      gsm: { en: "Confirmed per quality variant", fr: "Confirmé par variante", ar: "يؤكد لكل صنف", es: "Confirmado por variante" },
      width: { en: "Confirmed per quality variant", fr: "Confirmé par variante", ar: "يؤكد لكل صنف", es: "Confirmado por variante" },
      weave: { en: "High-twist georgette weave", fr: "Armure georgette haute torsion", ar: "نسيج جورجيت عالي الفتل", es: "Ligamento georgette alta torsión" },
      finish: { en: "Solid-dyed & printed uniform shades", fr: "Teint uni & coloris uniformes imprimés", ar: "أصباغ سادة ومطبوعة للزي الموحد", es: "Teñido liso y estampados de uniforme" },
      colours: { en: "Institutional shade matching", fr: "Contretypage nuance institutionnelle", ar: "مطابقة ألوان المؤسسات والمدارس", es: "Igualación de tonos institucionales" },
      packing: { en: "Bale / Roll / Cut-piece uniform packing", fr: "Balles / Rouleaux / Coupes uniformes", ar: "تغليف بالات / رولات / قطع مقصوصة", es: "Fardos / Rollos / Piezas cortadas" },
      moq: { en: "Bulk institutional & wholesale MOQ", fr: "MOQ institutionnel & gros", ar: "الحد الأدنى للمؤسسات والجملة", es: "MOQ institucional y mayorista" },
      delivery: { en: "Order-specific schedule", fr: "Délai selon commande", ar: "حسب جدول الطلب", es: "Según programación del pedido" },
    },
    applications: {
      en: ["Uniform Sarees & Dupattas", "Institutional & Corporate Uniforms", "Dresses & Abaya Overlays"],
      fr: ["Saris & Dupattas d'uniformes", "Uniformes institutionnels", "Robes & Superpositions d'abaya"],
      ar: ["ساري ودوباتا الزي الموحد", "الزي الموحد للمؤسسات", "الفساتين وطبقات العبايات"],
      es: ["Saris y Dupattas de uniforme", "Uniformes institucionales", "Vestidos y Capas de abaya"],
    },
    regionalMarkets: ["Domestic Institutional", "Gulf Region", "North Africa"],
  },
  {
    slug: "cotton-feel-voile",
    canonicalCategory: "voile",
    crossLinkedCategories: ["voile"],
    tradeName: "Cotton Feel Voile",
    pattern: "voile",
    shortSummary: {
      en: "Soft, breathable cotton-touch voile widely preferred for hijabs, Shaylas, scarves and lightweight wraps.",
      fr: "Voile respirant au toucher coton doux pour hijabs, shaylas, foulards et étoles légères.",
      ar: "فوال بملمس قطني ناعم ومسامي مفضل للحجاب والشيلات والأوشحة والأغطية الخفيفة.",
      es: "Voile suave tacto algodón preferido para hijabs, shaylas, pañuelos y chales ligeros.",
    },
    description: {
      en: "Cotton Feel Voile offers a soft cotton-like handfeel suited for headscarves, hijabs, Shaylas, Mauritanian Melhfa and Somali Garbasaar. Actual fibre composition is verified in specifications without misrepresenting cotton content.",
      fr: "Le Voile Toucher Coton offre une main douce adaptée aux hijabs, shaylas, Melhfa et Garbasaar, avec composition exacte des fibres dans les spécifications.",
      ar: "يمنح فوال بملمس قطني راحة ونعومة مثالية للحجاب والشيلات والملحفة الموريتانية والغربسار الصومالي، مع بيان تركيبة الألياف الفعلية بدقة.",
      es: "Cotton Feel Voile ofrece suavidad tipo algodón para hijabs, shaylas, Melhfa mauritana y Garbasaar somalí, con composición exacta especificada.",
    },
    seoDescription: {
      en: "Cotton Feel Voile fabric manufacturer in Surat, India for scarves, hijabs and Shaylas | Vaibhav Silks.",
      fr: "Tissu Voile Toucher Coton pour foulards, hijabs et shaylas | Vaibhav Silks.",
      ar: "مصنع قماش فوال بملمس قطني للأوشحة والحجاب والشيلات | Vaibhav Silks.",
      es: "Fabricante de Voile Tacto Algodón para pañuelos, hijabs y shaylas | Vaibhav Silks.",
    },
    specs: {
      composition: { en: "Actual fibre composition disclosed per approved spec (not claimed as 100% cotton)", fr: "Composition réelle précisée sur fiche (sans allégation coton)", ar: "التركيبة الفعلية موضحة في المواصفات المعتمدة", es: "Composición real detallada en ficha aprobada" },
      gsm: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha maestra" },
      width: { en: "Confirmed per headwear / roll requirement", fr: "Confirmé selon format foulard ou rouleau", ar: "يؤكد حسب مقاس الشيلة أو الرول", es: "Confirmado según ancho de pañuelo o rollo" },
      weave: { en: "Fine open-breathable plain voile", fr: "Toile voile fine et respirante", ar: "نسيج فوال ناعم ومسامي", es: "Ligamento voile fino y transpirable" },
      finish: { en: "Softened cotton-touch finish", fr: "Finition adoucie toucher coton", ar: "تشطيب ناعم بملمس قطني", es: "Acabado suavizado tacto algodón" },
      colours: { en: "Solid headwear palettes & custom prints", fr: "Palettes unies & impressions sur mesure", ar: "ألوان سادة ومطبوعة مخصصة", es: "Paletas lisas y estampados personalizados" },
      packing: { en: "Export rolls / finished headscarf cartons", fr: "Rouleaux export / cartons de foulards", ar: "رولات تصدير / كراتين أوشحة", es: "Rollos exportación / cajas de pañuelos" },
      moq: { en: "Bulk wholesale MOQ on enquiry", fr: "MOQ gros sur demande", ar: "الحد الأدنى للجملة عند الاستفسار", es: "MOQ mayorista bajo consulta" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Gulf Shaylas & Sheilas", "Hijabs & Scarves", "Mauritanian Melhfa", "Somali Garbasaar"],
      fr: ["Shaylas & Sheilas du Golfe", "Hijabs & Foulards", "Melhfa mauritanienne", "Garbasaar somalien"],
      ar: ["شيلات الخليج", "الحجاب والأوشحة", "الملحفة الموريتانية", "الغربسار الصومالي"],
      es: ["Shaylas y Sheilas del Golfo", "Hijabs y Pañuelos", "Melhfa mauritana", "Garbasaar somalí"],
    },
    regionalMarkets: ["Gulf Region", "East Africa", "African Wraps"],
  },
  {
    slug: "metallic-chiffon-jacquard",
    canonicalCategory: "metallic-jacquard",
    crossLinkedCategories: ["metallic-jacquard", "chiffon"],
    tradeName: "Metallic Chiffon Jacquard",
    pattern: "metallic-jacquard",
    shortSummary: {
      en: "Woven chiffon ground enriched with metallic-effect jacquard yarns for ceremonial and festive garments.",
      fr: "Base mousseline enrichie de motifs jacquard à fils métallisés pour tenues de cérémonie.",
      ar: "شيفون منسوج بزخارف جاكار بخيوط ذات تأثير معدني للمناسبات والأزياء الاحتفالية.",
      es: "Base chiffon con motivos jacquard de efecto metálico para prendas festivas.",
    },
    description: {
      en: "Decorative woven designs featuring verified metallic-effect accents suited for North African Caftans, Takchita, Karakou details, Gulf Jalabiyas and West African occasion wear.",
      fr: "Motifs tissés décoratifs à effet métallique pour Caftan, Takchita, Karakou, Jalabiya et tenues de fête.",
      ar: "تصاميم منسوجة فاخرة بخيوط معدنية للقفطان والتكشيطة والكراكو والجلابية وملابس المناسبات.",
      es: "Diseños decorativos tejidos con hilo metálico para Caftán, Takchita, Karakou, Jalabiya y ceremonia.",
    },
    seoDescription: {
      en: "Metallic Chiffon Jacquard manufacturer & exporter | Vaibhav Silks Surat.",
      fr: "Fabricant de Mousseline Jacquard Métallique | Vaibhav Silks Surat.",
      ar: "مصنع ومصدر شيفون جاكار معدني | Vaibhav Silks سورات.",
      es: "Fabricante de Chiffon Jacquard Metálico | Vaibhav Silks Surat.",
    },
    specs: {
      composition: { en: "Varies by design (verified yarn composition per quality)", fr: "Variable selon motif (composition vérifiée par qualité)", ar: "تختلف حسب التصميم (تؤكد لكل صنف)", es: "Varía por diseño (composición verificada)" },
      gsm: { en: "Confirmed per pattern", fr: "Confirmé par motif", ar: "يؤكد لكل تصميم", es: "Confirmado por diseño" },
      width: { en: "Confirmed per pattern", fr: "Confirmé par motif", ar: "يؤكد لكل تصميم", es: "Confirmado por diseño" },
      weave: { en: "Jacquard woven chiffon ground with metallic weft/warp", fr: "Jacquard tissé sur base mousseline avec fils métallisés", ar: "جاكار منسوج على أرضية شيفون بخيوط معدنية", es: "Jacquard tejido sobre gasa con hilo metálico" },
      finish: { en: "Piece-dyed / metallic yarn-dyed", fr: "Teint en pièce / fils teints", ar: "مصبوغ أو ملون بالخيوط", es: "Teñido en pieza / hilo teñido" },
      colours: { en: "Design & shade card matching", fr: "Selon carte motifs & couleurs", ar: "حسب كتالوج التصاميم والألوان", es: "Según carta de diseños y colores" },
      packing: { en: "Export roll / protective bale packing", fr: "Rouleaux export / balles protégées", ar: "تغليف رولات / بالات تصدير محمية", es: "Rollos exportación / fardos protegidos" },
      moq: { en: "Confirmed per pattern on quotation", fr: "Confirmé par motif sur devis", ar: "يؤكد لكل تصميم عند العرض", es: "Confirmado por diseño en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Caftan & Takchita Layers", "Gandoura & Karakou Accents", "Gulf Jalabiya", "West African Occasion Wear"],
      fr: ["Caftan & Takchita", "Gandoura & Karakou", "Jalabiya du Golfe", "Tenues de cérémonie Afrique de l'Ouest"],
      ar: ["القفطان والتكشيطة", "القندورة والكراكو", "الجلابية الخليجية", "أزياء المناسبات لغرب أفريقيا"],
      es: ["Caftán y Takchita", "Gandoura y Karakou", "Jalabiya del Golfo", "Ceremonia África Occidental"],
    },
    regionalMarkets: ["North Africa", "Gulf Region", "West Africa"],
  },
  {
    slug: "french-crepe-self-jacquard",
    canonicalCategory: "self-jacquard",
    crossLinkedCategories: ["self-jacquard", "crepe"],
    tradeName: "French Crepe Self Jacquard",
    pattern: "self-jacquard",
    shortSummary: {
      en: "Tone-on-tone woven jacquard patterns on fluid French crepe base for robes, Abayas and Caftans.",
      fr: "Motifs jacquard ton sur ton sur crêpe français pour peignoirs, abayas et caftans.",
      ar: "نقوش جاكار بنفس اللون على قماش كريب فرنسي للعبايات والأرواب والقفطان.",
      es: "Diseños jacquard tono sobre tono en crepé francés para batas, abayas y caftanes.",
    },
    description: {
      en: "Combines the comfort and drape of French Crepe with woven self-jacquard motifs for refined modest wear, dressing gowns, robes and traditional clothing.",
      fr: "Allie le tombé du crêpe français à des motifs jacquard tissés ton sur ton pour la mode pudique et les peignoirs.",
      ar: "يجمع بين راحة وانسيابية الكريب الفرنسي ونقوش السيلف جاكار المنسوجة للملابس المحتشمة والأرواب والأزياء التقليدية.",
      es: "Combina la caída del crepé francés con motivos self-jacquard tejidos para moda modesta, batas y vestimenta tradicional.",
    },
    seoDescription: {
      en: "French Crepe Self Jacquard woven fabric supplier | Vaibhav Silks Surat.",
      fr: "Tissu Crêpe Français Self Jacquard en gros | Vaibhav Silks Surat.",
      ar: "مورد قماش كريب فرنسي سيلف جاكار بالجملة | Vaibhav Silks سورات.",
      es: "Proveedor de Crepé Francés Self Jacquard | Vaibhav Silks Surat.",
    },
    specs: {
      composition: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha maestra" },
      gsm: { en: "Confirmed per quality", fr: "Confirmé par qualité", ar: "يؤكد لكل صنف", es: "Confirmado por calidad" },
      width: { en: "Confirmed per quality", fr: "Confirmé par qualité", ar: "يؤكد لكل صنف", es: "Confirmado por calidad" },
      weave: { en: "Self-jacquard woven crepe", fr: "Crêpe jacquard tissé ton sur ton", ar: "كريب منسوج جاكار ذاتي النقش", es: "Crepé tejido self-jacquard" },
      finish: { en: "Solid-dyed tonal finish", fr: "Teint uni ton sur ton", ar: "مصبوغ سادة بتناغم لوني", es: "Teñido liso tonal" },
      colours: { en: "Custom Pantone shades", fr: "Nuances Pantone sur mesure", ar: "ألوان بانتون حسب الطلب", es: "Tonos Pantone a medida" },
      packing: { en: "Export roll / bale packing", fr: "Rouleaux / Balles export", ar: "تغليف رولات / بالات تصدير", es: "Rollos / Fardos exportación" },
      moq: { en: "Confirmed on quotation", fr: "Confirmé sur devis", ar: "يؤكد عند العرض", es: "Confirmado en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Robes & Nightwear", "Abaya Overlays & Jalabiya", "Caftan, Gandoura & Jabador"],
      fr: ["Peignoirs & Lingerie", "Abayas & Jalabiyas", "Caftan, Gandoura & Jabador"],
      ar: ["الأرواب وملابس النوم", "العبايات والجلابية", "القفطان والقندورة والجبادور"],
      es: ["Batas y Lencería", "Capas de Abaya y Jalabiya", "Caftán, Gandoura y Jabador"],
    },
    regionalMarkets: ["North Africa", "Gulf Region"],
  },
  {
    slug: "viscose-natural-crepe",
    canonicalCategory: "viscose-rayon",
    crossLinkedCategories: ["viscose-rayon", "crepe"],
    tradeName: "Viscose Natural Crepe",
    pattern: "viscose",
    shortSummary: {
      en: "Printable and dyeable viscose crepe quality suited for digital printing and breathable apparel.",
      fr: "Crêpe viscose respirant adapté à l'impression numérique et à la confection estivale.",
      ar: "كريب فيسكوز طبيعي مثالي للطباعة الرقمية والملابس الصيفية المريحة.",
      es: "Crepé de viscosa apto para estampación digital y confección transpirable.",
    },
    description: {
      en: "Viscose Natural Crepe is specified by digital printing houses and garment exporters requiring crisp print definition and breathable fluid drape.",
      fr: "Le Crêpe Naturel Viscose est utilisé par les ateliers d'impression numérique recherchant netteté des motifs et fluidité.",
      ar: "يُعتمد كريب الفيسكوز الطبيعي في مصانع الطباعة الرقمية والملابس لجودة طباعته وانسيابيته.",
      es: "Viscose Natural Crepe es elegido para estampación digital por su definición cromática y fluidez.",
    },
    seoDescription: {
      en: "Viscose Natural Crepe for digital printing & apparel | Vaibhav Silks Surat.",
      fr: "Crêpe Naturel Viscose pour impression numérique | Vaibhav Silks Surat.",
      ar: "كريب فيسكوز طبيعي للطباعة الرقمية والملابس | Vaibhav Silks سورات.",
      es: "Crepé Natural de Viscosa para estampación digital | Vaibhav Silks Surat.",
    },
    specs: {
      composition: { en: "Viscose / Rayon (Confirmed per spec; certification verified)", fr: "Viscose / Rayonne (Confirmé sur fiche)", ar: "فيسكوز / رايون (يؤكد بالمواصفات)", es: "Viscosa / Rayón (Confirmado)" },
      gsm: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha" },
      width: { en: "Confirmed per printing width spec", fr: "Confirmé selon laize d'impression", ar: "يؤكد حسب عرض الطباعة", es: "Confirmado según ancho de estampado" },
      weave: { en: "Natural crepe weave", fr: "Armure crêpe naturel", ar: "نسيج كريب طبيعي", es: "Ligamento crepé natural" },
      finish: { en: "RFD / PFD for reactive or digital printing & solid-dyed", fr: "RFD / PFD pour impression numérique/réactive ou teint", ar: "جاهز للطباعة الرقمية أو مصبوغ", es: "RFD / PFD para estampación digital o teñido" },
      colours: { en: "Greige / RFD white / Solid / Digital Print", fr: "Écru / Blanc RFD / Uni / Imprimé", ar: "خام / أبيض جاهز للطباعة / مصبوغ / مطبوع", es: "Crudo / Blanco RFD / Liso / Estampado" },
      packing: { en: "Export roll packing for print lines", fr: "Rouleaux export pour lignes d'impression", ar: "تغليف رولات مناسب لخطوط الطباعة", es: "Rollos exportación para estampación" },
      moq: { en: "Confirmed on quotation", fr: "Confirmé sur devis", ar: "يؤكد عند العرض", es: "Confirmado en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Digital Printing (Reactive/Sublimation per spec)", "Fashion Apparel & Dresses", "Modest Fashion"],
      fr: ["Impression numérique", "Prêt-à-porter & Robes", "Mode pudique"],
      ar: ["الطباعة الرقمية", "الملابس والفساتين", "الأزياء المحتشمة"],
      es: ["Estampación digital", "Moda femenina y Vestidos", "Moda modesta"],
    },
    regionalMarkets: ["Domestic Wholesale", "Gulf Region", "North Africa"],
  },
  {
    slug: "nylon-dupatta-fabric",
    canonicalCategory: "nylon",
    crossLinkedCategories: ["nylon"],
    tradeName: "Nylon Dupatta Fabric",
    pattern: "nylon",
    shortSummary: {
      en: "Crisp-sheer nylon woven quality engineered for dupattas, scarves, dyeing and decorative trimming.",
      fr: "Tissu nylon léger et structuré pour dupattas, foulards et finitions décoratives.",
      ar: "قماش نايلون خفيف ومتماسك مخصص للدوباتا والأوشحة والتشطيبات الزخرفية.",
      es: "Tejido de nylon ligero para dupattas, pañuelos y acabados decorativos.",
    },
    description: {
      en: "Nylon Dupatta Fabric combines tensile strength with luminous colour clarity for finished dupattas, headscarves and garment accessories.",
      fr: "Le tissu Nylon Dupatta associe résistance et éclat des couleurs pour dupattas et accessoires.",
      ar: "يجمع قماش دوباتا النايلون بين القوة ونقاء الألوان لإنتاج الدوباتا والأوشحة.",
      es: "Nylon Dupatta Fabric combina resistencia a la tracción y nitidez cromática para dupattas y accesorios.",
    },
    seoDescription: {
      en: "Nylon Dupatta Fabric & Nylon Chiffon supplier | Vaibhav Silks Surat.",
      fr: "Tissu Nylon Dupatta & Mousseline Nylon | Vaibhav Silks Surat.",
      ar: "مورد قماش دوباتا نايلون وشيفون نايلون | Vaibhav Silks سورات.",
      es: "Proveedor de Tejido Nylon Dupatta | Vaibhav Silks Surat.",
    },
    specs: {
      composition: { en: "Nylon / Nylon-blend (Confirmed per spec)", fr: "Nylon / Mélange nylon (Confirmé sur fiche)", ar: "نايلون / مخلوط نايلون (يؤكد بالمواصفات)", es: "Nylon / Mezcla nylon (Confirmado)" },
      gsm: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha" },
      width: { en: "Confirmed per dupatta / roll format", fr: "Confirmé selon format dupatta/rouleau", ar: "يؤكد حسب مقاس الدوباتا/الرول", es: "Confirmado según formato" },
      weave: { en: "Plain sheer nylon weave", fr: "Toile nylon légère", ar: "نسيج نايلون سادة خفيف", es: "Ligamento tafetán nylon" },
      finish: { en: "Solid-dyed / crisp finish", fr: "Teint uni / toucher net", ar: "مصبوغ سادة / تشطيب متماسك", es: "Teñido liso / acabado nítido" },
      colours: { en: "Shade card / custom dyeing", fr: "Carte nuances / teinture sur mesure", ar: "ألوان مخصصة حسب الطلب", es: "Carta de colores / teñido" },
      packing: { en: "Roll or folded bundle packing", fr: "Rouleaux ou liasses pliées", ar: "رولات أو رزم مطوية", es: "Rollos o fardos plegados" },
      moq: { en: "Confirmed on quotation", fr: "Confirmé sur devis", ar: "يؤكد عند العرض", es: "Confirmado en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Dupattas & Stoles", "Scarves & Headwear", "Festive Trim & Overlays"],
      fr: ["Dupattas & Étoles", "Foulards & Voiles", "Bordures & Superpositions"],
      ar: ["الدوباتا والشالات", "الأوشحة وأغطية الرأس", "التفاصيل الزخرفية"],
      es: ["Dupattas y Estolas", "Pañuelos y Cabecera", "Superposiciones"],
    },
    regionalMarkets: ["Domestic Wholesale", "Gulf Region"],
  },
  {
    slug: "pv-chanderi-dobby",
    canonicalCategory: "dobby-chanderi",
    crossLinkedCategories: ["dobby-chanderi"],
    tradeName: "PV Chanderi Dobby",
    pattern: "dobby",
    shortSummary: {
      en: "Poly-viscose Chanderi weave featuring delicate dobby motifs and soft festive luster.",
      fr: "Tissu Chanderi poly-viscose à motifs dobby délicats et léger lustre.",
      ar: "قماش تشانديري بولي فيسكوز بنقوش دوبي دقيقة ولمعة احتفالية ناعمة.",
      es: "Tejido Chanderi poli-viscosa con finos motivos dobby y brillo sutil.",
    },
    description: {
      en: "PV Chanderi Dobby balances translucent ethnic elegance with dependable poly-viscose strength for traditional ensembles, dupattas and occasion wear.",
      fr: "Le PV Chanderi Dobby marie transparence élégante et tenue poly-viscose pour dupattas et tenues traditionnelles.",
      ar: "يجمع بي في تشانديري دوبي بين الأناقة التقليدية ومتانة البولي فيسكوز للدوباتا وملابس المناسبات.",
      es: "PV Chanderi Dobby combina elegancia translúcida y resistencia poli-viscosa para dupattas y trajes tradicionales.",
    },
    seoDescription: {
      en: "PV Chanderi Dobby woven fabric manufacturer | Vaibhav Silks Surat.",
      fr: "Fabricant de PV Chanderi Dobby à Surat | Vaibhav Silks.",
      ar: "مصنع قماش بي في تشانديري دوبي | Vaibhav Silks سورات.",
      es: "Fabricante de PV Chanderi Dobby en Surat | Vaibhav Silks.",
    },
    specs: {
      composition: { en: "Polyester / Viscose blend (Confirmed per spec)", fr: "Mélange Polyester / Viscose (Confirmé)", ar: "خليط بوليستر وفيسكوز (يؤكد بالمواصفات)", es: "Mezcla Poliéster / Viscosa (Confirmado)" },
      gsm: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha" },
      width: { en: "Confirmed per quality", fr: "Confirmé par qualité", ar: "يؤكد لكل صنف", es: "Confirmado por calidad" },
      weave: { en: "Chanderi plain base with dobby weave", fr: "Base Chanderi avec armure dobby", ar: "أرضية تشانديري مع نسيج دوبي", es: "Base Chanderi con ligamento dobby" },
      finish: { en: "Dyed / PFD / Soft festive finish", fr: "Teint / PFD / Finition douce", ar: "مصبوغ / جاهز للطباعة / تشطيب ناعم", es: "Teñido / PFD / Acabado suave" },
      colours: { en: "Custom shades on order", fr: "Coloris sur commande", ar: "ألوان حسب الطلب", es: "Colores bajo pedido" },
      packing: { en: "Export roll / bale packing", fr: "Rouleaux / Balles export", ar: "رولات / بالات تصدير", es: "Rollos / Fardos exportación" },
      moq: { en: "Confirmed on quotation", fr: "Confirmé sur devis", ar: "يؤكد عند العرض", es: "Confirmado en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Traditional Kurtas & Suits", "Dupattas & Stoles", "Embroidery & Occasion Wear"],
      fr: ["Ensembles traditionnels", "Dupattas & Étoles", "Broderie & Cérémonie"],
      ar: ["الأزياء التقليدية", "الدوباتا والشالات", "التطريز والمناسبات"],
      es: ["Conjuntos tradicionales", "Dupattas y Estolas", "Bordado y Ceremonia"],
    },
    regionalMarkets: ["Domestic Wholesale", "Gulf Region"],
  },
  {
    slug: "poly-linen-slub",
    canonicalCategory: "slub-linen-look",
    crossLinkedCategories: ["slub-linen-look"],
    tradeName: "Poly Linen Slub",
    pattern: "slub",
    shortSummary: {
      en: "Textured linen-look slub weave offering structured tailoring crispness and consistent shade dyeability.",
      fr: "Tissu slub aspect lin offrant tenue structurée et teinture homogène en gros.",
      ar: "قماش سلاب بمظهر كتان متماسك وثبات لوني عالٍ للتفصيل وكميات الجملة.",
      es: "Tejido slub efecto lino de caída estructurada y teñido uniforme.",
    },
    description: {
      en: "Poly Linen Slub delivers organic slub texture suited for tunics, resortwear, lightweight jackets and modest coordinates, with fibre content specified transparently.",
      fr: "Le Poly Linen Slub offre une texture flammée naturelle avec une excellente régularité de teinture.",
      ar: "يوفر بولي لينين سلاب ملمساً عضوياً أنيقاً للقمصان والملابس الكاجوال والمحتشمة مع توضيح نسبة الألياف بدقة.",
      es: "Poly Linen Slub ofrece textura orgánica para túnicas y prendas estructuradas, con composición verificada.",
    },
    seoDescription: {
      en: "Poly Linen Slub & Linen-Look woven fabric exporter | Vaibhav Silks Surat.",
      fr: "Exportateur de Poly Linen Slub aspect lin | Vaibhav Silks Surat.",
      ar: "مصدر قماش بولي لينين سلاب وإيحاء الكتان | Vaibhav Silks سورات.",
      es: "Exportador de Poly Linen Slub efecto lino | Vaibhav Silks Surat.",
    },
    specs: {
      composition: { en: "Verified polyester / linen blend ratio per master sheet", fr: "Ratio polyester / lin vérifié sur fiche maître", ar: "نسبة البوليستر / الكتان مؤكدة بالجدول", es: "Proporción poliéster / lino verificada" },
      gsm: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha" },
      width: { en: "Confirmed per quality", fr: "Confirmé par qualité", ar: "يؤكد لكل صنف", es: "Confirmado por calidad" },
      weave: { en: "Slub yarn plain woven structure", fr: "Toile tissée à fils flammés (slub)", ar: "نسيج سادة بخيوط سلاب", es: "Ligamento plano con hilado slub" },
      finish: { en: "Solid-dyed / Crisp-soft tailored hand", fr: "Teint uni / Main structurée", ar: "مصبوغ سادة / ملمس متماسك ناعم", es: "Teñido liso / Tacto estructurado" },
      colours: { en: "Custom Pantone / Earth & neutral palettes", fr: "Nuances Pantone / Tons neutres", ar: "ألوان بانتون ودرجات ترابية ومحايدة", es: "Pantone / Tonos neutros y tierra" },
      packing: { en: "Export roll / bale packing", fr: "Rouleaux / Balles export", ar: "رولات / بالات تصدير", es: "Rollos / Fardos exportación" },
      moq: { en: "Confirmed on quotation", fr: "Confirmé sur devis", ar: "يؤكد عند العرض", es: "Confirmado en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Fashion Apparel & Tunics", "Modest Outerwear", "Structured Everyday Garments"],
      fr: ["Tuniques & Prêt-à-porter", "Vêtements pudiques", "Pièces structurées"],
      ar: ["القمصان والملابس اليومية", "الملابس المحتشمة", "الأزياء المتماسكة"],
      es: ["Túnicas y Moda casual", "Prendas modestas", "Confección estructurada"],
    },
    regionalMarkets: ["Domestic Wholesale", "Gulf Region", "North Africa"],
  },
  {
    slug: "sofelene-specialty",
    canonicalCategory: "specialty",
    crossLinkedCategories: ["specialty"],
    tradeName: "Sofelene",
    pattern: "specialty",
    shortSummary: {
      en: "Signature Surat specialty woven fabric offering supple fall and refined surface smoothness.",
      fr: "Tissu spécial signature de Surat offrant souplesse et surface lisse raffinée.",
      ar: "قماش خاص مميز من سورات بملمس فائق النعومة وانسيابية راقية.",
      es: "Tejido especial distintivo de Surat con caída flexible y superficie refinada.",
    },
    description: {
      en: "Sofelene is among Vaibhav Silks' active specialty trade qualities supplied alongside Sapphire, Saffron Plus, Honey Silk, Rich Look and Semi Lazer for bulk garment converters.",
      fr: "Sofelene fait partie des qualités spéciales actives de Vaibhav Silks avec Sapphire, Saffron Plus, Honey Silk, Rich Look et Semi Lazer.",
      ar: "يُعد قماش سوفيلين من الأصناف الخاصة النشطة لدى Vaibhav Silks إلى جانب سافاير وسافرون بلس وهوني سيلك وريتش لوك وسيمي ليزر.",
      es: "Sofelene forma parte de las calidades especiales activas junto con Sapphire, Saffron Plus, Honey Silk, Rich Look y Semi Lazer.",
    },
    seoDescription: {
      en: "Sofelene specialty woven fabric supplier from Surat, India | Vaibhav Silks.",
      fr: "Fournisseur de tissu spécial Sofelene depuis Surat | Vaibhav Silks.",
      ar: "مورد قماش سوفيلين الخاص من سورات، الهند | Vaibhav Silks.",
      es: "Proveedor de tejido especial Sofelene desde Surat | Vaibhav Silks.",
    },
    specs: {
      composition: { en: "Confirmed per master quality sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha maestra" },
      gsm: { en: "Confirmed per master sheet", fr: "Confirmé par fiche maître", ar: "يؤكد بالجدول الرئيسي", es: "Confirmado por ficha" },
      width: { en: "Confirmed per quality", fr: "Confirmé par qualité", ar: "يؤكد لكل صنف", es: "Confirmado por calidad" },
      weave: { en: "Specialty woven construction", fr: "Construction tissée spéciale", ar: "بنية نسيج خاصة", es: "Construcción tejida especial" },
      finish: { en: "Soft fluid specialty finish", fr: "Finition fluide spéciale", ar: "تشطيب خاص ناعم وانسيابي", es: "Acabado especial fluido" },
      colours: { en: "Active shade card & bulk dye orders", fr: "Carte nuances & teinture en gros", ar: "كتالوج ألوان وصباغة بالجملة", es: "Carta de colores y teñido" },
      packing: { en: "Export roll / bale packing", fr: "Rouleaux / Balles export", ar: "رولات / بالات تصدير", es: "Rollos / Fardos exportación" },
      moq: { en: "Confirmed on quotation", fr: "Confirmé sur devis", ar: "يؤكد عند العرض", es: "Confirmado en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Fashion Apparel", "Modest Wear & Dresses", "Occasion Garments"],
      fr: ["Prêt-à-porter", "Mode pudique & Robes", "Tenues de cérémonie"],
      ar: ["الأزياء النسائية", "الملابس المحتشمة", "ملابس المناسبات"],
      es: ["Moda femenina", "Vestidos y Moda modesta", "Prendas de ocasión"],
    },
    regionalMarkets: ["Domestic Wholesale", "Gulf Region", "North Africa"],
  },
  {
    slug: "70x68-uniform-georgette",
    canonicalCategory: "uniform-fabrics",
    crossLinkedCategories: ["uniform-fabrics", "georgette"],
    tradeName: "70x68 Uniform Georgette",
    pattern: "uniform",
    shortSummary: {
      en: "High-endurance uniform georgette specification for institutional sarees, dupattas and bulk staff uniforms.",
      fr: "Georgette 70x68 résistante pour saris et dupattas d'uniformes institutionnels.",
      ar: "جورجيت 70x68 متين مخصص لساري ودوباتا الزي الموحد للمؤسسات والمدارس.",
      es: "Georgette 70x68 de alta resistencia para saris y dupattas de uniforme.",
    },
    description: {
      en: "70x68 Georgette is a core uniform quality designed for repeatable shade matching, daily wash performance and long service life in schools, airlines, hospitality and corporate institutions.",
      fr: "La Georgette 70x68 est conçue pour la constance des teintes et la durabilité au lavage quotidien des uniformes.",
      ar: "تم تصميم جورجيت 70x68 لثبات اللون والتحمل اليومي في الزي الموحد للمدارس والشركات والضيافة.",
      es: "El Georgette 70x68 ofrece repetibilidad de tono y resistencia al lavado diario en uniformes institucionales.",
    },
    seoDescription: {
      en: "70x68 Uniform Georgette fabric for uniform sarees & dupattas | Vaibhav Silks Surat.",
      fr: "Tissu Georgette 70x68 pour uniformes | Vaibhav Silks Surat.",
      ar: "قماش جورجيت 70x68 للزي الموحد والساري والدوباتا | Vaibhav Silks سورات.",
      es: "Tejido Georgette 70x68 para uniformes | Vaibhav Silks Surat.",
    },
    specs: {
      composition: { en: "100% Polyester (Confirmed per master sheet)", fr: "100% Polyester (Confirmé)", ar: "١٠٠٪ بوليستر (يؤكد بالجدول)", es: "100% Poliéster (Confirmado)" },
      gsm: { en: "Confirmed per uniform quality sheet", fr: "Confirmé par fiche uniforme", ar: "يؤكد حسب بطاقة الزي الموحد", es: "Confirmado por ficha uniforme" },
      width: { en: "44 in / 58 in uniform widths", fr: "Largeurs uniformes 44 / 58 pouces", ar: "عرض ٤٤ / ٥٨ بوصة للزي الموحد", es: "Anchos 44 / 58 pulgadas" },
      weave: { en: "70x68 reed/pick georgette construction", fr: "Construction georgette 70x68", ar: "نسيج جورجيت بكثافة 70x68", es: "Construcción georgette 70x68" },
      finish: { en: "Easy-care uniform finish, solid & printed", fr: "Finition entretien facile pour uniformes", ar: "تشطيب سهل العناية للزي الموحد", es: "Acabado de fácil cuidado para uniformes" },
      colours: { en: "Institutional Pantone & custom print repeats", fr: "Pantone institutionnel & motifs imprimés", ar: "ألوان وطباعات مؤسسية مخصصة", es: "Pantone institucional y estampados" },
      packing: { en: "Roll, folded lump or finished saree/dupatta packs", fr: "Rouleaux, coupes ou saris/dupattas finis", ar: "رولات أو طرود ساري/دوباتا جاهزة", es: "Rollos o saris/dupattas terminados" },
      moq: { en: "Bulk institutional MOQ on quotation", fr: "MOQ institutionnel sur devis", ar: "الحد الأدنى للمؤسسات عند العرض", es: "MOQ institucional en cotización" },
      delivery: { en: "Order-specific", fr: "Selon commande", ar: "حسب الطلب", es: "Según pedido" },
    },
    applications: {
      en: ["Uniform Sarees", "Uniform Dupattas", "Institutional & Corporate Staff Wear"],
      fr: ["Saris d'uniformes", "Dupattas d'uniformes", "Tenues professionnelles"],
      ar: ["ساري الزي الموحد", "دوباتا الزي الموحد", "زي المؤسسات والشركات"],
      es: ["Saris de uniforme", "Dupattas de uniforme", "Uniformes corporativos"],
    },
    regionalMarkets: ["Domestic Institutional", "Gulf Region"],
  },
];

export const FINISHED_PRODUCTS: FinishedProduct[] = [
  {
    slug: "scarves",
    name: { en: "Scarves", fr: "Foulards / Écharpes", ar: "الأوشحة (Scarves)", es: "Bufandas y Pañuelos" },
    shortDesc: {
      en: "Bulk woven scarves in chiffon, voile, crepe and satin for wholesalers and importers.",
      fr: "Foulards tissés en gros en mousseline, voile, crêpe et satin.",
      ar: "أوشحة منسوجة بالجملة من الشيفون والفوال والكريب والساتان.",
      es: "Pañuelos y bufandas al por mayor en chiffon, voile, crepé y satén.",
    },
    description: {
      en: "Custom wholesale scarves manufactured from verified Vaibhav Silks chiffon, voile, satin and crepe qualities in bulk assortments.",
      fr: "Foulards en gros confectionnés dans nos qualités mousseline, voile, satin et crêpe.",
      ar: "أوشحة بالجملة تُصنع من خامات الشيفون والفوال والساتان والكريب حسب مواصفات الطلب.",
      es: "Bufandas mayoristas confeccionadas en gasa, voile, satén y crepé según especificaciones.",
    },
    dimensions: {
      en: "Custom bulk dimensions per buyer specification (e.g. square & rectangular formats)",
      fr: "Dimensions sur mesure en gros selon cahier des charges acheteur",
      ar: "مقاسات مخصصة لطلبات الجملة حسب مواصفة المشتري",
      es: "Dimensiones personalizadas al por mayor según especificación",
    },
    fabricChoices: {
      en: "Chiffon, Cotton Feel Voile, Satin, Crepe, Nylon",
      fr: "Mousseline, Voile Toucher Coton, Satin, Crêpe, Nylon",
      ar: "شيفون، فوال بملمس قطني، ساتان، كريب، نايلون",
      es: "Chiffon, Voile Tacto Algodón, Satén, Crepé, Nylon",
    },
    finishing: {
      en: "Baby-hem, pin-hem, overlock or fringe per bulk volume",
      fr: "Ourlet mouchoir, surjet ou franges selon volume",
      ar: "ثني دقيق أو أوفرلوك حسب كمية الطلب",
      es: "Dobladillo fino, overlock o flecos según volumen",
    },
  },
  {
    slug: "hijabs",
    name: { en: "Hijabs", fr: "Hijabs", ar: "الحجاب (Hijabs)", es: "Hijabs" },
    shortDesc: {
      en: "Lightweight breathable hijabs in chiffon, georgette and Cotton Feel Voile.",
      fr: "Hijabs légers et respirants en mousseline, georgette et voile.",
      ar: "طرح حجاب خفيفة ومريحة من الشيفون والجورجيت والفوال.",
      es: "Hijabs ligeros y transpirables en chiffon, georgette y voile.",
    },
    description: {
      en: "Bulk hijabs supplied to modest-wear brands and international distributors with coordinated colour palettes and custom finishing.",
      fr: "Hijabs en gros destinés aux marques de mode pudique et distributeurs internationaux.",
      ar: "توريد الحجاب بالجملة لعلامات الأزياء المحتشمة والموزعين الدوليين بتشكيلات لونية متناسقة.",
      es: "Hijabs al por mayor para distribuidores y marcas de moda modesta con paletas coordinadas.",
    },
    dimensions: {
      en: "Standard & custom modest headwear sizes on bulk order",
      fr: "Tailles standard et sur mesure pour commandes en gros",
      ar: "مقاسات قياسية ومخصصة لطلبات الجملة",
      es: "Medidas estándar y personalizadas en pedidos al por mayor",
    },
    fabricChoices: {
      en: "Hi-Multi Chiffon, Cotton Feel Voile, Georgette, Crepe",
      fr: "Mousseline Hi-Multi, Voile Toucher Coton, Georgette, Crêpe",
      ar: "شيفون هاي-ملتي، فوال بملمس قطني، جورجيت، كريب",
      es: "Hi-Multi Chiffon, Voile Tacto Algodón, Georgette, Crepé",
    },
    finishing: {
      en: "Rolled hem, laser cut or neat stitched edges; polybag or carton packed",
      fr: "Ourlet roulotté, coupe laser ou piqué ; emballage individuel ou carton",
      ar: "حواف مبرومة أو خياطة متقنة مع تغليف تصدير",
      es: "Dobladillo enrollado o pespunte fino; empaque en caja",
    },
  },
  {
    slug: "shaylas-sheilas",
    name: { en: "Shaylas / Sheilas", fr: "Shaylas / Sheilas", ar: "الشيلات (Shaylas / Sheilas)", es: "Shaylas / Sheilas" },
    shortDesc: {
      en: "Gulf-market Shaylas crafted in soft voile, chiffon and sheer georgette.",
      fr: "Shaylas pour le marché du Golfe en voile doux, mousseline et georgette.",
      ar: "شيلات مخصصة للأسواق الخليجية من الفوال الناعم والشيفون والجورجيت.",
      es: "Shaylas para el mercado del Golfo en voile suave, chiffon y georgette.",
    },
    description: {
      en: "Custom finished Shaylas / Sheilas for Gulf wholesalers and importers in black, solid dyed or decorative qualities against bulk volumes.",
      fr: "Shaylas / Sheilas sur mesure en gros pour grossistes et importateurs du Golfe.",
      ar: "شيلات مخصصة لتجار الجملة والمستوردين في الخليج بألوان الأسود العميق والألوان السادة.",
      es: "Shaylas personalizadas al por mayor para importadores del Golfo.",
    },
    dimensions: {
      en: "Gulf rectangular headwear formats per buyer spec",
      fr: "Formats rectangulaires Golfe selon spécification",
      ar: "مقاسات الشيلة الخليجية المستطيلة حسب مواصفة المشتري",
      es: "Formatos rectangulares según especificación",
    },
    fabricChoices: {
      en: "Cotton Feel Voile, Chiffon, Georgette",
      fr: "Voile Toucher Coton, Mousseline, Georgette",
      ar: "فوال بملمس قطني، شيفون، جورجيت",
      es: "Voile Tacto Algodón, Chiffon, Georgette",
    },
    finishing: {
      en: "Precision hemming & bulk assortment packing",
      fr: "Ourlet précis & conditionnement par assortiment",
      ar: "تشطيب حواف دقيق وتغليف كميات الجملة",
      es: "Dobladillo de precisión y empaque por surtido",
    },
  },
  {
    slug: "stoles",
    name: { en: "Stoles", fr: "Étoles", ar: "الشالات الطويلة (Stoles)", es: "Estolas" },
    shortDesc: {
      en: "Lightweight woven and jacquard stoles for seasonal and occasion-wear programs.",
      fr: "Étoles tissées et jacquard pour collections saisonnières et de cérémonie.",
      ar: "شالات منسوجة وجاكار خفيفة للمواسم والمناسبات.",
      es: "Estolas tejidas y jacquard para colecciones de temporada y ceremonia.",
    },
    description: {
      en: "Wholesale stoles offered in plain-dyed, digitally printed, self jacquard and metallic jacquard finishes.",
      fr: "Étoles en gros teintes unies, imprimées numériquement ou en jacquard.",
      ar: "شالات بالجملة متوفرة سادة أو مطبوعة رقمياً أو جاكار سادة ومعدني.",
      es: "Estolas al por mayor lisas, estampadas digitalmente o en jacquard.",
    },
    dimensions: {
      en: "Custom stole widths & lengths on bulk order",
      fr: "Largeurs et longueurs sur mesure en gros",
      ar: "أطوال وعروض مخصصة لطلبات الجملة",
      es: "Anchos y largos a medida en pedidos mayoristas",
    },
    fabricChoices: {
      en: "Chiffon, Viscose, Dobby, Metallic & Self Jacquard",
      fr: "Mousseline, Viscose, Dobby, Jacquard Métallique & Ton sur Ton",
      ar: "شيفون، فيسكوز، دوبي، جاكار معدني وسيلف جاكار",
      es: "Chiffon, Viscosa, Dobby, Jacquard Metálico y Liso",
    },
    finishing: {
      en: "Eyelash, hemmed or fringed finish",
      fr: "Finition ourlée, cils ou franges",
      ar: "أطراف مهدبة أو مخيطة حسب الطلب",
      es: "Acabado con dobladillo o flecos",
    },
  },
  {
    slug: "dupattas",
    name: { en: "Dupattas", fr: "Dupattas", ar: "الدوباتا (Dupattas)", es: "Dupattas" },
    shortDesc: {
      en: "Nylon, Chanderi, chiffon and georgette dupattas for wholesalers and apparel brands.",
      fr: "Dupattas en nylon, Chanderi, mousseline et georgette pour grossistes.",
      ar: "دوباتا من النايلون والتشانديري والشيفون والجورجيت لتجار الجملة.",
      es: "Dupattas en nylon, Chanderi, chiffon y georgette al por mayor.",
    },
    description: {
      en: "Bulk dupattas produced across sheer, dobby, Chanderi and printed woven qualities for domestic and export ethnic wear markets.",
      fr: "Dupattas en gros en qualités transparentes, dobby, Chanderi et imprimées.",
      ar: "دوباتا بالجملة من خامات الشيفون والدوبي والتشانديري والنايلون للأسواق المحلية والتصدير.",
      es: "Dupattas mayoristas en calidades transparentes, dobby, Chanderi y estampadas.",
    },
    dimensions: {
      en: "Standard 2.25m–2.5m lengths or custom bulk sizes",
      fr: "Longueurs 2,25m–2,5m ou sur mesure en gros",
      ar: "أطوال قياسية أو مقاسات مخصصة لطلبات الجملة",
      es: "Largos estándar o medidas personalizadas al por mayor",
    },
    fabricChoices: {
      en: "Nylon Dupatta Fabric, Chanderi Chiffon, Tissue Chiffon, Georgette",
      fr: "Nylon Dupatta, Chanderi Mousseline, Tissue, Georgette",
      ar: "نايلون دوباتا، تشانديري شيفون، تيشو شيفون، جورجيت",
      es: "Nylon Dupatta, Chanderi Chiffon, Tissue, Georgette",
    },
    finishing: {
      en: "Pico, hemming or decorative edging per order spec",
      fr: "Picot, ourlet ou bordure décorative selon commande",
      ar: "تشطيب بيكو أو ثني حواف حسب مواصفة الطلب",
      es: "Pico, dobladillo o acabado decorativo",
    },
  },
  {
    slug: "uniform-sarees",
    name: { en: "Uniform Sarees", fr: "Saris d'Uniformes", ar: "ساري الزي الموحد", es: "Saris de Uniforme" },
    shortDesc: {
      en: "Institutional uniform sarees in Russian Georgette, 70x68 Georgette and Poly Crepe.",
      fr: "Saris d'uniformes institutionnels en Georgette Russe, 70x68 et Poly Crêpe.",
      ar: "ساري الزي الموحد للمؤسسات من الجورجيت الروسي و70x68 وبولي كريب.",
      es: "Saris de uniforme institucional en Georgette Ruso, 70x68 y Poly Crepé.",
    },
    description: {
      en: "Bulk uniform sarees engineered for schools, corporate teams, hospitality and institutions with consistent shade repeatability.",
      fr: "Saris d'uniformes en gros pour écoles, entreprises et hôtellerie avec répétabilité des coloris.",
      ar: "ساري الزي الموحد للمدارس والشركات والفنادق بثبات عالٍ في الألوان وجودة متكررة.",
      es: "Saris de uniforme al por mayor para escuelas, empresas y hostelería con tonos repetibles.",
    },
    dimensions: {
      en: "Standard saree length (with/without blouse piece per bulk spec)",
      fr: "Longueur sari standard (avec/sans pièce corsage selon commande)",
      ar: "طول الساري القياسي مع أو بدون قطعة بلوزة حسب الطلب",
      es: "Largo estándar de sari según especificación institucional",
    },
    fabricChoices: {
      en: "Russian Georgette, 70x68 Georgette, Poly Crepe Uniform Quality",
      fr: "Georgette Russe, Georgette 70x68, Poly Crêpe Uniforme",
      ar: "جورجيت روسي، جورجيت 70x68، بولي كريب للزي الموحد",
      es: "Georgette Ruso, Georgette 70x68, Poly Crepé Uniforme",
    },
    finishing: {
      en: "Cut, inspected and uniform-set packed at our Surat facility",
      fr: "Coupé, inspecté et conditionné en lots à Surat",
      ar: "مقصوص ومفحوص ومعبأ كمجموعات موحدة في منشأتنا بسورات",
      es: "Cortado, inspeccionado y embalado en lotes en Surat",
    },
    linkFromUniformHub: true,
  },
  {
    slug: "uniform-dupattas",
    name: { en: "Uniform Dupattas", fr: "Dupattas d'Uniformes", ar: "دوباتا الزي الموحد", es: "Dupattas de Uniforme" },
    shortDesc: {
      en: "Bulk uniform dupattas matched to institutional shade cards and uniform fabric lines.",
      fr: "Dupattas d'uniformes en gros assortis aux nuanciers institutionnels.",
      ar: "دوباتا الزي الموحد بالجملة مطابقة لألوان المؤسسات والمدارس.",
      es: "Dupattas de uniforme al por mayor igualadas a cartas institucionales.",
    },
    description: {
      en: "Supplied to uniform wholesalers, schools and institutional distributors in coordinated dyed and printed uniform finishes.",
      fr: "Fournis aux grossistes d'uniformes, écoles et distributeurs institutionnels.",
      ar: "توريد لموزعي الزي الموحد والمدارس والمؤسسات بألوان مصبوغة أو مطبوعة متطابقة.",
      es: "Suministradas a mayoristas de uniformes, colegios y distribuidores institucionales.",
    },
    dimensions: {
      en: "Institutional uniform dupatta dimensions per bulk tender/order",
      fr: "Dimensions conformes aux cahiers des charges institutionnels",
      ar: "مقاسات دوباتا الزي الموحد حسب مواصفة المناقصة أو الطلب",
      es: "Medidas institucionales según pedido mayorista",
    },
    fabricChoices: {
      en: "70x68 Georgette, Russian Georgette, Poly Crepe, Nylon",
      fr: "Georgette 70x68, Georgette Russe, Poly Crêpe, Nylon",
      ar: "جورجيت 70x68، جورجيت روسي، بولي كريب، نايلون",
      es: "Georgette 70x68, Georgette Ruso, Poly Crepé, Nylon",
    },
    finishing: {
      en: "Hemmed / pico edges & institutional bundle packing",
      fr: "Ourlet / picot & emballage par lots institutionnels",
      ar: "تشطيب حواف متقن وتعبئة مخصصة للمؤسسات",
      es: "Dobladillo / pico y empaque por lotes institucionales",
    },
    linkFromUniformHub: true,
  },
];

export const APPLICATION_HUBS: ApplicationHub[] = [
  {
    slug: "north-african-traditional-wear-fabrics",
    isRegional: true,
    title: {
      en: "North Africa (Morocco, Algeria & Egypt)",
      fr: "Afrique du Nord (Maroc, Algérie & Égypte)",
      ar: "شمال أفريقيا (المغرب، الجزائر ومصر)",
      es: "África del Norte (Marruecos, Argelia y Egipto)",
    },
    h1: {
      en: "Fabrics for Moroccan, Algerian & Egyptian Traditional Clothing",
      fr: "Tissus pour Caftan Marocain, Gandoura Algérienne & Galabeya Égyptienne",
      ar: "أقمشة الملابس التقليدية المغربية والجزائرية والمصرية",
      es: "Tejidos para Vestimenta Tradicional de Marruecos, Argelia y Egipto",
    },
    seoTitle: {
      en: "North African Traditional Wear Fabrics | Vaibhav Silks",
      fr: "Tissus pour Caftan, Gandoura & Galabeya (Afrique du Nord) | Vaibhav Silks",
      ar: "أقمشة الأزياء التقليدية لشمال أفريقيا | Vaibhav Silks",
      es: "Tejidos para Ropa Tradicional del Norte de África | Vaibhav Silks",
    },
    seoDescription: {
      en: "Explore fabrics for Moroccan Caftans, Algerian Gandouras and Egyptian Galabeyas: chiffon, crepe, satin and jacquard.",
      fr: "Découvrez nos tissus pour caftan marocain, gandoura algérienne et galabeya égyptienne : tissu mousseline, tissu satin, tissu crêpe et jacquard.",
      ar: "استكشف أقمشة القفطان المغربي والقندورة الجزائرية والجلابية المصرية: شيفون، كريب، ساتان وجاكار.",
      es: "Explore tejidos para caftán marroquí, gandoura argelina y galabeya egipcia: chiffon, crepé, satén y jacquard.",
    },
    countriesOrFocus: {
      en: "Morocco • Algeria • Egypt (Tunisia & Libya where qualities confirmed)",
      fr: "Maroc • Algérie • Égypte",
      ar: "المغرب • الجزائر • مصر",
      es: "Marruecos • Argelia • Egipto",
    },
    summary: {
      en: "Chiffon, Crepe, Satin, Georgette, Voile, Metallic & Self Jacquard for Caftan, Takchita, Gandoura, Jabador, Karakou and Galabeya.",
      fr: "Tissu pour caftan, tissu pour gandoura, takchita, jabador, karakou et galabeya en mousseline, crêpe, satin et jacquard.",
      ar: "شيفون وكريب وساتان وجورجيت وفوال وجاكار للقفطان والتكشيطة والقندورة والجبادور والكراكو والجلابية.",
      es: "Chiffon, crepé, satén, georgette, voile y jacquard para caftán, takchita, gandoura, karakou y galabeya.",
    },
    body: {
      en: "Vaibhav Silks offers woven fabrics for importers, wholesalers and garment manufacturers targeting North Africa, including Morocco, Algeria, Egypt, Tunisia and Libya. Our range includes Chiffon, Crepe, Satin, Georgette, Voile, Metallic Jacquard and Self Jacquard for selected traditional clothing, embroidery and occasion-wear applications.",
      fr: "Vaibhav Silks propose des tissus en gros aux importateurs, grossistes et confectionneurs ciblant l'Afrique du Nord (Maroc, Algérie, Égypte, Tunisie et Libye) : tissu mousseline, crêpe, satin, georgette, voile, jacquard métallique et ton sur ton pour caftans, gandouras et galabeyas.",
      ar: "تقدم Vaibhav Silks أقمشة منسوجة للمستوردين وتجار الجملة ومصانع الملابس الموجهة لأسواق شمال أفريقيا بما فيها المغرب والجزائر ومصر، من الشيفون والكريب والساتان والجورجيت والفوال والجاكار للأزياء التقليدية والتطريز.",
      es: "Vaibhav Silks ofrece tejidos planos a importadores y mayoristas orientados a África del Norte (Marruecos, Argelia, Egipto, Túnez y Libia), incluyendo chiffon, crepé, satén, georgette, voile y jacquard.",
    },
    subSections: [
      {
        heading: { en: "Morocco", fr: "Maroc", ar: "المغرب", es: "Marruecos" },
        body: {
          en: "Selected Satin, French Crepe, Chiffon and Jacquard qualities may be considered for Caftans (Kaftans), Takchita, Gandoura, Jabador and selected Djellaba designs. For local trade names such as Sousdi or Soussdi, confirm the buyer's reference sample before recommending a fabric.",
          fr: "Certaines qualités de satin, crêpe français, mousseline et jacquard conviennent au caftan, takchita, gandoura, jabador et djellaba. Pour des appellations locales comme Sousdi / Soussdi, vérifiez l'échantillon de référence de l'acheteur.",
          ar: "تناسب أصناف الساتان والكريب الفرنسي والشيفون والجاكار القفطان والتكشيطة والقندورة والجبادور والجلابة. للأسماء المحلية مثل السوسدي، يتم التحقق أولاً من عينة المشتري المرجعية.",
          es: "Calidades de satén, crepé francés, chiffon y jacquard para caftán, takchita, gandoura, jabador y djellaba; para denominaciones locales como Sousdi, se valida con muestra del comprador.",
        },
      },
      {
        heading: { en: "Algeria", fr: "Algérie", ar: "الجزائر", es: "Argelia" },
        body: {
          en: "Selected Satin, Crepe and decorative Jacquard qualities may suit Gandoura, Caftan and decorative elements of Karakou-style occasion wear, depending on construction and finish.",
          fr: "Le satin, le crêpe et les jacquards décoratifs conviennent aux gandouras, caftans et éléments décoratifs du karakou algérien selon la construction et la finition.",
          ar: "تناسب أصناف الساتان والكريب والجاكار المزخرف القندورة والقفطان والتفاصيل الزخرفية لأزياء الكراكو حسب البنية والتشطيب.",
          es: "Satén, crepé y jacquard decorativo adecuados para gandoura, caftán y detalles de karakou según construcción.",
        },
      },
      {
        heading: { en: "Egypt", fr: "Égypte", ar: "مصر", es: "Egipto" },
        body: {
          en: "Selected woven fabrics may suit Egyptian Galabeya (Galabiya / Gallabeya), Kaftan-style garments, robes and dresses, depending on weight, opacity and drape.",
          fr: "Différents tissus tissés conviennent à la galabeya égyptienne, aux caftans, peignoirs et robes selon le grammage, l'opacité et le drapé.",
          ar: "تناسب أقمشة مختارة الجلابية المصرية والقفاطين والأرواب والفساتين حسب الوزن والشفافية والانسيابية.",
          es: "Tejidos seleccionados para galabeya egipcia, caftanes, batas y vestidos según gramaje, opacidad y caída.",
        },
      },
    ],
    ctaNote: {
      en: "Other markets: Tunisian Jebba and Libyan traditional clothing mentioned only where relevant qualities are confirmed. Send bulk enquiry with quality, GSM, width, quantity and destination port.",
      fr: "Autres marchés : Jebba tunisienne et tenues libyennes selon confirmation des qualités. Envoyez votre demande avec qualité, GSM, laize, quantité et port de destination.",
      ar: "أسواق أخرى: الجبة التونسية والملابس الليبية عند تأكيد الأصناف المناسبة. أرسل طلبك محدداً الجودة والوزن والعرض والكمية وميناء الوصول.",
      es: "Otros mercados: Jebba tunecina y vestimenta libia cuando se confirman calidades. Envíe consulta con calidad, GSM, ancho, cantidad y puerto.",
    },
    recommendedCategories: ["satin", "crepe", "chiffon", "metallic-jacquard", "self-jacquard", "georgette"],
  },
  {
    slug: "gulf-traditional-wear-fabrics",
    isRegional: true,
    title: {
      en: "Gulf Region (UAE, Saudi Arabia, Oman, Qatar, Kuwait & Bahrain)",
      fr: "Région du Golfe (EAU, Arabie Saoudite, Oman, Qatar, Koweït, Bahreïn)",
      ar: "منطقة الخليج (الإمارات، السعودية، عُمان، قطر، الكويت، البحرين)",
      es: "Región del Golfo (EAU, Arabia Saudita, Omán, Catar, Kuwait, Baréin)",
    },
    h1: {
      en: "Fabrics for Gulf Traditional Wear & Modest Fashion",
      fr: "Tissus pour Tenues du Golfe & Mode Pudique",
      ar: "أقمشة الأزياء الخليجية التقليدية والأزياء المحتشمة",
      es: "Tejidos para Vestimenta del Golfo y Moda Modesta",
    },
    seoTitle: {
      en: "Gulf Traditional Wear & Modest Fashion Fabrics | Vaibhav Silks",
      fr: "Tissus Mode Pudique & Tenues du Golfe | Vaibhav Silks",
      ar: "أقمشة الأزياء الخليجية والمحتشمة | Vaibhav Silks",
      es: "Tejidos para Moda Modesta y del Golfo | Vaibhav Silks",
    },
    seoDescription: {
      en: "Chiffon, voile, crepe, satin and jacquard for selected Gulf headwear and modest fashion applications.",
      fr: "Mousseline, voile, crêpe, satin et jacquard pour foulards Shayla/Hijab, Abaya et Jalabiya du Golfe.",
      ar: "شيفون وفوال وكريب وساتان وجاكار لأغطية الرأس والأزياء المحتشمة في الخليج.",
      es: "Chiffon, voile, crepé, satén y jacquard para Shayla, Hijab, Abaya y Jalabiya del Golfo.",
    },
    countriesOrFocus: {
      en: "UAE • Saudi Arabia • Oman • Qatar • Kuwait • Bahrain",
      fr: "EAU • Arabie Saoudite • Oman • Qatar • Koweït • Bahreïn",
      ar: "الإمارات • السعودية • عُمان • قطر • الكويت • البحرين",
      es: "EAU • Arabia Saudita • Omán • Catar • Kuwait • Baréin",
    },
    summary: {
      en: "Shayla, Sheila & Hijab headwear in Chiffon and Voile; Jalabiya and Abaya qualities in Crepe, Satin, Georgette and Jacquard.",
      fr: "Shayla, Sheila & Hijab en mousseline et voile ; Jalabiya et Abaya en crêpe, satin, georgette et jacquard.",
      ar: "شيلات وحجاب من الشيفون والفوال؛ جلابيات وعبايات من الكريب والساتان والجورجيت والجاكار.",
      es: "Shayla, Sheila e Hijab en chiffon y voile; Jalabiya y Abaya en crepé, satén, georgette y jacquard.",
    },
    body: {
      en: "Vaibhav Silks welcomes fabric enquiries from buyers in UAE, Saudi Arabia, Oman, Qatar, Kuwait and Bahrain. Selected Chiffon and Cotton Feel Voile may suit Shayla, Sheila and Hijab headwear. Crepe, Satin, Georgette and decorative Jacquard may suit Jalabiya (Jellabiya), selected Abaya designs and modest fashion. Custom finished headwear can be discussed for suitable bulk quantities.",
      fr: "Vaibhav Silks répond aux acheteurs des Émirats, d'Arabie Saoudite, d'Oman, du Qatar, du Koweït et de Bahreïn : mousseline et voile pour Shayla/Hijab ; crêpe, satin, georgette et jacquard pour Jalabiya et Abaya.",
      ar: "ترحب Vaibhav Silks باستفسارات المشترين في الإمارات والسعودية وعُمان وقطر والكويت والبحرين. يناسب الشيفون والفوال بملمس قطني الشيلات والحجاب، بينما يناسب الكريب والساتان والجورجيت والجاكار الجلابيات والعبايات والأزياء المحتشمة.",
      es: "Atendemos compradores de EAU, Arabia Saudita, Omán, Catar, Kuwait y Baréin con gasa y voile para Shayla/Hijab, y crepé, satén, georgette y jacquard para Jalabiya y Abaya.",
    },
    recommendedCategories: ["chiffon", "voile", "crepe", "satin", "georgette", "self-jacquard", "metallic-jacquard"],
  },
  {
    slug: "west-african-clothing-fabrics",
    isRegional: true,
    title: {
      en: "West Africa (Senegal, Mali, Guinea, Nigeria & Ghana)",
      fr: "Afrique de l'Ouest (Sénégal, Mali, Guinée, Nigéria & Ghana)",
      ar: "غرب أفريقيا (السنغال، مالي، غينيا، نيجيريا وغانا)",
      es: "África Occidental (Senegal, Malí, Guinea, Nigeria y Ghana)",
    },
    h1: {
      en: "Fabrics for West African Traditional Clothing",
      fr: "Tissus pour Tenues Traditionnelles d'Afrique de l'Ouest",
      ar: "أقمشة الملابس التقليدية في غرب أفريقيا",
      es: "Tejidos para Vestimenta Tradicional de África Occidental",
    },
    seoTitle: {
      en: "West African Clothing Fabrics | Vaibhav Silks",
      fr: "Tissus pour Boubou & Tenues d'Afrique de l'Ouest | Vaibhav Silks",
      ar: "أقمشة ملابس غرب أفريقيا | Vaibhav Silks",
      es: "Tejidos para Ropa de África Occidental | Vaibhav Silks",
    },
    seoDescription: {
      en: "Explore crepe, satin, chiffon and decorative jacquard for selected West African clothing and occasion wear.",
      fr: "Crêpe, satin, mousseline et jacquard décoratif pour boubous féminins, broderies et tenues de fête.",
      ar: "استكشف الكريب والساتان والشيفون والجاكار المزخرف لملابس البوبو النسائية والمناسبات في غرب أفريقيا.",
      es: "Explore crepé, satén, chiffon y jacquard decorativo para Boubou femenino y ropa de ceremonia en África Occidental.",
    },
    countriesOrFocus: {
      en: "Senegal • Mali • Guinea • Nigeria • Ghana",
      fr: "Sénégal • Mali • Guinée • Nigéria • Ghana",
      ar: "السنغال • مالي • غينيا • نيجيريا • غانا",
      es: "Senegal • Malí • Guinea • Nigeria • Ghana",
    },
    summary: {
      en: "Crepe, Satin, Chiffon, Georgette and Jacquard qualities suited for women's Boubou (Bubu), flowing dresses and occasion wear.",
      fr: "Crêpe, satin, mousseline, georgette et jacquard adaptés au Boubou (Bubu) féminin et aux robes fluides.",
      ar: "كريب وساتان وشيفون وجورجيت وجاكار مناسبة لملابس البوبو النسائية والفساتين والمناسبات.",
      es: "Crepé, satén, chiffon, georgette y jacquard adecuados para Boubou femenino y vestidos de ceremonia.",
    },
    body: {
      en: "For buyers in Senegal, Mali, Guinea, Nigeria and Ghana, selected Crepe, Satin, Chiffon, Georgette and Jacquard qualities may suit women's Boubou (Bubu), flowing dresses, embroidery and occasion wear. Confirm required weight, width and opacity; lightweight chiffon is not a universal base for structured Agbada garments.",
      fr: "Pour le Sénégal, le Mali, la Guinée, le Nigéria et le Ghana, nos crêpes, satins, mousselines, georgettes et jacquards conviennent aux boubous féminins et tenues d'occasion (la mousseline légère n'est pas destinée aux Agbada structurés).",
      ar: "للمشترين في السنغال ومالي وغينيا ونيجيريا وغانا، تناسب خامات الكريب والساتان والشيفون والجورجيت والجاكار البوبو النسائي والفساتين الانسيابية والتطريز؛ مع ضرورة تأكيد الوزن والعرض المطلوب.",
      es: "Para compradores de Senegal, Malí, Guinea, Nigeria y Ghana, nuestras calidades de crepé, satén, chiffon, georgette y jacquard son ideales para Boubou femenino y vestidos; el chiffon ligero no es base estándar para Agbada estructurado.",
    },
    recommendedCategories: ["crepe", "satin", "chiffon", "georgette", "metallic-jacquard", "self-jacquard"],
  },
  {
    slug: "east-african-clothing-fabrics",
    isRegional: true,
    title: {
      en: "East Africa (Somalia, Djibouti, Ethiopia & Kenya)",
      fr: "Afrique de l'Est (Somalie, Djibouti, Éthiopie & Kenya)",
      ar: "شرق أفريقيا (الصومال، جيبوتي، إثيوبيا وكينيا)",
      es: "África Oriental (Somalia, Yibuti, Etiopía y Kenia)",
    },
    h1: {
      en: "Fabrics for East African Traditional Clothing",
      fr: "Tissus pour Tenues Traditionnelles d'Afrique de l'Est",
      ar: "أقمشة الملابس التقليدية في شرق أفريقيا",
      es: "Tejidos para Vestimenta Tradicional de África Oriental",
    },
    seoTitle: {
      en: "East African Clothing Fabrics | Vaibhav Silks",
      fr: "Tissus Dirac & Garbasaar (Afrique de l'Est) | Vaibhav Silks",
      ar: "أقمشة ملابس شرق أفريقيا | Vaibhav Silks",
      es: "Tejidos para Ropa de África Oriental | Vaibhav Silks",
    },
    seoDescription: {
      en: "Lightweight woven fabric options for Somali Dirac, Garbasaar and other selected clothing applications.",
      fr: "Tissus légers pour Dirac somalien, Garbasaar et tenues légères d'Afrique de l'Est.",
      ar: "خيارات أقمشة منسوجة خفيفة الوزن للديراع الصومالي والغربسار.",
      es: "Tejidos planos ligeros para Dirac somalí, Garbasaar y prendas ligeras.",
    },
    countriesOrFocus: {
      en: "Somalia • Djibouti • Ethiopia • Kenya",
      fr: "Somalie • Djibouti • Éthiopie • Kenya",
      ar: "الصومال • جيبوتي • إثيوبيا • كينيا",
      es: "Somalia • Yibuti • Etiopía • Kenia",
    },
    summary: {
      en: "Chiffon, Voile and decorative lightweight woven fabrics for Somali Dirac (Diraac) and Garbasaar head coverings.",
      fr: "Mousseline, voile et tissus légers pour Dirac (Diraac) et voiles Garbasaar.",
      ar: "شيفون وفوال وأقمشة خفيفة مزخرفة للديراع الصومالي وأغطية الرأس الغربسار.",
      es: "Chiffon, voile y tejidos ligeros para Dirac somalí y pañuelos Garbasaar.",
    },
    body: {
      en: "For buyers in Somalia, Djibouti, Ethiopia and Kenya, selected Chiffon, Voile and decorative woven fabrics may be considered for Somali Dirac (Diraac), Garbasaar head coverings and other lightweight clothing applications. Confirm reference fabric, width, transparency and finish.",
      fr: "Pour la Somalie, Djibouti, l'Éthiopie et le Kenya, certaines mousselines, voiles et tissus décoratifs conviennent au Dirac (Diraac) et au Garbasaar, selon l'échantillon de référence, la largeur et la transparence.",
      ar: "للمشترين في الصومال وجيبوتي وإثيوبيا وكينيا، تناسب أصناف الشيفون والفوال والأقمشة الخفيفة الديراع الصومالي والغربسار، مع تأكيد العينة المرجعية والعرض والشفافية.",
      es: "Para compradores de Somalia, Yibuti, Etiopía y Kenia, calidades seleccionadas de chiffon y voile para Dirac y Garbasaar según muestra de referencia.",
    },
    recommendedCategories: ["chiffon", "voile", "metallic-jacquard"],
  },
  {
    slug: "african-wraps-headwear",
    isRegional: true,
    title: {
      en: "African Wraps & Headwear",
      fr: "Étoffes Enveloppantes & Foulards Africains",
      ar: "الأغطية والأوشحة الأفريقية",
      es: "Envolturas y Pañuelos Africanos",
    },
    h1: {
      en: "Fabrics for African Wraps & Headwear",
      fr: "Tissus pour Melhfa, Toub, Foulards & Étoles",
      ar: "أقمشة الملحفة والثوب السوداني وأغطية الرأس",
      es: "Tejidos para Melhfa, Toub y Pañuelos Africanos",
    },
    seoTitle: {
      en: "African Wrap & Headwear Fabrics | Vaibhav Silks",
      fr: "Tissus pour Melhfa & Toub (Foulards Africains) | Vaibhav Silks",
      ar: "أقمشة الأغطية وأوشحة الرأس الأفريقية | Vaibhav Silks",
      es: "Tejidos para Envolturas y Pañuelos Africanos | Vaibhav Silks",
    },
    seoDescription: {
      en: "Lightweight woven fabrics for selected African wraps, scarves and headwear.",
      fr: "Tissus légers pour Melhfa mauritanienne, Toub soudanais, foulards et étoles.",
      ar: "أقمشة منسوجة خفيفة للملحفة الموريتانية والثوب السوداني والأوشحة.",
      es: "Tejidos ligeros para Melhfa mauritana, Toub sudanés y pañuelos.",
    },
    countriesOrFocus: {
      en: "Mauritanian Melhfa (Malahfa) • Sudanese Toub (Toob) • Scarves & Wraps",
      fr: "Melhfa mauritanienne • Toub soudanais • Foulards",
      ar: "الملحفة الموريتانية • الثوب السوداني • الأوشحة",
      es: "Melhfa mauritana • Toub sudanés • Pañuelos",
    },
    summary: {
      en: "Lightweight voile and chiffon fabrics subject to required wrap dimensions, drape and finish.",
      fr: "Voiles et mousselines légères adaptés aux dimensions, au drapé et aux finitions requises.",
      ar: "أقمشة فوال وشيفون خفيفة الوزن وفق المقاسات المطلوبة والانسيابية والتشطيب.",
      es: "Voile y chiffon ligeros sujetos a dimensiones, caída y acabado requeridos.",
    },
    body: {
      en: "Selected lightweight fabrics may be considered for Mauritanian Melhfa (Malahfa), Sudanese Toub (Toob), scarves and wraps, subject to required dimensions, drape and finish.",
      fr: "Certains tissus légers conviennent à la Melhfa mauritanienne, au Toub soudanais, aux foulards et aux étoles selon les dimensions et le fini demandés.",
      ar: "قد تناسب الأقمشة الخفيفة المختارة الملحفة الموريتانية والثوب السوداني والأوشحة والأغطية حسب المقاسات والانسيابية والتشطيب المطلوب.",
      es: "Tejidos ligeros seleccionados para Melhfa mauritana, Toub sudanés, pañuelos y chales según dimensiones y acabado.",
    },
    recommendedCategories: ["voile", "chiffon"],
  },
  // 9 Industry Applications from PDF A5
  {
    slug: "embroidery-embellishment",
    isRegional: false,
    title: {
      en: "Embroidery & Embellishment",
      fr: "Broderie & Embellissement",
      ar: "التطريز والزخرفة",
      es: "Bordado y Adorno",
    },
    h1: {
      en: "Fabrics for Embroidery & Embellishment",
      fr: "Tissus pour Broderie & Embellissement",
      ar: "أقمشة للتطريز والزخرفة",
      es: "Tejidos para Bordado y Adorno",
    },
    seoTitle: {
      en: "Fabrics for Embroidery & Embellishment | Vaibhav Silks",
      fr: "Tissus Supports de Broderie en Gros | Vaibhav Silks",
      ar: "أقمشة التطريز بالجملة | Vaibhav Silks",
      es: "Tejidos para Bordado al por Mayor | Vaibhav Silks",
    },
    seoDescription: {
      en: "Chiffon, Crepe, Georgette and Jacquard base fabrics suited for machine and hand embroidery.",
      fr: "Mousseline, crêpe, georgette et jacquard adaptés à la broderie.",
      ar: "أقمشة شيفون وكريب وجورجيت وجاكار مناسبة للتطريز الآلي واليدوي.",
      es: "Chiffon, crepé, georgette y jacquard aptos para bordado.",
    },
    summary: {
      en: "Chiffon, Crepe, suitable Jacquards and verified embroidery base qualities.",
      fr: "Mousseline, crêpe, jacquards et supports de broderie vérifiés.",
      ar: "الشيفون والكريب والجاكار وقواعد التطريز المعتمدة.",
      es: "Chiffon, crepé, jacquards y bases de bordado verificadas.",
    },
    body: {
      en: "Vaibhav Silks supplies stable chiffon, crepe, georgette and dobby weave grounds engineered to hold multi-head machine embroidery, sequence work and bead embellishments.",
      fr: "Vaibhav Silks fournit des bases stables en mousseline, crêpe, georgette et dobby adaptées à la broderie industrielle et artisanale.",
      ar: "توفر Vaibhav Silks قواعد متوازنة من الشيفون والكريب والجورجيت والدوبي تتحمل التطريز الآلي واليدوي.",
      es: "Suministramos bases estables en chiffon, crepé, georgette y dobby para bordado industrial y artesanal.",
    },
    recommendedCategories: ["chiffon", "crepe", "georgette", "dobby-chanderi"],
  },
  {
    slug: "digital-printing",
    isRegional: false,
    title: {
      en: "Digital Printing",
      fr: "Impression Numérique",
      ar: "الطباعة الرقمية",
      es: "Estampación Digital",
    },
    h1: {
      en: "Fabrics for Digital Printing",
      fr: "Tissus pour Impression Numérique",
      ar: "أقمشة للطباعة الرقمية",
      es: "Tejidos para Estampación Digital",
    },
    seoTitle: {
      en: "Fabrics for Digital Printing | Vaibhav Silks",
      fr: "Tissus RFD / PFD pour Impression Numérique | Vaibhav Silks",
      ar: "أقمشة للطباعة الرقمية | Vaibhav Silks",
      es: "Tejidos para Estampación Digital | Vaibhav Silks",
    },
    seoDescription: {
      en: "Viscose Natural Crepe and printable polyester/viscose qualities matched to compatible digital printing methods.",
      fr: "Crêpe Naturel Viscose et supports polyester/viscose compatibles impression numérique.",
      ar: "كريب فيسكوز طبيعي وخامات قابلة للطباعة الرقمية حسب نوع الماكينة.",
      es: "Viscose Natural Crepe y soportes para estampación digital.",
    },
    summary: {
      en: "Viscose Natural Crepe and verified printable qualities with printing method compatibility confirmed per order.",
      fr: "Crêpe Naturel Viscose et qualités imprimables avec compatibilité vérifiée.",
      ar: "كريب الفيسكوز الطبيعي والخامات المخصصة للطباعة الرقمية مع تأكيد التوافق.",
      es: "Viscose Natural Crepe y calidades imprimibles con compatibilidad confirmada.",
    },
    body: {
      en: "Depending on whether buyers utilize reactive ink (viscose/cellulosic) or disperse/sublimation ink (polyester), we supply verified RFD/PFD and greige-prepared qualities with uniform width and curl-free roll edges.",
      fr: "Selon votre procédé (encre réactive pour viscose ou sublimation/dispersion pour polyester), nous fournissons des qualités RFD/PFD calibrées.",
      ar: "نوفر خامات مجهزة للطباعة بالأحبار التفاعلية (للفيسكوز) أو طباعة السبليميشن (للبوليستر) بجودة سطح متجانسة.",
      es: "Suministramos bases RFD/PFD preparadas tanto para tinta reactiva (viscosa) como sublimación/dispersa (poliéster).",
    },
    recommendedCategories: ["viscose-rayon", "satin", "crepe", "chiffon"],
  },
  {
    slug: "modest-fashion",
    isRegional: false,
    title: {
      en: "Modest Fashion",
      fr: "Mode Pudique",
      ar: "الأزياء المحتشمة",
      es: "Moda Modesta",
    },
    h1: {
      en: "Fabrics for Modest Fashion",
      fr: "Tissus pour Mode Pudique",
      ar: "أقمشة للأزياء المحتشمة",
      es: "Tejidos para Moda Modesta",
    },
    seoTitle: {
      en: "Fabrics for Modest Fashion | Vaibhav Silks",
      fr: "Tissus pour Abayas, Hijabs & Mode Pudique | Vaibhav Silks",
      ar: "أقمشة الأزياء المحتشمة | Vaibhav Silks",
      es: "Tejidos para Moda Modesta | Vaibhav Silks",
    },
    seoDescription: {
      en: "Voile, Chiffon, Crepe and Georgette fabrics engineered for Abayas, Hijabs, Shaylas and modest outerwear.",
      fr: "Voile, mousseline, crêpe et georgette pour abayas, hijabs, shaylas et tuniques.",
      ar: "فوال وشيفون وكريب وجورجيت للعبايات والحجاب والشيلات والأزياء المحتشمة.",
      es: "Voile, chiffon, crepé y georgette para abayas, hijabs, shaylas y prendas modestas.",
    },
    summary: {
      en: "Voile, Chiffon, Crepe and Georgette balancing airflow, opacity and graceful movement.",
      fr: "Voile, mousseline, crêpe et georgette alliant respirabilité, opacité et fluidité.",
      ar: "فوال وشيفون وكريب وجورجيت بتوازن مثالي بين التهوية والستر والانسيابية.",
      es: "Voile, chiffon, crepé y georgette equilibrando frescura, opacidad y caída.",
    },
    body: {
      en: "Designed for international modest-fashion manufacturers requiring high-drape opaque crepes for Abayas and Jilbabs alongside lightweight breathable chiffons and voiles for matching headwear.",
      fr: "Conçus pour les fabricants de mode pudique recherchant crêpes opaques pour abayas et mousselines/voiles pour foulards assortis.",
      ar: "مصممة لمصنعي الأزياء المحتشمة الباحثين عن أقمشة كريب غير شفافة للعبايات مع شيفون وفوال متناسق للحجاب.",
      es: "Pensados para fabricantes de moda modesta que requieren crepés opacos para abayas junto a chiffon y voile para pañuelos.",
    },
    recommendedCategories: ["crepe", "voile", "chiffon", "georgette"],
  },
  {
    slug: "scarves-headwear",
    isRegional: false,
    title: { en: "Scarves & Headwear", fr: "Foulards & Couvre-chefs", ar: "الأوشحة وأغطية الرأس", es: "Pañuelos y Cabecera" },
    h1: { en: "Fabrics for Scarves & Headwear", fr: "Tissus pour Foulards & Hijabs", ar: "أقمشة للأوشحة وأغطية الرأس", es: "Tejidos para Pañuelos y Cabecera" },
    seoTitle: { en: "Fabrics for Scarves & Headwear | Vaibhav Silks", fr: "Tissus pour Foulards & Hijabs | Vaibhav Silks", ar: "أقمشة الأوشحة وأغطية الرأس | Vaibhav Silks", es: "Tejidos para Pañuelos | Vaibhav Silks" },
    seoDescription: { en: "Voile, Chiffon and Nylon woven fabrics for wholesale scarves, hijabs, Shaylas and wraps.", fr: "Voile, mousseline et nylon pour foulards et hijabs en gros.", ar: "فوال وشيفون ونايلون للأوشحة والحجاب والشيلات بالجملة.", es: "Voile, chiffon y nylon para pañuelos e hijabs al por mayor." },
    summary: { en: "Voile, Chiffon and Nylon qualities for light breathable headwear.", fr: "Voile, mousseline et nylon respirants.", ar: "فوال وشيفون ونايلون خفيف لأغطية الرأس.", es: "Voile, chiffon y nylon transpirables." },
    body: { en: "Available in roll form for converters or as finished scarves, hijabs and Shaylas in suitable bulk quantities.", fr: "Disponibles en rouleaux pour confectionneurs ou en produits finis en gros.", ar: "متوفرة كرولات قماش أو منتجات جاهزة بكميات الجملة.", es: "Disponibles en rollo o como pañuelos y hijabs terminados al por mayor." },
    recommendedCategories: ["voile", "chiffon", "nylon"],
  },
  {
    slug: "traditional-clothing",
    isRegional: false,
    title: { en: "Traditional Clothing", fr: "Tenues Traditionnelles", ar: "الأزياء التقليدية", es: "Vestimenta Tradicional" },
    h1: { en: "Fabrics for Traditional Clothing", fr: "Tissus pour Tenues Traditionnelles", ar: "أقمشة للملابس التقليدية", es: "Tejidos para Vestimenta Tradicional" },
    seoTitle: { en: "Fabrics for Traditional Clothing | Vaibhav Silks", fr: "Tissus pour Vêtements Traditionnels | Vaibhav Silks", ar: "أقمشة الملابس التقليدية | Vaibhav Silks", es: "Tejidos para Vestimenta Tradicional | Vaibhav Silks" },
    seoDescription: { en: "Satin, Crepe and Jacquard woven fabrics for Caftan, Gandoura, Jalabiya, Galabeya, Boubou and Dirac.", fr: "Satin, crêpe et jacquard pour Caftan, Gandoura, Jalabiya, Galabeya, Boubou et Dirac.", ar: "ساتان وكريب وجاكار للقفطان والقندورة والجلابية والبوبو والديراع.", es: "Satén, crepé y jacquard para Caftán, Gandoura, Jalabiya, Boubou y Dirac." },
    summary: { en: "Satin, Crepe and Jacquards linked across North Africa, Gulf, West & East African hubs.", fr: "Satin, crêpe et jacquards pour l'Afrique du Nord, le Golfe et l'Afrique.", ar: "ساتان وكريب وجاكار لشمال أفريقيا والخليج وغرب وشرق أفريقيا.", es: "Satén, crepé y jacquard para África del Norte, Golfo y África." },
    body: { en: "Explore region-specific garment suitability guides across our five dedicated regional hubs above.", fr: "Consultez nos cinq guides régionaux ci-dessus pour les applications traditionnelles par zone.", ar: "تصفح أدلة الاستخدام الإقليمية أعلاه لاختيار الخامات الأنسب لكل سوق.", es: "Consulte las guías regionales anteriores según el mercado tradicional." },
    recommendedCategories: ["satin", "crepe", "metallic-jacquard", "self-jacquard", "dobby-chanderi"],
  },
  {
    slug: "robes-nightwear",
    isRegional: false,
    title: { en: "Robes & Nightwear", fr: "Peignoirs & Lingerie de Nuit", ar: "الأرواب وملابس النوم", es: "Batas y Lencería de Noche" },
    h1: { en: "Fabrics for Robes & Nightwear", fr: "Tissus pour Peignoirs & Nuisettes", ar: "أقمشة للأرواب وملابس النوم", es: "Tejidos para Batas y Lencería de Noche" },
    seoTitle: { en: "Fabrics for Robes & Nightwear | Vaibhav Silks", fr: "Tissus pour Peignoirs & Lingerie | Vaibhav Silks", ar: "أقمشة الأرواب وملابس النوم | Vaibhav Silks", es: "Tejidos para Batas y Lencería | Vaibhav Silks" },
    seoDescription: { en: "Japanese Satin Crepe, French Crepe and Self Jacquard for kimono robes, dressing gowns and nightwear.", fr: "Japanese Satin Crepe, Crêpe Français et Self Jacquard pour peignoirs et lingerie.", ar: "كريب الساتان الياباني والكريب الفرنسي وسيلف جاكار لأرواب الكيمونو وملابس النوم.", es: "Japanese Satin Crepe, Crepé Francés y Self Jacquard para batas y lencería." },
    summary: { en: "Japanese Satin Crepe, French Crepe and French Crepe Self Jacquard for kimono-style robes and dressing gowns.", fr: "Japanese Satin Crepe, Crêpe Français et Self Jacquard pour peignoirs kimono.", ar: "كريب الساتان الياباني والكريب الفرنسي وسيلف جاكار لأرواب الكيمونو وملابس النوم.", es: "Japanese Satin Crepe, Crepé Francés y Self Jacquard para batas tipo kimono." },
    body: { en: "Smooth skin-friendly luster on Satin Crepe paired with breathable crepe fall makes these qualities suited for kimono robes, dressing gowns and lingerie cover-ups.", fr: "Le toucher soyeux du satin crêpe allié à la souplesse du crêpe français convient aux kimonos et tenues d'intérieur.", ar: "يوفر الساتان كريب لمعة ناعمة وملمساً مريحاً للبشرة يناسب أرواب الكيمونو وملابس النوم.", es: "Suavidad satinada y caída fluida ideales para batas tipo kimono y prendas de descanso." },
    recommendedCategories: ["satin", "crepe", "self-jacquard"],
  },
  {
    slug: "uniforms",
    isRegional: false,
    title: { en: "Uniforms", fr: "Uniformes", ar: "الزي الموحد", es: "Uniformes" },
    h1: { en: "Fabrics for Uniforms", fr: "Tissus pour Uniformes", ar: "أقمشة للزي الموحد", es: "Tejidos para Uniformes" },
    seoTitle: { en: "Fabrics for Uniforms | Vaibhav Silks", fr: "Tissus pour Uniformes | Vaibhav Silks", ar: "أقمشة الزي الموحد | Vaibhav Silks", es: "Tejidos para Uniformes | Vaibhav Silks" },
    seoDescription: { en: "Russian Georgette, 70x68 Georgette and Poly Crepe uniform qualities plus uniform sarees & dupattas.", fr: "Georgette Russe, 70x68 et Poly Crêpe pour uniformes.", ar: "جورجيت روسي و70x68 وبولي كريب للزي الموحد وساري ودوباتا الزي.", es: "Georgette Ruso, 70x68 y Poly Crepé para uniformes." },
    summary: { en: "Linked directly with our Uniform Fabrics hub and finished uniform sarees & dupattas.", fr: "Relié directement à notre pôle Tissus Uniformes et produits finis.", ar: "مرتبط مباشرة بقسم أقمشة الزي الموحد والساري والدوباتا الجاهزة.", es: "Vinculado directamente al centro de Tejidos para Uniformes." },
    body: { en: "View our dedicated Uniform Fabrics category for full specifications on Russian Georgette, 70x68 Georgette, Poly Crepe, Uniform Sarees and Uniform Dupattas.", fr: "Consultez notre catégorie dédiée Tissus pour Uniformes pour toutes les spécifications.", ar: "راجع قسم أقمشة الزي الموحد للحصول على المواصفات الكاملة.", es: "Visite nuestra categoría dedicada de Tejidos para Uniformes." },
    recommendedCategories: ["uniform-fabrics", "georgette", "crepe"],
  },
  {
    slug: "occasion-wear",
    isRegional: false,
    title: { en: "Occasion Wear", fr: "Tenues de Cérémonie", ar: "ملابس المناسبات", es: "Ropa de Ceremonia" },
    h1: { en: "Fabrics for Occasion Wear", fr: "Tissus pour Tenues de Cérémonie", ar: "أقمشة لملابس المناسبات", es: "Tejidos para Ropa de Ceremonia" },
    seoTitle: { en: "Fabrics for Occasion Wear | Vaibhav Silks", fr: "Tissus de Cérémonie | Vaibhav Silks", ar: "أقمشة ملابس المناسبات | Vaibhav Silks", es: "Tejidos de Ceremonia | Vaibhav Silks" },
    seoDescription: { en: "Metallic Jacquard, Satin and Self Jacquard woven fabrics for festive and evening wear.", fr: "Jacquard Métallique, Satin et Self Jacquard pour tenues de fête.", ar: "جاكار معدني وساتان وسيلف جاكار لملابس السهرات والمناسبات.", es: "Jacquard Metálico, Satén y Self Jacquard para fiesta y ceremonia." },
    summary: { en: "Metallic Jacquard, Satin and Self Jacquard in luminous festive finishes.", fr: "Jacquard Métallique, Satin et Self Jacquard lumineux.", ar: "جاكار معدني وساتان وسيلف جاكار بلمسات احتفالية راقية.", es: "Jacquard Metálico, Satén y Self Jacquard festivos." },
    body: { en: "Rich woven textures and subtle metallic or tonal motifs tailored for festive ensembles, bridal layers and celebration wear.", fr: "Textures tissées riches et motifs métallisés ou ton sur ton pour grandes occasions.", ar: "أنسجة منسوجة غنية ونقوش معدنية أو متناغمة لأزياء الاحتفالات والمناسبات.", es: "Texturas tejidas ricas con motivos metálicos o tonales para eventos y ceremonias." },
    recommendedCategories: ["metallic-jacquard", "satin", "self-jacquard", "dobby-chanderi"],
  },
  {
    slug: "fashion-apparel",
    isRegional: false,
    title: { en: "Fashion Apparel", fr: "Prêt-à-porter & Mode", ar: "الأزياء والملابس الجاهزة", es: "Confección de Moda" },
    h1: { en: "Fabrics for Fashion Apparel", fr: "Tissus pour Prêt-à-porter", ar: "أقمشة للأزياء والملابس الجاهزة", es: "Tejidos para Confección de Moda" },
    seoTitle: { en: "Fabrics for Fashion Apparel | Vaibhav Silks", fr: "Tissus Prêt-à-porter en Gros | Vaibhav Silks", ar: "أقمشة الأزياء بالجملة | Vaibhav Silks", es: "Tejidos para Moda al por Mayor | Vaibhav Silks" },
    seoDescription: { en: "Versatile woven chiffon, crepe, satin, viscose, slub and specialty qualities for garment makers.", fr: "Mousseline, crêpe, satin, viscose, slub et tissus spéciaux pour confectionneurs.", ar: "شيفون وكريب وساتان وفيسكوز وسلاب وخامات خاصة لمصانع الملابس.", es: "Chiffon, crepé, satén, viscosa, slub y tejidos especiales para confección." },
    summary: { en: "Comprehensive woven fabric families supporting seasonal womenswear and resort collections.", fr: "Familles complètes de tissus tissés pour collections saisonnières.", ar: "عائلات أقمشة منسوجة متكاملة لدعم خطوط إنتاج الملابس الموسمية.", es: "Amplia gama de tejidos planos para colecciones de temporada." },
    body: { en: "From fluid satins and printed viscoses to structured linen-look slubs and signature Surat specialty fabrics, our range adapts to diverse fashion production lines.", fr: "Des satins fluides aux viscoses imprimées et slubs structurés, notre catalogue s'adapte à vos collections.", ar: "من الساتان الانسيابي والفيسكوز المطبوع إلى السلاب المتماسك والأقمشة الخاصة، تلبي خاماتنا مختلف خطوط الإنتاج.", es: "Desde satenes fluidos y viscosas estampadas hasta slubs estructurados y calidades especiales." },
    recommendedCategories: ["crepe", "satin", "viscose-rayon", "slub-linen-look", "specialty"],
  },
];

export function getCategoryBySlug(slug: string): FabricCategory | undefined {
  return FABRIC_CATEGORIES.find((c) => c.slug === slug);
}

export function getProductsForCategory(categorySlug: string): FabricProduct[] {
  return FABRIC_PRODUCTS.filter(
    (p) => p.canonicalCategory === categorySlug || p.crossLinkedCategories.includes(categorySlug)
  );
}

export function getProductBySlug(slug: string): FabricProduct | undefined {
  return FABRIC_PRODUCTS.find((p) => p.slug === slug);
}

export function getFinishedProductBySlug(slug: string): FinishedProduct | undefined {
  return FINISHED_PRODUCTS.find((p) => p.slug === slug);
}

export function getApplicationBySlug(slug: string): ApplicationHub | undefined {
  return APPLICATION_HUBS.find((a) => a.slug === slug);
}
