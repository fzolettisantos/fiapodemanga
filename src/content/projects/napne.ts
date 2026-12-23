import type { Locale } from "@/i18n/config";
import type { ImageAsset, Project } from "@/types/content";

/**
 * Case NAPNE — site institucional e acessível.
 * Texto baseado no projeto e nas telas reais. Sem métricas ou resultados.
 * As telas mostram fotos substituídas por imagens neutras (privacidade de alunos).
 */
const dir = "/images/projetos/napne";
const shot = (file: string, alt: string, caption: string): ImageAsset => ({
  src: `${dir}/${file}`,
  alt,
  caption,
  width: 1176,
  height: 764,
});

const base = {
  slug: "napne",
  name: "Site institucional acessível",
  client: "NAPNE — Projeto Vidas Especiais",
  services: ["criacao-de-sites", "product-design-ux-ui"],
  cover: { src: `${dir}/capa.webp`, alt: "", width: 1600, height: 1568 },
  shotTone: "warm" as const,
  publishedAt: "2026-12-21",
  research: [],
  hypotheses: [],
  results: [],
  learnings: [],
};

export const napne: Record<Locale, Project> = {
  pt: {
    ...base,
    segment: "Terceiro setor — educação especial",
    scope: "Site institucional",
    summary:
      "Novo site do NAPNE, em Santos (SP): informações por objetivo, transparência, atividades e recursos de acessibilidade para famílias e apoiadores.",
    cover: {
      ...base.cover,
      alt: "Site do NAPNE em um notebook, com a chamada Venha nos visitar e agende uma avaliação, e a versão para celular com os recursos de acessibilidade.",
    },
    context: [
      "O NAPNE (Núcleo de Atendimento a Pessoas com Necessidades Especiais), o Projeto Vidas Especiais, atende em Santos (SP) jovens e adultos com deficiência intelectual e é mantido por doações, parcerias e sócios-colaboradores.",
      "O site é a porta de entrada para famílias que buscam uma vaga, para quem quer ajudar e para quem precisa encontrar informações da instituição. Ele ainda não foi publicado em domínio próprio.",
    ],
    problem: [
      "Famílias, voluntários, parceiros e a comunidade procuram coisas muito diferentes: como conseguir uma vaga, quais atividades existem, onde está a prestação de contas e como ajudar. Tudo isso precisava ficar fácil de achar por pessoas com pouca familiaridade com tecnologia e por quem usa recursos de acessibilidade.",
    ],
    objective: [
      "Criar um site institucional acolhedor, organizado por objetivo e acessível, que facilite o ingresso, a transparência e as formas de colaborar.",
    ],
    processTitle: "O que foi desenvolvido",
    process: [
      {
        title: "Página inicial organizada por objetivo",
        description:
          "A home abre com um destaque sobre o plantão de vagas e a pergunta “O que você procura hoje?”, com atalhos para quem quer uma vaga, conhecer as atividades, ver a agenda, ajudar, alugar o espaço ou tirar dúvidas. Notícias, parceiros e o convite para ser sócio-colaborador completam a página.",
      },
      {
        title: "Instituição e transparência",
        description:
          "A página da instituição conta quem é o NAPNE, mostra a trajetória em uma linha do tempo, apresenta a diretoria e reúne o Portal da Transparência, com navegação interna por âncoras.",
      },
      {
        title: "Atividades e como ingressar",
        description:
          "As atividades pedagógicas, educacionais, de treinamento profissional, especializadas, esportivas e a lanchonete-escola ganham seções próprias, com um menu de ícones e a explicação de como ingressar.",
      },
      {
        title: "Acessibilidade em primeiro plano",
        description:
          "Controles de tamanho do texto, modo de alto contraste, busca no site, link para pular ao conteúdo, navegação por teclado e respeito à preferência de reduzir movimento. O desenho segue as diretrizes WCAG 2.2 e foi verificado com testes automáticos de acessibilidade.",
      },
      {
        title: "Formas de ajudar",
        description:
          "Páginas de notícias, agenda, galeria, espaços para eventos, colaboração e contato, com formulários que abrem o e-mail do cliente como alternativa. Há ainda uma área administrativa protegida por senha para manter os conteúdos.",
      },
    ],
    solution: [
      "O site reúne, em um só lugar e com a mesma identidade de cores, tudo o que cada visitante procura, com uma estrutura simples e recursos para quem precisa de mais contraste ou texto maior.",
      "Nas telas deste case, as fotos de pessoas foram substituídas por imagens neutras para preservar a privacidade dos alunos.",
    ],
    images: [
      shot("home-por-objetivo.webp", "Página inicial do NAPNE com a chamada Venha nos visitar e agende uma avaliação e os recursos de acessibilidade no topo.", "Página inicial."),
      shot("instituicao.webp", "Página Instituição do NAPNE com o título Somos o NAPNE, atalhos internos e a missão da entidade.", "Instituição."),
      shot("atividades.webp", "Página Atividades do NAPNE, com o título Atividades para cada jornada.", "Atividades."),
      shot("acessibilidade.webp", "Página inicial do NAPNE em modo de alto contraste, com fundo preto e texto amarelo.", "Modo de alto contraste."),
      shot("colabore.webp", "Página Colabore do NAPNE com as formas de ajudar a instituição.", "Formas de colaborar."),
    ],
    seo: {
      title: "Case NAPNE — Site institucional acessível",
      description:
        "Site institucional do NAPNE, em Santos (SP): informações por objetivo, transparência, atividades, formas de ajudar e recursos de acessibilidade.",
    },
  },
  en: {
    ...base,
    name: "Accessible institutional website",
    segment: "Nonprofit — special education",
    scope: "Institutional website",
    summary:
      "New website for NAPNE, in Santos (Brazil): information organized by goal, transparency, activities and accessibility features for families and supporters.",
    cover: {
      ...base.cover,
      alt: "NAPNE’s website on a laptop, with the headline Come visit us and book an assessment, and the phone version with the accessibility controls.",
    },
    context: [
      "NAPNE (Center for Support of People with Special Needs), the Vidas Especiais Project, serves young people and adults with intellectual disabilities in Santos, Brazil, and is sustained by donations, partnerships and member supporters.",
      "The website is the front door for families looking for a place, for people who want to help and for anyone who needs the institution’s information. It has not yet been published on its own domain.",
    ],
    problem: [
      "Families, volunteers, partners and the community look for very different things: how to get a place, which activities exist, where accountability documents are and how to help. All of it had to be easy to find for people less familiar with technology and for those who use accessibility tools.",
    ],
    objective: [
      "Create a welcoming, goal-oriented and accessible institutional website that makes enrollment, transparency and ways to contribute easier.",
    ],
    processTitle: "What was built",
    process: [
      {
        title: "Home page organized by goal",
        description:
          "The home page opens with a highlight about open places and the question “What are you looking for today?”, with shortcuts for those who want a place, to learn about activities, see the agenda, help, rent the space or ask questions. News, partners and an invitation to become a member supporter complete the page.",
      },
      {
        title: "Institution and transparency",
        description:
          "The institution page tells who NAPNE is, shows its history on a timeline, presents the board and gathers the Transparency Portal, with in-page anchor navigation.",
      },
      {
        title: "Activities and how to enroll",
        description:
          "Educational, professional training, specialized and sports activities, plus the school cafeteria, get their own sections, with an icon menu and an explanation of how to enroll.",
      },
      {
        title: "Accessibility first",
        description:
          "Text size controls, a high-contrast mode, site search, a skip-to-content link, keyboard navigation and respect for the reduced-motion preference. The design follows WCAG 2.2 guidelines and was checked with automated accessibility tests.",
      },
      {
        title: "Ways to help",
        description:
          "Pages for news, agenda, gallery, event spaces, collaboration and contact, with forms that open the visitor’s email as a fallback. A password-protected admin area keeps the content up to date.",
      },
    ],
    solution: [
      "The site gathers, in one place and with a consistent color identity, everything each visitor is looking for, with a simple structure and features for those who need more contrast or larger text.",
      "In this case’s screens, photos of people were replaced with neutral images to protect students’ privacy.",
    ],
    images: [
      shot("home-por-objetivo.webp", "NAPNE’s home page with the headline Come visit us and book an assessment and the accessibility controls at the top.", "Home page."),
      shot("instituicao.webp", "NAPNE’s Institution page with the title We are NAPNE, in-page shortcuts and the mission statement.", "Institution."),
      shot("atividades.webp", "NAPNE’s Activities page, titled Activities for every journey.", "Activities."),
      shot("acessibilidade.webp", "NAPNE’s home page in high-contrast mode, with a black background and yellow text.", "High-contrast mode."),
      shot("colabore.webp", "NAPNE’s Collaborate page with ways to support the institution.", "Ways to contribute."),
    ],
    seo: {
      title: "NAPNE case — Accessible institutional site",
      description:
        "NAPNE’s institutional website, in Santos (Brazil): information by goal, transparency, activities, ways to help and accessibility features.",
    },
  },
  es: {
    ...base,
    name: "Sitio institucional accesible",
    segment: "Tercer sector — educación especial",
    scope: "Sitio institucional",
    summary:
      "Nuevo sitio de NAPNE, en Santos (Brasil): información por objetivo, transparencia, actividades y recursos de accesibilidad para familias y colaboradores.",
    cover: {
      ...base.cover,
      alt: "Sitio de NAPNE en un portátil, con el titular Ven a visitarnos y agenda una evaluación, y la versión para celular con los controles de accesibilidad.",
    },
    context: [
      "NAPNE (Núcleo de Atención a Personas con Necesidades Especiales), el Proyecto Vidas Especiales, atiende en Santos, Brasil, a jóvenes y adultos con discapacidad intelectual y se sostiene con donaciones, alianzas y socios colaboradores.",
      "El sitio es la puerta de entrada para familias que buscan un cupo, para quien quiere ayudar y para quien necesita información de la institución. Aún no se ha publicado en un dominio propio.",
    ],
    problem: [
      "Familias, voluntarios, aliados y la comunidad buscan cosas muy distintas: cómo conseguir un cupo, qué actividades existen, dónde está la rendición de cuentas y cómo ayudar. Todo debía ser fácil de encontrar para personas con poca familiaridad con la tecnología y para quienes usan recursos de accesibilidad.",
    ],
    objective: [
      "Crear un sitio institucional acogedor, organizado por objetivo y accesible, que facilite el ingreso, la transparencia y las formas de colaborar.",
    ],
    processTitle: "Qué se desarrolló",
    process: [
      {
        title: "Página de inicio organizada por objetivo",
        description:
          "La página de inicio abre con un destacado sobre cupos disponibles y la pregunta «¿Qué buscas hoy?», con atajos para quien quiere un cupo, conocer las actividades, ver la agenda, ayudar, alquilar el espacio o resolver dudas. Noticias, aliados y la invitación a ser socio colaborador completan la página.",
      },
      {
        title: "Institución y transparencia",
        description:
          "La página de la institución cuenta quién es NAPNE, muestra su trayectoria en una línea de tiempo, presenta la directiva y reúne el Portal de Transparencia, con navegación interna por anclas.",
      },
      {
        title: "Actividades y cómo ingresar",
        description:
          "Las actividades pedagógicas, educativas, de capacitación profesional, especializadas y deportivas, además de la cafetería-escuela, tienen secciones propias, con un menú de íconos y la explicación de cómo ingresar.",
      },
      {
        title: "Accesibilidad en primer plano",
        description:
          "Controles de tamaño del texto, modo de alto contraste, búsqueda en el sitio, enlace para saltar al contenido, navegación por teclado y respeto por la preferencia de reducir movimiento. El diseño sigue las pautas WCAG 2.2 y se verificó con pruebas automáticas de accesibilidad.",
      },
      {
        title: "Formas de ayudar",
        description:
          "Páginas de noticias, agenda, galería, espacios para eventos, colaboración y contacto, con formularios que abren el correo del visitante como alternativa. También hay un área administrativa protegida con contraseña para mantener los contenidos.",
      },
    ],
    solution: [
      "El sitio reúne, en un solo lugar y con una misma identidad de colores, todo lo que cada visitante busca, con una estructura simple y recursos para quien necesita más contraste o texto más grande.",
      "En las pantallas de este caso, las fotos de personas se sustituyeron por imágenes neutras para proteger la privacidad de los alumnos.",
    ],
    images: [
      shot("home-por-objetivo.webp", "Página de inicio de NAPNE con el titular Ven a visitarnos y agenda una evaluación y los controles de accesibilidad arriba.", "Página de inicio."),
      shot("instituicao.webp", "Página Institución de NAPNE con el título Somos NAPNE, atajos internos y la misión de la entidad.", "Institución."),
      shot("atividades.webp", "Página Actividades de NAPNE, con el título Actividades para cada camino.", "Actividades."),
      shot("acessibilidade.webp", "Página de inicio de NAPNE en modo de alto contraste, con fondo negro y texto amarillo.", "Modo de alto contraste."),
      shot("colabore.webp", "Página Colabora de NAPNE con las formas de apoyar a la institución.", "Formas de colaborar."),
    ],
    seo: {
      title: "Caso NAPNE — Sitio institucional accesible",
      description:
        "Sitio institucional de NAPNE, en Santos (Brasil): información por objetivo, transparencia, actividades, formas de ayudar y accesibilidad.",
    },
  },
};
