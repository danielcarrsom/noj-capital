import type { TermsMeta, TermsSection } from "./terms-content";

export const TERMS_META_ES: TermsMeta = {
  effectiveDate: "20 de mayo de 2026",
  lastUpdated: "20 de mayo de 2026",
  version: "1.0 — Beta",
  sectionCount: 21,
  pageTitle: "NOJ CAPITAL — TÉRMINOS Y CONDICIONES",
  backLink: "← Volver",
  lastUpdatedLabel: "Última actualización:",
  effectiveDateLabel: "Fecha de vigencia:",
  versionLabel: "Versión:"
};

export const TERMS_SECTIONS_ES: TermsSection[] = [
  {
    number: 1,
    title: "ACEPTACIÓN DE LOS TÉRMINOS",
    paragraphs: [
      'Al acceder o utilizar la plataforma, el sitio web, la aplicación móvil o cualquier servicio relacionado de NOJ Capital (en conjunto, la "Plataforma"), usted ("Usuario", "usted" o "su") acepta quedar obligado por los presentes Términos y Condiciones ("Términos"), nuestra Política de Privacidad y cualquier término adicional aplicable a funciones específicas de la Plataforma. Si no está de acuerdo con estos Términos en su totalidad, deberá suspender de inmediato todo uso de la Plataforma.',
      'Estos Términos constituyen un acuerdo legalmente vinculante entre usted y NOJ Capital ("NOJ Capital", "nosotros" o "nuestro"). El uso continuado de la Plataforma después de cualquier modificación a estos Términos constituye su aceptación de los Términos revisados.'
    ]
  },
  {
    number: 2,
    title: "DIVULGACIÓN DE VERSIÓN BETA",
    subsections: [
      {
        id: "2.1",
        title: "Estado Beta.",
        paragraphs: [
          'La Plataforma se ofrece actualmente como versión beta ("Beta"). La Beta es una versión de acceso anticipado y prelanzamiento de la Plataforma que aún se encuentra en desarrollo, pruebas y aseguramiento de calidad.'
        ]
      },
      {
        id: "2.2",
        title: "Sin garantía de disponibilidad.",
        paragraphs: [
          "NOJ Capital no garantiza que la Beta esté disponible en momento alguno, que el acceso sea ininterrumpido ni que la Beta continúe o se ofrezca en cualquier forma después de concluir el periodo de pruebas beta."
        ]
      },
      {
        id: "2.3",
        title: "Cambios sin previo aviso.",
        paragraphs: [
          "Las funciones, la funcionalidad, los precios, las interfaces de usuario, las estructuras de datos y cualquier otro aspecto de la Plataforma pueden modificarse, suspenderse o discontinuarse en cualquier momento durante el periodo Beta sin previo aviso a los usuarios."
        ]
      },
      {
        id: "2.4",
        title: "Datos durante la Beta.",
        paragraphs: [
          "Los datos ingresados en la Plataforma durante el periodo Beta pueden eliminarse, restablecerse o migrarse a discreción exclusiva de NOJ Capital. NOJ Capital recomienda encarecidamente mantener copias independientes de todos los documentos, información y datos enviados a la Plataforma."
        ]
      },
      {
        id: "2.5",
        title: "Sin compensación.",
        paragraphs: [
          "El acceso a la Beta se proporciona a discreción de NOJ Capital. Los usuarios no tienen derecho a compensación, reembolso ni acceso continuado por el solo hecho de participar en la Beta."
        ]
      },
      {
        id: "2.6",
        title: "Comentarios y retroalimentación.",
        paragraphs: [
          "Al utilizar la Beta, usted otorga a NOJ Capital una licencia perpetua, irrevocable, libre de regalías y de alcance mundial para usar, reproducir, modificar e incorporar cualquier comentario, sugerencia o idea que proporcione respecto de la Plataforma, sin obligación de compensación ni atribución a su favor."
        ]
      }
    ]
  },
  {
    number: 3,
    title: "ELEGIBILIDAD",
    subsections: [
      {
        id: "3.1",
        title: "Requisito de edad.",
        paragraphs: ["Debe tener al menos 18 años de edad para acceder o utilizar la Plataforma."]
      },
      {
        id: "3.2",
        title: "Capacidad legal.",
        paragraphs: [
          "Usted declara y garantiza que tiene capacidad legal para celebrar un acuerdo vinculante y que no está impedido de hacerlo conforme a la legislación aplicable."
        ]
      },
      {
        id: "3.3",
        title: "Restricciones geográficas.",
        paragraphs: [
          "La Plataforma está dirigida principalmente a fundadores, emprendedores e inversionistas que operan en o se enfocan en América Latina. NOJ Capital no declara que la Plataforma sea apropiada o esté disponible en todas las jurisdicciones. Usted es responsable del cumplimiento de las leyes y regulaciones locales aplicables a su uso de la Plataforma."
        ]
      },
      {
        id: "3.4",
        title: "Uso en representación de una entidad.",
        paragraphs: [
          'Si accede a la Plataforma en nombre de una empresa, organización u otra persona moral, declara y garantiza que tiene facultades para obligar a dicha entidad a estos Términos, y toda referencia a "usted" aplicará tanto a usted en lo individual como a dicha entidad.'
        ]
      }
    ]
  },
  {
    number: 4,
    title: "DESCRIPCIÓN DE LA PLATAFORMA Y NATURALEZA DE LOS SERVICIOS",
    subsections: [
      {
        id: "4.1",
        title: "Descripción general.",
        paragraphs: [
          'NOJ Capital es una plataforma de tecnología financiera que proporciona herramientas y servicios para ayudar a emprendedores y fundadores a preparar documentación, obtener evaluaciones de preparación y acceder a un marketplace de inversionistas (en conjunto, los "Servicios").'
        ]
      },
      {
        id: "4.2",
        title: "No somos una institución financiera.",
        paragraphs: [
          "NOJ Capital no es un banco, casa de bolsa, asesor de inversiones, asesor financiero, contador, abogado ni ningún otro profesional financiero o legal regulado. La Plataforma no presta servicios bancarios, no acepta depósitos, no custodia fondos, no ejecuta transacciones ni presta servicios financieros regulados de ningún tipo."
        ]
      },
      {
        id: "4.3",
        title: "No somos un mercado de valores.",
        paragraphs: [
          "La Plataforma no es una bolsa de valores, un sistema alternativo de negociación ni un marketplace regulado. No se ejecutan operaciones con valores a través de la Plataforma."
        ]
      },
      {
        id: "4.4",
        title: "Solo con fines informativos.",
        paragraphs: [
          "Todo contenido, puntajes, reportes, análisis, calificaciones, documentos e información generada por o disponible a través de la Plataforma se proporciona únicamente con fines informativos y de organización."
        ]
      }
    ]
  },
  {
    number: 5,
    title: "NOJ SCORE — TÉRMINOS ESPECÍFICOS",
    subsections: [
      {
        id: "5.1",
        title: "Naturaleza del NOJ Score.",
        paragraphs: [
          'El NOJ Readiness Score ("NOJ Score") es una métrica propietaria generada por los sistemas de inteligencia artificial de NOJ Capital. El NOJ Score tiene como único propósito servir como herramienta de evaluación organizacional y de preparación.'
        ]
      },
      {
        id: "5.2",
        title: "No constituye asesoría de inversión.",
        paragraphs: [
          "El NOJ Score no constituye asesoría de inversión, recomendación para invertir o no invertir en ninguna empresa, respaldo de empresa o fundador, garantía de preparación para inversión ni predicción de desempeño o éxito futuro."
        ]
      },
      {
        id: "5.3",
        title: "Limitaciones.",
        paragraphs: [
          "El NOJ Score se basa únicamente en la información proporcionada por los usuarios y en la integridad de la documentación enviada a la Plataforma. NOJ Capital no audita, verifica ni autentica de manera independiente la exactitud de la información subyacente utilizada para generar el NOJ Score."
        ]
      },
      {
        id: "5.4",
        title: "Sin dependencia.",
        paragraphs: [
          "Ni fundadores ni inversionistas deben basarse únicamente en el NOJ Score para tomar decisiones de inversión, financiamiento, operación o estrategia. NOJ Capital rechaza expresamente cualquier responsabilidad por decisiones tomadas con base en el NOJ Score."
        ]
      },
      {
        id: "5.5",
        title: "Variabilidad.",
        paragraphs: [
          "El NOJ Score puede cambiar con base en actualizaciones de datos subyacentes, cambios en la metodología de calificación de NOJ Capital o nueva evaluación de documentos e información. Puntajes anteriores no son indicativos de puntajes actuales o futuros."
        ]
      },
      {
        id: "5.6",
        title: "Limitaciones de la inteligencia artificial.",
        paragraphs: [
          "El NOJ Score se genera mediante tecnologías de inteligencia artificial y aprendizaje automático que pueden producir resultados inexactos, incompletos o sesgados. NOJ Capital no garantiza la exactitud, confiabilidad ni integridad del contenido generado por IA."
        ]
      }
    ]
  },
  {
    number: 6,
    title: "NO ES ASESORÍA DE INVERSIÓN",
    subsections: [
      {
        id: "6.1",
        title: "Descargo expreso.",
        paragraphs: [
          "Nada en la Plataforma, incluidos, sin limitar, el NOJ Score, reportes de verificación, resúmenes de inversión, listados del marketplace, contenido de la biblioteca FINPREP, análisis generados por IA, resultados de emparejamiento con inversionistas o cualquier comunicación de NOJ Capital, constituye asesoría de inversión, asesoría financiera, asesoría legal, asesoría fiscal ni ninguna otra forma de asesoría profesional regulada por autoridad gubernamental o regulatoria."
        ]
      },
      {
        id: "6.2",
        title: "Sin relación fiduciaria.",
        paragraphs: [
          "El uso de la Plataforma no crea relación fiduciaria, de asesoría ni profesional entre usted y NOJ Capital."
        ]
      },
      {
        id: "6.3",
        title: "Asesoría profesional independiente.",
        paragraphs: [
          "Se le recomienda encarecidamente consultar con profesionales legal, financiero, fiscal y de inversión calificados y con licencia antes de tomar cualquier decisión de inversión, celebrar cualquier acuerdo de financiamiento o basarse en información proporcionada a través de la Plataforma."
        ]
      },
      {
        id: "6.4",
        title: "Responsabilidad del inversionista.",
        paragraphs: [
          "Los inversionistas que utilizan la Plataforma son los únicos responsables de realizar su propia diligencia debida e independiente sobre cualquier empresa, fundador u oportunidad de inversión identificada a través de la Plataforma. NOJ Capital no garantiza la exactitud, integridad ni confiabilidad de la información proporcionada por fundadores a través de la Plataforma."
        ]
      },
      {
        id: "6.5",
        title: "Responsabilidad del fundador.",
        paragraphs: [
          "Los fundadores que utilizan la Plataforma son los únicos responsables de la exactitud, integridad y legalidad de toda la información y documentos que envían. Los procesos de revisión y verificación de NOJ Capital no constituyen revisión legal, contable ni de cumplimiento regulatorio."
        ]
      }
    ]
  },
  {
    number: 7,
    title: "CUENTAS DE USUARIO",
    subsections: [
      {
        id: "7.1",
        title: "Creación de cuenta.",
        paragraphs: [
          "Debe crear una cuenta para acceder a ciertas funciones de la Plataforma. Usted acepta proporcionar información veraz, actual y completa durante el registro y mantener la exactitud de dicha información durante todo su uso de la Plataforma."
        ]
      },
      {
        id: "7.2",
        title: "Seguridad de la cuenta.",
        paragraphs: [
          "Usted es el único responsable de mantener la confidencialidad de sus credenciales y de todas las actividades que ocurran bajo su cuenta. Acepta notificar de inmediato a NOJ Capital, mediante los datos de contacto publicados en la Plataforma, al tener conocimiento de cualquier uso no autorizado de su cuenta o de cualquier otra violación de seguridad."
        ]
      },
      {
        id: "7.3",
        title: "Una cuenta por usuario.",
        paragraphs: [
          "No puede crear ni mantener más de una cuenta. Las cuentas no son transferibles y no pueden venderse, cederse ni transferirse a terceros."
        ]
      },
      {
        id: "7.4",
        title: "Suspensión y terminación de cuenta.",
        paragraphs: [
          "NOJ Capital se reserva el derecho de suspender, restringir o terminar su cuenta en cualquier momento, con o sin previo aviso, por cualquier motivo, incluidos, sin limitar, el incumplimiento de estos Términos, actividad fraudulenta presunta o inactividad."
        ]
      }
    ]
  },
  {
    number: 8,
    title: "SISTEMA DE MENSAJERÍA Y COMUNICACIONES",
    subsections: [
      {
        id: "8.1",
        title: "Mensajería en la Plataforma.",
        paragraphs: [
          'NOJ Capital proporciona un sistema de mensajería integrado ("Sistema de Mensajería") que permite a los usuarios registrados comunicarse entre sí, incluyendo fundadores, inversionistas y otros participantes de la Plataforma. El uso del Sistema de Mensajería está sujeto a estos Términos y a todas las leyes y regulaciones aplicables.'
        ]
      },
      {
        id: "8.2",
        title: "Naturaleza de las Comunicaciones.",
        paragraphs: [
          "Todos los mensajes enviados a través del Sistema de Mensajería son comunicaciones privadas entre usuarios registrados. NOJ Capital no respalda, verifica ni asume responsabilidad por el contenido de ningún mensaje enviado a través del Sistema de Mensajería. Los mensajes no constituyen asesoría de inversión, asesoría financiera ni ningún otro tipo de asesoría profesional."
        ]
      },
      {
        id: "8.3",
        title: "Restricciones de Mensajes en Frío.",
        paragraphs: [
          "Para proteger a los usuarios de comunicaciones no solicitadas, NOJ Capital implementa un sistema de solicitud de conexión para ciertas interacciones:",
          "(a) Los fundadores que inicien contacto con inversionistas con quienes no hayan tenido una coincidencia previa podrán enviar un (1) mensaje introductorio. El inversionista receptor deberá aprobar la solicitud de conexión antes de que puedan intercambiarse más mensajes.",
          "(b) Los inversionistas que inicien contacto con fundadores podrán hacerlo libremente sin requerir aprobación previa.",
          "(c) Los usuarios del mismo rol (fundador a fundador o inversionista a inversionista) podrán enviarse mensajes libremente sin restricciones de conexión.",
          "(d) NOJ Capital se reserva el derecho de imponer límites adicionales, incluyendo un máximo de diez (10) solicitudes de conexión en frío por usuario por día, para prevenir el abuso del Sistema de Mensajería."
        ]
      },
      {
        id: "8.4",
        title: "Mensajería Grupal.",
        paragraphs: [
          "Los usuarios podrán crear conversaciones grupales dentro del Sistema de Mensajería. Al crear o unirse a una conversación grupal, usted acepta que:",
          "(a) Todos los miembros del grupo pueden ver todos los mensajes enviados dentro del grupo;",
          "(b) El creador del grupo es responsable de garantizar que todos los miembros agregados hayan dado su consentimiento para participar;",
          "(c) Las conversaciones grupales están sujetas a las mismas restricciones de contenido aplicables a todas las comunicaciones de la Plataforma;",
          "(d) NOJ Capital podrá eliminar conversaciones grupales o miembros que violen estos Términos sin previo aviso."
        ]
      },
      {
        id: "8.5",
        title: "Conducta Prohibida en la Mensajería.",
        paragraphs: [
          "Usted acepta no utilizar el Sistema de Mensajería para:",
          "(a) Enviar comunicaciones comerciales no solicitadas, spam o cualquier forma de mensajería masiva;",
          "(b) Acosar, amenazar, intimidar, difamar o abusar de cualquier otro usuario;",
          "(c) Solicitar información financiera personal, contraseñas o datos personales sensibles de cualquier otro usuario;",
          "(d) Suplantar la identidad de cualquier persona o entidad o tergiversar su identidad, afiliación o credenciales de inversión;",
          "(e) Transmitir ofertas de inversión fraudulentas, solicitudes de valores o representaciones que violen las leyes de valores aplicables;",
          "(f) Compartir, distribuir o transmitir contenido ilegal, difamatorio, obsceno o de cualquier otra forma objetable;",
          "(g) Coordinar o facilitar cualquier transacción, inversión o acuerdo financiero fuera de la Plataforma de manera diseñada para eludir los Términos de NOJ Capital o evadir los requisitos regulatorios aplicables;",
          "(h) Utilizar herramientas automatizadas, bots o scripts para enviar mensajes o interactuar con otros usuarios a través del Sistema de Mensajería;",
          "(i) Intentar extraer, rastrear o recopilar información de contacto, datos personales o cualquier otra información perteneciente a otros usuarios."
        ]
      },
      {
        id: "8.6",
        title: "Sin Garantía de Entrega o Almacenamiento.",
        paragraphs: [
          "NOJ Capital no garantiza la entrega, el almacenamiento ni la disponibilidad de ningún mensaje enviado a través del Sistema de Mensajería. Los mensajes podrán estar sujetos a eliminación en cualquier momento, particularmente durante el período Beta. Usted es el único responsable de mantener registros de cualquier comunicación importante realizada a través del Sistema de Mensajería."
        ]
      },
      {
        id: "8.7",
        title: "Retención y Eliminación de Mensajes.",
        paragraphs: [
          "NOJ Capital se reserva el derecho de retener mensajes por un período razonable por razones legales, regulatorias, de cumplimiento y de seguridad de la plataforma, incluso después de que un usuario elimine su cuenta o un hilo de conversación. Al terminar la cuenta, sus mensajes podrán permanecer visibles para otros participantes en la conversación hasta que dichos participantes también eliminen la conversación."
        ]
      },
      {
        id: "8.8",
        title: "Monitoreo y Seguridad.",
        paragraphs: [
          "NOJ Capital no monitorea proactivamente el contenido de los mensajes privados enviados a través del Sistema de Mensajería. Sin embargo, NOJ Capital se reserva el derecho de revisar, acceder y divulgar el contenido de los mensajes cuando sea razonablemente necesario para:",
          "(a) Cumplir con la ley aplicable, regulaciones o procesos legales válidos;",
          "(b) Investigar posibles violaciones de estos Términos o de la ley aplicable;",
          "(c) Proteger los derechos, la propiedad o la seguridad de NOJ Capital, sus usuarios o el público;",
          "(d) Responder a reportes de contenido abusivo, dañino o ilegal presentados por usuarios."
        ]
      },
      {
        id: "8.9",
        title: "Reporte de Abuso.",
        paragraphs: [
          "Si recibe un mensaje que considera que viola estos Términos, puede reportarlo a NOJ Capital en la información de contacto proporcionada en la Sección 21 de estos Términos. NOJ Capital revisará el contenido reportado y tomará las medidas apropiadas, que pueden incluir advertencia, suspensión o terminación de la cuenta del usuario infractor."
        ]
      },
      {
        id: "8.10",
        title: "Solicitudes de Inversión.",
        paragraphs: [
          "El Sistema de Mensajería de NOJ Capital no es una bolsa de valores registrada, agente de bolsa ni plataforma de inversión. Cualquier discusión sobre posibles inversiones, oportunidades de financiamiento o acuerdos financieros que tenga lugar a través del Sistema de Mensajería es exclusivamente entre los usuarios participantes. NOJ Capital no es parte de dichas discusiones y expresamente rechaza cualquier responsabilidad derivada de decisiones de inversión tomadas o influenciadas por comunicaciones realizadas a través del Sistema de Mensajería."
        ]
      },
      {
        id: "8.11",
        title: "Sistema de Aprobación y Coincidencia.",
        paragraphs: [
          "Las funciones de aprobación de conexión y coincidencia del Sistema de Mensajería se proporcionan únicamente como una herramienta de experiencia de usuario. La aprobación de una solicitud de conexión por parte de un inversionista no constituye un respaldo del fundador, su empresa ni ninguna oportunidad de inversión. Una coincidencia en el mercado no constituye una recomendación, garantía ni representación por parte de NOJ Capital sobre la idoneidad de ninguna relación de inversión o comercial."
        ]
      },
      {
        id: "8.12",
        title: "Comunicaciones con Terceros.",
        paragraphs: [
          "Las comunicaciones iniciadas a través del Sistema de Mensajería que continúen fuera de la Plataforma (incluyendo, entre otros, correo electrónico, teléfono, videollamadas o reuniones presenciales) están fuera del control de NOJ Capital y no están sujetas a estos Términos. NOJ Capital expresamente rechaza cualquier responsabilidad por comunicaciones, representaciones, acuerdos o transacciones que ocurran fuera de la Plataforma."
        ]
      }
    ]
  },
  {
    number: 9,
    title: "OBLIGACIONES DEL USUARIO Y CONDUCTA PROHIBIDA",
    subsections: [
      {
        id: "9.1",
        title: "Información veraz.",
        paragraphs: [
          "Usted acepta proporcionar únicamente información veraz, exacta y completa a la Plataforma. Queda estrictamente prohibido enviar información falsa, engañosa, fabricada o fraudulenta."
        ]
      },
      {
        id: "9.2",
        title: "Actividades prohibidas.",
        paragraphs: [
          "Usted acepta no:",
          "(a) Utilizar la Plataforma para fines ilícitos o en violación de cualquier ley o regulación aplicable;",
          "(b) Enviar documentos, estados financieros o información falsos, fraudulentos o engañosos;",
          "(c) Suplantar a cualquier persona o entidad, o tergiversar su identidad, afiliación o facultades;",
          "(d) Intentar manipular, aplicar ingeniería inversa, descompilar, desensamblar o eludir cualquier aspecto de la Plataforma;",
          "(e) Utilizar herramientas automatizadas, bots, scrapers u otros medios para acceder o extraer datos de la Plataforma sin autorización previa por escrito de NOJ Capital;",
          "(f) Transmitir código malicioso, virus o contenido dañino a través de la Plataforma;",
          "(g) Violar derechos de propiedad intelectual de NOJ Capital o de terceros;",
          "(h) Utilizar la Plataforma para solicitar, defraudar o perjudicar a cualquier otro usuario;",
          "(i) Realizar conducta que interfiera o altere la integridad, el desempeño o la seguridad de la Plataforma;",
          "(j) Utilizar la Plataforma para hacer declaraciones engañosas a inversionistas, reguladores o terceros;",
          "(k) Acceder o intentar acceder a la cuenta o datos de otro usuario sin autorización."
        ]
      },
      {
        id: "9.3",
        title: "Cumplimiento de leyes.",
        paragraphs: [
          "Usted es el único responsable del cumplimiento de todas las leyes y regulaciones aplicables en relación con su uso de la Plataforma, incluidas, sin limitar, leyes de valores, contra lavado de dinero, protección de datos y defensa del consumidor."
        ]
      }
    ]
  },
  {
    number: 10,
    title: "DOCUMENTOS Y DATOS",
    subsections: [
      {
        id: "10.1",
        title: "Contenido enviado por el usuario.",
        paragraphs: [
          'Usted conserva la titularidad de todos los documentos, datos y contenido que envíe a la Plataforma ("Contenido del Usuario"). Al enviar Contenido del Usuario, otorga a NOJ Capital una licencia limitada, no exclusiva y libre de regalías para almacenar, procesar, mostrar y utilizar su Contenido del Usuario únicamente para prestar los Servicios.'
        ]
      },
      {
        id: "10.2",
        title: "Exactitud del Contenido del Usuario.",
        paragraphs: [
          "Usted declara y garantiza que todo Contenido del Usuario que envíe es exacto, completo y no viola ley, regulación ni derecho de terceros aplicable."
        ]
      },
      {
        id: "10.3",
        title: "Almacenamiento de documentos.",
        paragraphs: [
          "NOJ Capital utiliza infraestructura en la nube de terceros para almacenar Contenido del Usuario. Si bien implementa medidas de seguridad comercialmente razonables, no puede garantizar seguridad absoluta de los datos almacenados en su Plataforma."
        ]
      },
      {
        id: "10.4",
        title: "Retención de datos.",
        paragraphs: [
          "NOJ Capital se reserva el derecho de eliminar Contenido del Usuario en cualquier momento, particularmente durante el periodo Beta. Usted es el único responsable de mantener copias de respaldo de todos los documentos y datos enviados a la Plataforma."
        ]
      },
      {
        id: "10.5",
        title: "Datos agregados.",
        paragraphs: [
          "NOJ Capital puede utilizar datos anonimizados, agregados y desidentificados derivados del uso de la Plataforma para investigación, analítica, mejora de producto y referencias comparativas."
        ]
      }
    ]
  },
  {
    number: 11,
    title: "PROPIEDAD INTELECTUAL",
    subsections: [
      {
        id: "11.1",
        title: "Titularidad de NOJ Capital.",
        paragraphs: [
          "Todos los derechos de propiedad intelectual sobre la Plataforma, incluidos, sin limitar, la metodología del NOJ Score, algoritmos de calificación, software, diseño, marcas, nombres comerciales, logotipos, textos, gráficos y demás contenido creado por NOJ Capital, son y seguirán siendo propiedad exclusiva de NOJ Capital."
        ]
      },
      {
        id: "11.2",
        title: "Licencia limitada.",
        paragraphs: [
          "NOJ Capital le otorga una licencia limitada, no exclusiva, intransferible y revocable para acceder y utilizar la Plataforma únicamente para sus fines personales o internos de negocio conforme a estos Términos."
        ]
      },
      {
        id: "11.3",
        title: "Restricciones.",
        paragraphs: [
          "No puede copiar, modificar, distribuir, vender, sublicenciar, aplicar ingeniería inversa ni crear obras derivadas basadas en cualquier parte de la Plataforma sin consentimiento previo por escrito de NOJ Capital."
        ]
      },
      {
        id: "11.4",
        title: "Contenido de terceros.",
        paragraphs: [
          "La biblioteca FINPREP y otras secciones de la Plataforma pueden contener enlaces o contenido de terceros. NOJ Capital no reclama titularidad sobre contenido de terceros y no hace declaración respecto de su exactitud, legalidad o idoneidad."
        ]
      }
    ]
  },
  {
    number: 12,
    title: "PRIVACIDAD Y PROTECCIÓN DE DATOS",
    subsections: [
      {
        id: "12.1",
        title: "Política de Privacidad.",
        paragraphs: [
          "Su uso de la Plataforma está sujeto a la Política de Privacidad de NOJ Capital, la cual se incorpora a estos Términos por referencia."
        ]
      },
      {
        id: "12.2",
        title: "Tratamiento de datos.",
        paragraphs: [
          "Al utilizar la Plataforma, usted consiente la recopilación, el tratamiento, el almacenamiento y el uso de sus datos personales conforme se describe en la Política de Privacidad."
        ]
      },
      {
        id: "12.3",
        title: "Servicios de terceros.",
        paragraphs: [
          "La Plataforma utiliza proveedores de servicios de terceros, incluidos, sin limitar, Supabase para base de datos y autenticación, Stripe para procesamiento de pagos y Vercel para hospedaje. Su uso de la Plataforma está sujeto a los términos y políticas de privacidad aplicables de dichos proveedores."
        ]
      },
      {
        id: "12.4",
        title: "Ubicación de los datos.",
        paragraphs: [
          "Sus datos pueden almacenarse y procesarse en servidores ubicados en los Estados Unidos de América u otras jurisdicciones. Al utilizar la Plataforma, usted consiente la transferencia de sus datos a dichas jurisdicciones."
        ]
      }
    ]
  },
  {
    number: 13,
    title: "PAGOS Y SUSCRIPCIONES",
    subsections: [
      {
        id: "13.1",
        title: "Planes de pago.",
        paragraphs: [
          "Ciertas funciones de la Plataforma están disponibles únicamente para usuarios que adquieran un plan de suscripción de pago. Las cuotas de suscripción se cobran por adelantado de forma recurrente mensual."
        ]
      },
      {
        id: "13.2",
        title: "Procesamiento de pagos.",
        paragraphs: [
          "Todos los pagos se procesan a través de Stripe. Al proporcionar información de pago, usted acepta los términos de servicio de Stripe y autoriza a NOJ Capital a cargar su método de pago por las cuotas de suscripción aplicables."
        ]
      },
      {
        id: "13.3",
        title: "Sin reembolsos.",
        paragraphs: [
          "Todas las cuotas de suscripción son no reembolsables, salvo lo exigido por la legislación aplicable. La cancelación de una suscripción no le da derecho a reembolso de cuotas ya pagadas."
        ]
      },
      {
        id: "13.4",
        title: "Cambios de precio.",
        paragraphs: [
          "NOJ Capital se reserva el derecho de modificar los precios de suscripción en cualquier momento. Los cambios de precio se comunicarán a suscriptores existentes con aviso razonable por anticipado."
        ]
      },
      {
        id: "13.5",
        title: "Precios Beta.",
        paragraphs: [
          "Los precios ofrecidos durante el periodo Beta están sujetos a cambio cuando la Plataforma salga de Beta. El uso continuado de la Plataforma después de un cambio de precio constituye aceptación de los nuevos precios."
        ]
      },
      {
        id: "13.6",
        title: "Impuestos.",
        paragraphs: [
          "Usted es responsable de todos los impuestos, derechos y cargos aplicables derivados de su uso de la Plataforma."
        ]
      }
    ]
  },
  {
    number: 14,
    title: "DESCARGOS DE RESPONSABILIDAD Y LIMITACIÓN DE RESPONSABILIDAD",
    allCaps: true,
    subsections: [
      {
        id: "14.1",
        title: "Base \"tal cual\".",
        paragraphs: [
          'LA PLATAFORMA Y TODOS LOS SERVICIOS SE PROPORCIONAN "TAL CUAL" Y "SEGÚN DISPONIBILIDAD", SIN GARANTÍAS DE NINGÚN TIPO, EXPRESAS O IMPLÍCITAS, INCLUIDAS, SIN LIMITAR, GARANTÍAS DE COMERCIABILIDAD, IDONEIDAD PARA UN FIN PARTICULAR, NO INFRACCIÓN, EXACTITUD, INTEGRIDAD O CONFIABILIDAD.'
        ]
      },
      {
        id: "14.2",
        title: "Sin garantía de resultados.",
        paragraphs: [
          "NOJ CAPITAL NO GARANTIZA QUE EL USO DE LA PLATAFORMA RESULTARÁ EN INVERSIÓN, FINANCIAMIENTO, ÉXITO EMPRESARIAL NI NINGÚN RESULTADO EN PARTICULAR. EL DESEMPEÑO PASADO DE CUALQUIER EMPRESA O PUNTAJE EN LA PLATAFORMA NO ES INDICATIVO DE RESULTADOS FUTUROS."
        ]
      },
      {
        id: "14.3",
        title: "Limitación de responsabilidad.",
        paragraphs: [
          "EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEGISLACIÓN APLICABLE, NOJ CAPITAL Y SUS DIRECTORES, FUNCIONARIOS, EMPLEADOS, AGENTES, AFILIADAS Y LICENCIATARIOS NO SERÁN RESPONSABLES POR DAÑOS INDIRECTOS, INCIDENTALES, ESPECIALES, CONSECUENCIALES, PUNITIVOS O EJEMPLARES, INCLUIDOS, SIN LIMITAR, PÉRDIDA DE UTILIDADES, INGRESOS, DATOS, FONDO DE COMERCIO U OPORTUNIDADES DE NEGOCIO, DERIVADOS DE O EN RELACIÓN CON SU USO O IMPOSIBILIDAD DE USO DE LA PLATAFORMA, AUN CUANDO NOJ CAPITAL HAYA SIDO ADVERTIDA DE LA POSIBILIDAD DE DICHOS DAÑOS."
        ]
      },
      {
        id: "14.4",
        title: "Tope de responsabilidad.",
        paragraphs: [
          "EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEGISLACIÓN APLICABLE, LA RESPONSABILIDAD TOTAL Y AGREGADA DE NOJ CAPITAL HACIA USTED POR CUALQUIER RECLAMACIÓN DERIVADA DE O RELACIONADA CON ESTOS TÉRMINOS O SU USO DE LA PLATAFORMA NO EXCEDERÁ EL MAYOR DE: (A) EL TOTAL DE CUOTAS PAGADAS POR USTED A NOJ CAPITAL EN LOS DOCE MESES ANTERIORES A LA RECLAMACIÓN, O (B) CIEN DÓLARES ESTADOUNIDENSES (USD $100)."
        ]
      },
      {
        id: "14.5",
        title: "Base esencial del acuerdo.",
        paragraphs: [
          "USTED RECONOCE QUE LAS LIMITACIONES DE RESPONSABILIDAD ESTABLECIDAS EN ESTA SECCIÓN SON UN ELEMENTO FUNDAMENTAL DE LA BASE DEL ACUERDO ENTRE USTED Y NOJ CAPITAL, Y QUE NOJ CAPITAL NO PROPORCIONARÍA LA PLATAFORMA SIN DICHAS LIMITACIONES."
        ]
      }
    ]
  },
  {
    number: 15,
    title: "INDEMNIZACIÓN",
    paragraphs: [
      "Usted acepta indemnizar, defender y mantener en paz y a salvo a NOJ Capital y a sus directores, funcionarios, empleados, agentes, afiliadas y licenciatarios frente a cualquier reclamación, daño, pérdida, responsabilidad, costo y gasto (incluidos honorarios razonables de abogados) derivados de o relacionados con: (a) su uso o imposibilidad de uso de la Plataforma; (b) su incumplimiento de estos Términos; (c) su violación de ley o regulación aplicable; (d) cualquier Contenido del Usuario que envíe a la Plataforma; (e) cualquier tergiversación hecha por usted a terceros a través de o en relación con la Plataforma; o (f) su violación de derechos de terceros."
    ]
  },
  {
    number: 16,
    title: "ENLACES Y CONTENIDO DE TERCEROS",
    paragraphs: [
      "La Plataforma puede contener enlaces a sitios web, recursos y servicios de terceros, incluida la biblioteca FINPREP. Dichos enlaces se proporcionan únicamente con fines informativos. NOJ Capital no respalda, controla ni asume responsabilidad por el contenido, la exactitud, la legalidad ni las prácticas de sitios o recursos de terceros. Su acceso y uso de sitios de terceros es bajo su propio riesgo y sujeto a los términos y condiciones de dichos sitios."
    ]
  },
  {
    number: 17,
    title: "RESOLUCIÓN DE CONTROVERSIAS Y LEY APLICABLE",
    subsections: [
      {
        id: "17.1",
        title: "Ley aplicable.",
        paragraphs: [
          "Estos Términos se regirán e interpretarán conforme a las leyes de los Estados Unidos Mexicanos y, en su caso, las leyes del Estado de Nueva York, Estados Unidos de América, sin considerar principios de conflicto de leyes."
        ]
      },
      {
        id: "17.2",
        title: "Resolución informal.",
        paragraphs: [
          "Antes de iniciar procedimiento legal formal, usted acepta intentar resolver cualquier controversia de manera informal contactando por escrito a NOJ Capital y permitiendo treinta (30) días para una respuesta."
        ]
      },
      {
        id: "17.3",
        title: "Arbitraje.",
        paragraphs: [
          "Toda controversia, disputa o reclamación derivada de o relacionada con estos Términos o la Plataforma que no pueda resolverse de manera informal se someterá a arbitraje vinculante conforme a las reglas de la American Arbitration Association (AAA) u otro organismo de arbitraje acordado por las partes."
        ]
      },
      {
        id: "17.4",
        title: "Renuncia a acción colectiva.",
        paragraphs: [
          "EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEGISLACIÓN APLICABLE, USTED RENUNCIA A CUALQUIER DERECHO A PARTICIPAR EN DEMANDA COLECTIVA O ARBITRAJE COLECTIVO CONTRA NOJ CAPITAL."
        ]
      },
      {
        id: "17.5",
        title: "Jurisdicción.",
        paragraphs: [
          "Para asuntos no sujetos a arbitraje, usted consiente la jurisdicción exclusiva de los tribunales ubicados en Nueva York, Nueva York, Estados Unidos de América."
        ]
      }
    ]
  },
  {
    number: 18,
    title: "MODIFICACIONES A LOS TÉRMINOS",
    paragraphs: [
      'NOJ Capital se reserva el derecho de modificar estos Términos en cualquier momento a su entera discreción. Cuando realicemos cambios materiales, actualizaremos la fecha de "Última actualización" al inicio de estos Términos y, cuando corresponda, le notificaremos por correo electrónico o mediante aviso destacado en la Plataforma. El uso continuado de la Plataforma después de la fecha de vigencia de cualquier modificación constituye su aceptación de los Términos revisados. Si no está de acuerdo con los Términos modificados, deberá suspender de inmediato su uso de la Plataforma.'
    ]
  },
  {
    number: 19,
    title: "TERMINACIÓN",
    subsections: [
      {
        id: "19.1",
        title: "Terminación por el usuario.",
        paragraphs: [
          "Usted puede terminar su cuenta en cualquier momento contactando a NOJ Capital o utilizando la función de eliminación de cuenta disponible en la Plataforma."
        ]
      },
      {
        id: "19.2",
        title: "Terminación por NOJ Capital.",
        paragraphs: [
          "NOJ Capital puede suspender o terminar su acceso a la Plataforma en cualquier momento, con o sin causa, con o sin previo aviso. Tras la terminación, su derecho de uso de la Plataforma cesará de inmediato."
        ]
      },
      {
        id: "19.3",
        title: "Efectos de la terminación.",
        paragraphs: [
          "Tras la terminación, subsistirán todas las disposiciones de estos Términos que por su naturaleza deban subsistir, incluidas, sin limitar, las Secciones 5, 6, 11, 14, 15 y 17."
        ]
      }
    ]
  },
  {
    number: 20,
    title: "DISPOSICIONES GENERALES",
    subsections: [
      {
        id: "20.1",
        title: "Acuerdo completo.",
        paragraphs: [
          "Estos Términos, junto con la Política de Privacidad y cualquier otro acuerdo expresamente incorporado por referencia, constituyen el acuerdo completo entre usted y NOJ Capital respecto de la Plataforma y sustituyen todos los acuerdos, declaraciones y entendimientos previos y contemporáneos."
        ]
      },
      {
        id: "20.2",
        title: "Divisibilidad.",
        paragraphs: [
          "Si alguna disposición de estos Términos se considera inválida, ilegal o inaplicable, las disposiciones restantes continuarán en pleno vigor y efecto."
        ]
      },
      {
        id: "20.3",
        title: "Renuncia.",
        paragraphs: [
          "La omisión de NOJ Capital de exigir cualquier derecho o disposición de estos Términos no constituirá renuncia a dicho derecho o disposición."
        ]
      },
      {
        id: "20.4",
        title: "Cesión.",
        paragraphs: [
          "Usted no puede ceder ni transferir estos Términos ni derechos u obligaciones derivados del mismo sin consentimiento previo por escrito de NOJ Capital. NOJ Capital puede ceder estos Términos sin restricción."
        ]
      },
      {
        id: "20.5",
        title: "Fuerza mayor.",
        paragraphs: [
          "NOJ Capital no será responsable por incumplimiento o demora en el cumplimiento derivados de causas fuera de su control razonable, incluidos, sin limitar, caso fortuito, desastres naturales, guerra, terrorismo, actos de autoridad, interrupciones de internet o fallas de servicios de terceros."
        ]
      },
      {
        id: "20.6",
        title: "Sin relación societaria.",
        paragraphs: [
          "Nada en estos Términos se interpretará como creación de sociedad, joint venture, agencia, franquicia o relación laboral entre usted y NOJ Capital."
        ]
      },
      {
        id: "20.7",
        title: "Idioma.",
        paragraphs: [
          "Estos Términos se redactan en inglés y español. En caso de conflicto entre la versión en inglés y cualquier traducción, prevalecerá la versión en inglés."
        ]
      }
    ]
  },
  {
    number: 21,
    title: "INFORMACIÓN DE CONTACTO",
    paragraphs: [
      "Para preguntas, inquietudes o notificaciones respecto de estos Términos, contacte a NOJ Capital en:",
      "Sitio web de NOJ Capital: noj-capital.vercel.app",
      "© 2026 NOJ Capital. Todos los derechos reservados. Versión Beta 1.0."
    ]
  }
];
