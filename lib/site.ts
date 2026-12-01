/**
 * Contenido editable del sitio.
 * Todo el texto, precios y datos de contacto viven aquí para que puedas
 * cambiarlos sin tocar los componentes.
 */

export const site = {
  name: "Molina & Asociados",
  shortName: "M&A",
  tagline: "Contadores públicos colegiados",
  description:
    "Estudio contable en Perú: asesoría fiscal, contabilidad, planillas y auditorías para pymes y emprendedores. Atención 100% online.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    whatsappNumber: "51967731927",
    phoneDisplay: "+51 967 731 927",
    /** Déjalo vacío para ocultarlo en la web */
    email: "",
    address: {
      street: "Pasaje 23 Mz. VI - Lt. 39",
      district: "Villa El Salvador",
      city: "Lima",
      postalCode: "15816",
      country: "Perú",
    },
    responseTime: "Respuesta en menos de 24 horas hábiles",
    mapEmbedSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d487.437800205296!2d-76.9250614704631!3d-12.21422424968731!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105b9561a0616e9%3A0x2fedf4629760ad2a!2sPasaje%2023%20Mz.VI%20-%20Lt.39%2C%20Villa%20EL%20Salvador%2015816!5e0!3m2!1ses!2spe!4v1783395490924!5m2!1ses!2spe",
    mapLink:
      "https://www.google.com/maps/search/?api=1&query=Pasaje+23+Mz.+VI+Lt.+39+Villa+El+Salvador+Lima",
  },
} as const;

export const whatsappHref = (text = "Hola, quisiera agendar una consulta con Molina & Asociados.") =>
  `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const nav = [
  { id: "servicios", label: "Servicios" },
  { id: "planes", label: "Planes" },
  { id: "proceso", label: "Cómo trabajamos" },
  { id: "faq", label: "Preguntas" },
  { id: "contacto", label: "Contacto" },
] as const;

export type SectionId = (typeof nav)[number]["id"];

export const metrics = [
  { value: 10, prefix: "+", suffix: "", label: "años de experiencia" },
  { value: 100, prefix: "", suffix: "%", label: "atención remota" },
  { text: "SUNAT", label: "y SMV al día" },
] as const;

export type ServiceIcon = "fiscal" | "contabilidad" | "auditoria" | "constitucion" | "planillas";

export const services: {
  id: string;
  icon: ServiceIcon;
  title: string;
  description: string;
  points: string[];
}[] = [
  {
    id: "fiscal",
    icon: "fiscal",
    title: "Asesoría fiscal",
    description:
      "Planificamos tu carga tributaria conforme a la legislación vigente, sin dejar de cumplir con SUNAT.",
    points: ["Declaraciones mensuales de IGV y Renta", "Planeamiento tributario", "Atención de fiscalizaciones"],
  },
  {
    id: "contabilidad",
    icon: "contabilidad",
    title: "Contabilidad empresarial",
    description:
      "Libros y estados financieros claros, ordenados y al día para que tomes mejores decisiones.",
    points: ["Libros electrónicos PLE y SIRE", "Estados financieros mensuales", "Conciliaciones bancarias"],
  },
  {
    id: "auditoria",
    icon: "auditoria",
    title: "Auditorías",
    description:
      "Revisamos tus procesos financieros para darte control, transparencia y respaldo ante terceros.",
    points: ["Auditoría financiera y tributaria", "Evaluación de control interno", "Informes para bancos y socios"],
  },
  {
    id: "constitucion",
    icon: "constitucion",
    title: "Constitución de empresas",
    description:
      "Te acompañamos a formalizar tu negocio: minuta, RUC, licencias y registros desde cero.",
    points: ["Minuta y escritura pública", "Inscripción en SUNARP y RUC", "Licencia municipal"],
  },
  {
    id: "planillas",
    icon: "planillas",
    title: "Planillas y RR.HH.",
    description: "Cálculo de planillas, beneficios sociales y cumplimiento laboral para tu equipo.",
    points: ["PLAME y T-Registro", "CTS, gratificaciones y vacaciones", "Boletas y liquidaciones"],
  },
];

export type Plan = {
  id: string;
  name: string;
  regime: string;
  audience: string;
  /** Precio referencial mensual en soles. Edítalo libremente. */
  price: number;
  pricePrefix?: string;
  featured?: boolean;
  features: string[];
};

export const plans: Plan[] = [
  {
    id: "emprendedor",
    name: "Emprendedor",
    regime: "Nuevo RUS",
    audience: "Para personas con negocio que recién se formalizan.",
    price: 99,
    features: [
      "Pago mensual de la cuota del Nuevo RUS",
      "Control de tus límites de ingresos y compras",
      "Guía para emitir comprobantes electrónicos",
      "Recordatorios antes de cada vencimiento",
      "Soporte por WhatsApp",
    ],
  },
  {
    id: "pyme",
    name: "Pyme",
    regime: "RER · Régimen MYPE Tributario",
    audience: "Para pequeñas y medianas empresas en crecimiento.",
    price: 349,
    featured: true,
    features: [
      "Contabilidad completa y libros electrónicos",
      "Declaraciones mensuales de IGV y Renta",
      "Planilla de hasta 5 trabajadores",
      "Declaración jurada anual",
      "Reporte financiero mensual",
      "Contador asignado",
    ],
  },
  {
    id: "corporativo",
    name: "Corporativo",
    regime: "Régimen General",
    audience: "Para empresas con mayor volumen y estructura.",
    price: 899,
    pricePrefix: "Desde",
    features: [
      "Estados financieros y análisis mensual",
      "Planeamiento tributario anual",
      "Planillas sin límite de trabajadores",
      "Auditoría preventiva semestral",
      "Reunión mensual de cierre",
      "Atención prioritaria",
    ],
  },
];

export const pricingNote =
  "Precios referenciales en soles, no incluyen IGV. El monto final depende del volumen de operaciones y lo confirmamos tras el diagnóstico gratuito.";

export const steps = [
  {
    title: "Diagnóstico gratuito",
    text: "Revisamos tu situación tributaria y contable actual, y detectamos riesgos y oportunidades. Sin costo.",
  },
  {
    title: "Plan a medida",
    text: "Te proponemos el régimen, el servicio y el plan de trabajo que tu empresa realmente necesita.",
  },
  {
    title: "Acompañamiento continuo",
    text: "Gestionamos tu contabilidad mes a mes y te avisamos antes de cada vencimiento del cronograma SUNAT.",
  },
];

export const faqs = [
  {
    q: "¿Con qué regímenes tributarios trabajan?",
    a: "Con los cuatro regímenes vigentes en Perú: Nuevo RUS, Régimen Especial de Renta (RER), Régimen MYPE Tributario y Régimen General. Analizamos tu caso y te recomendamos el que te permite pagar lo justo, sin contingencias.",
  },
  {
    q: "¿Puedo cambiarme de régimen tributario?",
    a: "Sí, aunque cada cambio tiene plazos y condiciones propias que fija SUNAT, y algunos solo pueden hacerse al inicio del año. Lo evaluamos antes de que superes los límites de tu régimen actual para que el cambio no te genere multas.",
  },
  {
    q: "¿La atención es remota o necesito ir a una oficina?",
    a: "Trabajamos 100% online. Coordinamos por videollamada, correo o WhatsApp, según lo que te acomode, y compartimos tus reportes de forma segura.",
  },
  {
    q: "¿Pueden ayudarme a formalizar un negocio nuevo?",
    a: "Sí. Te acompañamos desde la constitución de la empresa (minuta, SUNARP y RUC) hasta tu primera declaración de impuestos.",
  },
  {
    q: "¿Qué pasa si SUNAT me notifica o me fiscaliza?",
    a: "Revisamos la notificación contigo, preparamos la documentación de sustento y te acompañamos en cada requerimiento hasta el cierre del procedimiento.",
  },
  {
    q: "¿Cómo se calculan los honorarios?",
    a: "Dependen del volumen de operaciones, el régimen y los servicios contratados. Los planes mensuales son una referencia; tras el diagnóstico inicial te damos una cotización clara y sin letra pequeña.",
  },
];

/** Opciones del formulario de contacto (servicios + planes) */
export const contactTopics = [
  ...services.map((s) => ({ value: `servicio:${s.id}`, label: s.title })),
  ...plans.map((p) => ({ value: `plan:${p.id}`, label: `Plan ${p.name} · ${p.regime.split(" · ")[0]}` })),
  { value: "otro", label: "Otro" },
];
