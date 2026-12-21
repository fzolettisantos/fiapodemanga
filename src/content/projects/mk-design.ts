import type { Locale } from "@/i18n/config";
import type { ImageAsset, Project } from "@/types/content";

/**
 * Case MK Design — site e sistema de agendamento.
 * Texto baseado no código e nas telas reais do projeto. Sem métricas ou resultados:
 * adicione em `results` somente dados comprovados. A tela do painel do técnico usa dados de exemplo.
 */
const dir = "/images/projetos/mk-design";
const shot = (file: string, width: number, height: number, alt: string, caption: string): ImageAsset => ({
  src: `${dir}/${file}`,
  alt,
  caption,
  width,
  height,
});

const base = {
  slug: "mk-design",
  name: "Site e agendamento online",
  client: "MK Design",
  services: ["aplicativos-sistemas-plataformas", "criacao-de-sites"],
  cover: { src: `${dir}/capa.webp`, alt: "", width: 1600, height: 1568 },
  publishedAt: "2026-12-21",
  research: [],
  hypotheses: [],
  results: [],
  learnings: [],
};

const home = ["site-e-servicos.webp", 1176, 764] as const;
const service = ["servico-sob-orcamento.webp", 1176, 764] as const;
const wizard = ["agendamento-em-etapas.webp", 596, 765] as const;
const panel = ["painel-do-tecnico.webp", 1176, 764] as const;
const privacy = ["privacidade-lgpd.webp", 1176, 764] as const;
const im = (f: readonly [string, number, number], alt: string, caption: string) => shot(f[0], f[1], f[2], alt, caption);

export const mkDesign: Record<Locale, Project> = {
  pt: {
    ...base,
    segment: "Instalação de TVs e assistência técnica",
    scope: "Site e sistema de agendamento",
    summary:
      "Site e sistema de agendamento da MK Design: catálogo de serviços, pedido em etapas com horários reais, painel do técnico e privacidade (LGPD).",
    cover: {
      ...base.cover,
      alt: "Site da MK Design em um notebook, com a chamada Sua TV no lugar certo, e a tela de escolha de dia e hora do agendamento em um celular.",
    },
    context: [
      "A MK Design instala TVs e suportes (fixo, articulado, de teto e pedestal) e presta assistência técnica, com diagnóstico e conserto. O atendimento acontece na casa do cliente, então cada serviço depende de hora marcada e de deslocamento do técnico.",
      "Esta é uma obra em evolução: o site e o sistema já funcionam de ponta a ponta, e novas páginas e proteções continuam sendo desenvolvidas.",
    ],
    problem: [
      "Combinar serviço, horário e endereço por mensagens soltas gera idas e vindas, esquecimentos e o risco de duas pessoas serem marcadas para o mesmo horário. Do outro lado, o técnico precisa decidir o que aceita, avisar o cliente e reorganizar a agenda sem perder informação.",
    ],
    objective: [
      "Criar um site claro, que explique cada serviço sem inventar preços, e um sistema de agendamento que guarde o pedido, mostre só horários livres e dê ao técnico o controle da agenda.",
    ],
    processTitle: "O que foi desenvolvido",
    process: [
      {
        title: "Site e catálogo de serviços",
        description:
          "Um site direto, com a identidade da marca em amarelo-limão e preto, apresenta a instalação de TVs, os tipos de suporte e a assistência técnica. As páginas funcionam bem no celular, que é onde a maioria dos clientes chega.",
      },
      {
        title: "Serviços sob orçamento",
        description:
          "Cada serviço lista o que o cliente deve ter à mão (tamanho da TV, local, tipo de suporte, fotos opcionais) e deixa claro que o valor é informado na confirmação. Nenhum preço é inventado, e a solicitação fica registrada e depende de confirmação da equipe.",
      },
      {
        title: "Agendamento em etapas",
        description:
          "Um passo a passo guia o cliente por serviço, detalhes, local, dia e hora, e revisão, com barra de progresso e botão de voltar que preserva o que já foi preenchido. O calendário mostra só horários livres, reserva o escolhido por 10 minutos e impede, no banco de dados, que dois pedidos ocupem o mesmo horário. O pedido é gravado primeiro, recebe um protocolo e só então abre a mensagem pronta no WhatsApp.",
      },
      {
        title: "Painel do técnico",
        description:
          "Uma área protegida por senha reúne os pedidos em abas e cartões coloridos. O técnico confirma, recusa ou cancela, e usa mensagens prontas de WhatsApp; ao recusar ou cancelar, o cliente recebe um link para reagendar. Nos reparos, o técnico responde a uma avaliação com um convite individual de uso único, válido por 48 horas. Cada novo pedido gera um aviso no celular sem dados pessoais no texto.",
      },
      {
        title: "Privacidade e LGPD",
        description:
          "Uma política de privacidade explica quais dados são coletados, por quê e por quanto tempo. Os dados são validados no navegador e no servidor, e uma rotina diária apaga registros com mais de 12 meses.",
      },
    ],
    solution: [
      "O resultado é um fluxo em que o cliente escolhe o serviço e o horário sozinho, o técnico decide com todas as informações na mão e nada depende de anotações soltas.",
      "A tela do painel do técnico mostrada neste case é um protótipo com dados de exemplo.",
    ],
    images: [
      im(home, "Página inicial da MK Design com a chamada Sua TV no lugar certo, sem complicação, e cartões de serviços.", "Página inicial."),
      im(service, "Página do serviço Instalação de TV na parede, com a lista do que ter à mão ao solicitar e a indicação de valor sob orçamento.", "Serviço sob orçamento."),
      im(wizard, "Tela do agendamento no celular com os próximos dias, os horários livres da noite e a legenda de horários ocupados e de deslocamento do técnico.", "Escolha de dia e hora."),
      im(panel, "Painel do técnico com cartões de pedidos de exemplo e botões para confirmar ou recusar.", "Painel do técnico (dados de exemplo)."),
      im(privacy, "Página da política de privacidade da MK Design, com o responsável pelos dados e os dados coletados.", "Política de privacidade."),
    ],
    seo: {
      title: "Case MK Design — Site e agendamento",
      description:
        "Site e sistema de agendamento da MK Design: catálogo de serviços, pedido em etapas com horários livres, painel do técnico e privacidade LGPD.",
    },
  },
  en: {
    ...base,
    name: "Website and online booking",
    segment: "TV installation and technical support",
    scope: "Website and booking system",
    summary:
      "MK Design’s website and booking system: service catalog, step-by-step requests with real time slots, a technician panel and privacy (LGPD).",
    cover: {
      ...base.cover,
      alt: "MK Design’s website on a laptop, with the headline Your TV in the right place, and the booking screen for choosing a day and time on a phone.",
    },
    context: [
      "MK Design installs TVs and mounts (fixed, tilting, ceiling and stand) and provides technical support, with diagnosis and repair. Service happens at the customer’s home, so every job depends on a set time and on the technician travelling there.",
      "This is work in progress: the site and the system already run end to end, while new pages and safeguards are still being developed.",
    ],
    problem: [
      "Arranging service, time and address through scattered messages causes back and forth, forgotten details and the risk of two people being booked into the same slot. On the other side, the technician has to decide what to accept, tell the customer and rearrange the schedule without losing information.",
    ],
    objective: [
      "Build a clear website that explains each service without inventing prices, and a booking system that stores the request, shows only free time slots and gives the technician control of the schedule.",
    ],
    processTitle: "What was built",
    process: [
      {
        title: "Website and service catalog",
        description:
          "A straightforward site, in the brand’s lime yellow and black, presents TV installation, mount types and technical support. Pages work well on phones, where most customers arrive.",
      },
      {
        title: "Quote-based services",
        description:
          "Each service lists what the customer should have at hand (TV size, location, mount type, optional photos) and makes clear that the price is given on confirmation. No price is made up, and the request is recorded and subject to the team’s confirmation.",
      },
      {
        title: "Step-by-step booking",
        description:
          "A guided flow takes the customer through service, details, location, day and time, and review, with a progress bar and a back button that keeps what was already filled in. The calendar shows only free slots, holds the chosen one for 10 minutes and, at the database level, prevents two requests from taking the same slot. The request is saved first, gets a protocol number, and only then opens the ready-made WhatsApp message.",
      },
      {
        title: "Technician panel",
        description:
          "A password-protected area gathers requests in tabs and color-coded cards. The technician confirms, refuses or cancels, and uses ready-made WhatsApp messages; when refusing or cancelling, the customer gets a link to reschedule. For repairs, the technician answers an evaluation with an individual single-use invitation, valid for 48 hours. Each new request triggers a phone alert with no personal data in the text.",
      },
      {
        title: "Privacy and LGPD",
        description:
          "A privacy policy explains which data is collected, why and for how long. Data is validated in the browser and on the server, and a daily routine deletes records older than 12 months.",
      },
    ],
    solution: [
      "The result is a flow where customers choose the service and time on their own, the technician decides with all the information at hand, and nothing depends on loose notes.",
      "The technician panel screen shown in this case is a prototype with sample data.",
    ],
    images: [
      im(home, "MK Design’s home page with the headline Your TV in the right place, no hassle, and service cards.", "Home page."),
      im(service, "TV wall mounting service page, with the list of what to have at hand when requesting and the quote-based price note.", "Quote-based service."),
      im(wizard, "Booking screen on a phone with the next days, the free evening slots and the legend for busy slots and technician travel time.", "Choosing day and time."),
      im(panel, "Technician panel with sample request cards and buttons to confirm or refuse.", "Technician panel (sample data)."),
      im(privacy, "MK Design’s privacy policy page, with the data controller and the data collected.", "Privacy policy."),
    ],
    seo: {
      title: "MK Design case — Website and booking",
      description:
        "MK Design’s website and booking system: service catalog, step-by-step requests with free time slots, a technician panel and LGPD privacy.",
    },
  },
  es: {
    ...base,
    name: "Sitio y agendamiento en línea",
    segment: "Instalación de TV y asistencia técnica",
    scope: "Sitio y sistema de agendamiento",
    summary:
      "Sitio y sistema de agendamiento de MK Design: catálogo de servicios, pedido por etapas con horarios reales, panel del técnico y privacidad (LGPD).",
    cover: {
      ...base.cover,
      alt: "Sitio de MK Design en un portátil, con el titular Tu TV en el lugar correcto, y la pantalla de elección de día y hora del agendamiento en un celular.",
    },
    context: [
      "MK Design instala TVs y soportes (fijo, articulado, de techo y pedestal) y ofrece asistencia técnica, con diagnóstico y reparación. El servicio se presta en el domicilio del cliente, por lo que cada trabajo depende de una hora marcada y del desplazamiento del técnico.",
      "Es una obra en evolución: el sitio y el sistema ya funcionan de punta a punta, mientras se siguen desarrollando nuevas páginas y protecciones.",
    ],
    problem: [
      "Acordar servicio, horario y dirección con mensajes sueltos genera idas y vueltas, olvidos y el riesgo de que dos personas queden en el mismo horario. Del otro lado, el técnico debe decidir qué acepta, avisar al cliente y reorganizar la agenda sin perder información.",
    ],
    objective: [
      "Crear un sitio claro, que explique cada servicio sin inventar precios, y un sistema de agendamiento que guarde el pedido, muestre solo horarios libres y dé al técnico el control de la agenda.",
    ],
    processTitle: "Qué se desarrolló",
    process: [
      {
        title: "Sitio y catálogo de servicios",
        description:
          "Un sitio directo, con la identidad de la marca en amarillo limón y negro, presenta la instalación de TVs, los tipos de soporte y la asistencia técnica. Las páginas funcionan bien en el celular, donde llega la mayoría de los clientes.",
      },
      {
        title: "Servicios con presupuesto",
        description:
          "Cada servicio lista lo que el cliente debe tener a mano (tamaño del TV, lugar, tipo de soporte, fotos opcionales) y deja claro que el valor se informa en la confirmación. No se inventa ningún precio, y la solicitud queda registrada sujeta a la confirmación del equipo.",
      },
      {
        title: "Agendamiento por etapas",
        description:
          "Un paso a paso guía al cliente por servicio, detalles, lugar, día y hora, y revisión, con barra de progreso y un botón de volver que conserva lo ya completado. El calendario muestra solo horarios libres, reserva el elegido por 10 minutos e impide, en la base de datos, que dos pedidos ocupen el mismo horario. El pedido se guarda primero, recibe un protocolo y solo entonces abre el mensaje listo de WhatsApp.",
      },
      {
        title: "Panel del técnico",
        description:
          "Un área protegida con contraseña reúne los pedidos en pestañas y tarjetas de colores. El técnico confirma, rechaza o cancela, y usa mensajes listos de WhatsApp; al rechazar o cancelar, el cliente recibe un enlace para reagendar. En las reparaciones, el técnico responde a una evaluación con una invitación individual de un solo uso, válida por 48 horas. Cada pedido nuevo genera un aviso en el celular sin datos personales en el texto.",
      },
      {
        title: "Privacidad y LGPD",
        description:
          "Una política de privacidad explica qué datos se recogen, por qué y por cuánto tiempo. Los datos se validan en el navegador y en el servidor, y una rutina diaria elimina registros con más de 12 meses.",
      },
    ],
    solution: [
      "El resultado es un flujo en el que el cliente elige el servicio y el horario por sí mismo, el técnico decide con toda la información a mano y nada depende de notas sueltas.",
      "La pantalla del panel del técnico que se muestra en este caso es un prototipo con datos de ejemplo.",
    ],
    images: [
      im(home, "Página de inicio de MK Design con el titular Tu TV en el lugar correcto, sin complicaciones, y tarjetas de servicios.", "Página de inicio."),
      im(service, "Página del servicio de instalación de TV en la pared, con la lista de lo que se debe tener a mano y la indicación de valor con presupuesto.", "Servicio con presupuesto."),
      im(wizard, "Pantalla de agendamiento en el celular con los próximos días, los horarios libres de la noche y la leyenda de horarios ocupados y desplazamiento del técnico.", "Elección de día y hora."),
      im(panel, "Panel del técnico con tarjetas de pedidos de ejemplo y botones para confirmar o rechazar.", "Panel del técnico (datos de ejemplo)."),
      im(privacy, "Página de la política de privacidad de MK Design, con el responsable de los datos y los datos recogidos.", "Política de privacidad."),
    ],
    seo: {
      title: "Caso MK Design — Sitio y agendamiento",
      description:
        "Sitio y sistema de agendamiento de MK Design: catálogo de servicios, pedido por etapas con horarios libres, panel del técnico y privacidad LGPD.",
    },
  },
};
