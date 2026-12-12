import type { ItemCondition, Language, LocationId } from './types';

export interface Translations {
  sectorLabel: string;
  day: string;
  money: string;
  parts: string;
  supplies: string;
  stamina: string;
  tired: string;
  rentLabel: string;
  mapLocal: string;
  save: string;
  controlsHint: string;
  enterPrompt: string;
  enterBtn: string;
  close: string;
  backToStreet: string;
  mapCityTitle: string;
  mapLocalTitle: string;
  districtCurrentTag: string;
  districtBuildingTag: string;
  miniTrainLabel: string;
  miniTrainNote: string;
  conditionLabels: Record<ItemCondition, string>;
  locationNames: Record<LocationId, string>;
  modes: {
    balcao: string;
    bancada: string;
    estoque: string;
    vitrine: string;
    terminal: string;
  };
  tools: {
    lupa: string;
    scanner: string;
    limpador: string;
    solda: string;
    kitReparo: string;
    etiquetadora: string;
    embaladora: string;
  };
  serveCustomer: string;
  acceptOffer: string;
  negotiateOffer: string;
  declineOffer: string;
  putInVitrine: string;
  removeFromVitrine: string;
  passShift: string;
  scavengeBtn: string;
  buyBtn: string;
  owned: string;
  benchObjects: {
    mug: string;
    radio: string;
    clipboard: string;
    tray: string;
    pc: string;
    door: string;
    doorOpen: string;
    doorClosed: string;
    armario: string;
    vitrine: string;
    bancada: string;
    bancadaSign: string;
    balcao: string;
  };
  radioBroadcast: {
    onTag: string;
    offTag: string;
    stationName: string;
    newsPrefix: string;
    turnedOnMsg: string;
    turnedOffMsg: string;
    newsList: string[];
  };
  coffee: {
    sipsLeft: string;
    empty: string;
    drank: string;
    fullStamina: string;
  };
  tasksPanel: {
    kicker: string;
    title: string;
    back: string;
    statusPending: string;
    statusInProgress: string;
    statusCompleted: string;
    requirementPrefix: string;
  };
  trayPanel: {
    kicker: string;
    title: string;
    subtitle: string;
    empty: string;
    inspectBtn: string;
    needsReview: string;
    readyLabel: string;
  };
  armarioPanel: {
    kicker: string;
    title: string;
    subtitle: string;
    empty: string;
    toWorkbench: string;
    closedNotice: string;
    reopenBtn: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  'pt-BR': {
    sectorLabel: 'Distrito 3 · Subsolo',
    day: 'Dia',
    money: 'Cr$',
    parts: 'Peças',
    supplies: 'Suprimentos',
    stamina: 'Fôlego',
    tired: 'Cansado',
    rentLabel: 'Aluguel',
    mapLocal: 'Mapa · Nova Liberdade',
    save: 'Salvar',
    controlsHint: 'Mover: A/D ou Setas · Correr: Shift · Entrar: E',
    enterPrompt: 'Pressione E para interagir com',
    enterBtn: 'Entrar [E]',
    close: 'Fechar',
    backToStreet: 'Voltar ao Distrito 3',
    mapCityTitle: 'Níveis de Nova Liberdade (Elevador)',
    mapLocalTitle: 'Pontos do Distrito 3',
    districtCurrentTag: 'Distrito Atual',
    districtBuildingTag: 'Em construção',
    miniTrainLabel: 'Mini Trem (D3 ↔ D4)',
    miniTrainNote: 'Ligação curta em obra entre a área comercial e a praça do Distrito 4.',
    conditionLabels: {
      broken: 'Defeituoso',
      worn: 'Desgastado',
      good: 'Funcional',
      mint: 'Revisado',
    },
    locationNames: {
      sua_loja: 'Sua Loja',
      ferro_velho: 'Ferro-velho',
      oficina: 'Oficina de Ferramentas',
      bar: 'Bar dos Coletores',
      doca: 'Doca de Suprimentos',
      lixao: 'Lixão Subterrâneo',
      servico_publico: 'Serviço Público',
      barracas_comida: 'Barracas de Comida · Praça',
      estatua_trabalhadores: 'Estátua dos Trabalhadores',
      mural_rede: 'Terminal de Rede Local',
      elevador_meio: 'Elevador Central (Meio)',
      elevador: 'Elevador Leste (Final)',
      estacao_trem: 'Estação Metrô (Linha 01)',
      arena_boxe: 'Arena Undermarket (Clube de Luta)',
    },
    modes: {
      balcao: 'Balcão',
      bancada: 'Bancada',
      estoque: 'Estoque',
      vitrine: 'Vitrine',
      terminal: 'Terminal PC',
    },
    tools: {
      lupa: 'Lupa',
      scanner: 'Escanear',
      limpador: 'Limpar',
      solda: 'Soldar',
      kitReparo: 'Trocar Peça',
      etiquetadora: 'Etiquetar',
      embaladora: 'Embalar',
    },
    serveCustomer: 'Chamar Cliente',
    acceptOffer: 'Aceitar Negócio',
    negotiateOffer: 'Contraproposta (+12%)',
    declineOffer: 'Recusar',
    putInVitrine: 'Expor na Vitrine',
    removeFromVitrine: 'Retirar',
    passShift: 'Encerrar Expediente',
    scavengeBtn: 'Vasculhar Detritos (-18 Fôlego, +1h)',
    buyBtn: 'Comprar',
    owned: 'Equipada',
    benchObjects: {
      mug: 'CANECA DE CAFÉ',
      radio: 'RÁDIO 88.7 FM',
      clipboard: 'TAREFAS DO DIA',
      tray: 'RECEPÇÃO DE ITENS',
      pc: 'ABRIR PC',
      door: 'SAIR P/ DISTRITO 3',
      doorOpen: 'ABERTA',
      doorClosed: 'FECHADO',
      armario: 'PEÇAS & ESTOQUE',
      vitrine: 'VITRINE',
      bancada: 'BANCADA',
      bancadaSign: 'BANCADA · OFICINA',
      balcao: 'BALCÃO',
    },
    radioBroadcast: {
      onTag: 'RÁDIO ON',
      offTag: 'RÁDIO OFF',
      stationName: 'RÁDIO SUBSOLO 88.7',
      newsPrefix: 'PLANTÃO DISTRITO 3',
      turnedOnMsg: 'Rádio ligado — sintonizado na Rádio Subsolo 88.7 FM.',
      turnedOffMsg: 'Rádio desligado.',
      newsList: [
        'Queda rápida de tensão no Túnel Leste; técnicos procuram reguladores e relés.',
        'Trem cargueiro de Nova Liberdade atrasou 20 min na plataforma D03 por neblina no duto.',
        'Doca de Suprimentos recebeu lote extra de solda limpa e fusíveis restaurados.',
        'Bar dos Coletores promove rodada de caldo quente para quem volta do Lixão.',
        'Fiscais do Distrito 3 reforçam checagem de lacres em eletrônicos revendidos na galeria.',
        'Rumores de uma caixa pré-colapso encontrada perto das bombas antigas do Nível -4.',
        'Oficina de Ferramentas recomenda limpeza de contatos antes da chegada da frente úmida.',
        'Colecionadores estão pagando melhor por relíquias preservadas sem troca moderna.',
      ],
    },
    coffee: {
      sipsLeft: 'Café disponível',
      empty: 'Garrafa de café vazia hoje. Descanse no Bar ou encerre o expediente.',
      drank: 'Café quente tomado',
      fullStamina: 'Fôlego já está cheio.',
    },
    tasksPanel: {
      kicker: 'Prancheta do Balcão',
      title: 'TAREFAS DO DIA',
      back: 'Voltar',
      statusPending: 'Pendente',
      statusInProgress: 'Em andamento',
      statusCompleted: 'Concluída',
      requirementPrefix: 'Req.',
    },
    trayPanel: {
      kicker: 'Bandeja Metálica',
      title: 'RECEPÇÃO DE ITENS',
      subtitle: 'Mercadorias aguardando triagem, inspeção ou preparo.',
      empty: 'Nenhum objeto na recepção.',
      inspectBtn: 'Inspecionar',
      needsReview: 'Aguardando triagem',
      readyLabel: 'Pronto',
    },
    armarioPanel: {
      kicker: 'Armário Central',
      title: 'PEÇAS & ESTOQUE',
      subtitle: 'Insumos técnicos e itens armazenados na loja.',
      empty: 'Armário vazio.',
      toWorkbench: 'Bancada',
      closedNotice: 'Porta fechada: vire a placa para ABERTA para atender clientes.',
      reopenBtn: 'Abrir Loja (Placa)',
    },
  },
  en: {
    sectorLabel: 'District 3 · Underground',
    day: 'Day',
    money: 'Cr$',
    parts: 'Parts',
    supplies: 'Supplies',
    stamina: 'Stamina',
    tired: 'Tired',
    rentLabel: 'Rent',
    mapLocal: 'Nova Liberdade Map',
    save: 'Save',
    controlsHint: 'Move: A/D or Arrows · Sprint: Shift · Enter: E',
    enterPrompt: 'Press E to interact with',
    enterBtn: 'Enter [E]',
    close: 'Close',
    backToStreet: 'Back to District 3',
    mapCityTitle: 'Nova Liberdade Levels (Elevator)',
    mapLocalTitle: 'District 3 Locations',
    districtCurrentTag: 'Current District',
    districtBuildingTag: 'Under construction',
    miniTrainLabel: 'Mini Train (D3 ↔ D4)',
    miniTrainNote: 'Short rail link under construction to District 4 plaza.',
    conditionLabels: {
      broken: 'Broken',
      worn: 'Worn',
      good: 'Working',
      mint: 'Restored',
    },
    locationNames: {
      sua_loja: 'Your Shop',
      ferro_velho: 'Scrapyard',
      oficina: 'Tool Workshop',
      bar: 'Scavenger Bar',
      doca: 'Supply Dock',
      lixao: 'Underground Dump',
      servico_publico: 'Public Office',
      barracas_comida: 'Plaza Food Stalls',
      estatua_trabalhadores: 'Workers Monument',
      mural_rede: 'Local Network Terminal',
      elevador_meio: 'Central Elevator (Mid)',
      elevador: 'East Elevator (End)',
      estacao_trem: 'Metro Station (Line 01)',
      arena_boxe: 'Undermarket Arena (Fight Club)',
    },
    modes: {
      balcao: 'Counter',
      bancada: 'Workbench',
      estoque: 'Stock',
      vitrine: 'Showcase',
      terminal: 'PC Terminal',
    },
    tools: {
      lupa: 'Inspect (Loupe)',
      scanner: 'Scan',
      limpador: 'Clean',
      solda: 'Solder',
      kitReparo: 'Replace Part',
      etiquetadora: 'Label',
      embaladora: 'Wrap',
    },
    serveCustomer: 'Next Customer',
    acceptOffer: 'Accept Deal',
    negotiateOffer: 'Counter (+12%)',
    declineOffer: 'Decline',
    putInVitrine: 'Place in Showcase',
    removeFromVitrine: 'Remove',
    passShift: 'End Shift',
    scavengeBtn: 'Scavenge Debris (-18 Stamina, +1h)',
    buyBtn: 'Buy',
    owned: 'Owned',
    benchObjects: {
      mug: 'COFFEE MUG',
      radio: 'RADIO 88.7 FM',
      clipboard: 'DAILY TASKS',
      tray: 'ITEM RECEPTION',
      pc: 'OPEN PC',
      door: 'EXIT TO DISTRICT 3',
      doorOpen: 'OPEN',
      doorClosed: 'CLOSED',
      armario: 'PARTS & STOCK',
      vitrine: 'SHOWCASE',
      bancada: 'WORKBENCH',
      bancadaSign: 'WORKBENCH · SHOP',
      balcao: 'COUNTER',
    },
    radioBroadcast: {
      onTag: 'RADIO ON',
      offTag: 'RADIO OFF',
      stationName: 'UNDERGROUND 88.7 FM',
      newsPrefix: 'DISTRICT 3 NEWS',
      turnedOnMsg: 'Radio switched ON — tuned to Underground 88.7 FM.',
      turnedOffMsg: 'Radio switched OFF.',
      newsList: [
        'Brief power dip reported in East Tunnel; techs are hunting relays and voltage regulators.',
        'District 3 freight train delayed 20 minutes by dense tunnel steam.',
        'Supply Dock just unloaded fresh solder spools and tested fuses.',
        'Scavenger Bar is serving hot broth to crews returning from the Underground Dump.',
        'District 3 inspectors are checking tamper seals on resold electronics this week.',
        'Word is a pre-collapse crate turned up near the Level -4 sump pumps.',
        'Tool Workshop advises cleaning corroded contacts before the damp front rolls in.',
        'Collectors are paying extra for original-state relics without modern parts.',
      ],
    },
    coffee: {
      sipsLeft: 'Coffee available',
      empty: 'Coffee pot is empty today. Rest at the Bar or end shift.',
      drank: 'Drank hot coffee',
      fullStamina: 'Stamina is already full.',
    },
    tasksPanel: {
      kicker: 'Counter Clipboard',
      title: 'DAILY TASKS',
      back: 'Back',
      statusPending: 'Pending',
      statusInProgress: 'In progress',
      statusCompleted: 'Completed',
      requirementPrefix: 'Req.',
    },
    trayPanel: {
      kicker: 'Metal Tray',
      title: 'ITEM RECEPTION',
      subtitle: 'Received goods awaiting triage, inspection, or prep.',
      empty: 'No items in reception.',
      inspectBtn: 'Inspect',
      needsReview: 'Needs triage',
      readyLabel: 'Ready',
    },
    armarioPanel: {
      kicker: 'Central Cabinet',
      title: 'PARTS & STOCK',
      subtitle: 'Spare parts, supplies, and stored shop items.',
      empty: 'Cabinet is empty.',
      toWorkbench: 'Workbench',
      closedNotice: 'Door sign is CLOSED: flip it to OPEN to serve customers.',
      reopenBtn: 'Open Shop (Sign)',
    },
  },
  es: {
    sectorLabel: 'Distrito 3 · Subsuelo',
    day: 'Día',
    money: 'Cr$',
    parts: 'Piezas',
    supplies: 'Suministros',
    stamina: 'Energía',
    tired: 'Cansado',
    rentLabel: 'Alquiler',
    mapLocal: 'Mapa Subterráneo',
    save: 'Guardar',
    controlsHint: 'Mover: A/D o Flechas · Correr: Shift · Entrar: E',
    enterPrompt: 'Pulsa E para interactuar con',
    enterBtn: 'Entrar [E]',
    close: 'Cerrar',
    backToStreet: 'Volver al Distrito 3',
    mapCityTitle: 'Niveles de Nova Liberdade (Ascensor)',
    mapLocalTitle: 'Lugares del Distrito 3',
    districtCurrentTag: 'Distrito Actual',
    districtBuildingTag: 'En construcción',
    miniTrainLabel: 'Mini Tren (D3 ↔ D4)',
    miniTrainNote: 'Conexión corta en obras hacia la plaza del Distrito 4.',
    conditionLabels: {
      broken: 'Averiado',
      worn: 'Gastado',
      good: 'Funcional',
      mint: 'Revisado',
    },
    locationNames: {
      sua_loja: 'Tu Tienda',
      ferro_velho: 'Chatarra',
      oficina: 'Taller de Herramientas',
      bar: 'Bar de Recolectores',
      doca: 'Muelle de Suministros',
      lixao: 'Vertedero Subterráneo',
      servico_publico: 'Servicio Público',
      barracas_comida: 'Puestos de Comida',
      estatua_trabalhadores: 'Monumento a los Obreros',
      mural_rede: 'Terminal de Red Local',
      elevador_meio: 'Ascensor Central (Medio)',
      elevador: 'Ascensor Este (Final)',
      estacao_trem: 'Estación Metro (Línea 01)',
      arena_boxe: 'Arena Undermarket (Club de Lucha)',
    },
    modes: {
      balcao: 'Mostrador',
      bancada: 'Mesa',
      estoque: 'Stock',
      vitrine: 'Vitrina',
      terminal: 'Terminal PC',
    },
    tools: {
      lupa: 'Examinar (Lupa)',
      scanner: 'Escanear',
      limpador: 'Limpiar',
      solda: 'Soldar',
      kitReparo: 'Cambiar Pieza',
      etiquetadora: 'Etiquetar',
      embaladora: 'Embalar',
    },
    serveCustomer: 'Siguiente Cliente',
    acceptOffer: 'Aceptar',
    negotiateOffer: 'Contraoferta (+12%)',
    declineOffer: 'Rechazar',
    putInVitrine: 'Exponer en Vitrina',
    removeFromVitrine: 'Retirar',
    passShift: 'Cerrar Turno',
    scavengeBtn: 'Buscar Chatarra (-18 Energía, +1h)',
    buyBtn: 'Comprar',
    owned: 'Equipada',
    benchObjects: {
      mug: 'TAZA DE CAFÉ',
      radio: 'RADIO 88.7 FM',
      clipboard: 'TAREAS DEL DÍA',
      tray: 'RECEPCIÓN DE ÍTEMS',
      pc: 'ABRIR PC',
      door: 'SALIR AL DISTRITO 3',
      doorOpen: 'ABIERTA',
      doorClosed: 'CERRADO',
      armario: 'PIEZAS Y STOCK',
      vitrine: 'VITRINA',
      bancada: 'MESA',
      bancadaSign: 'MESA · TALLER',
      balcao: 'MOSTRADOR',
    },
    radioBroadcast: {
      onTag: 'RADIO ON',
      offTag: 'RADIO OFF',
      stationName: 'RADIO SUBSUELO 88.7',
      newsPrefix: 'BOLETÍN DISTRITO 3',
      turnedOnMsg: 'Radio encendida — sintonizada en Subsuelo 88.7 FM.',
      turnedOffMsg: 'Radio apagada.',
      newsList: [
        'Caída breve de tensión en el Túnel Este; técnicos buscan relés y reguladores.',
        'El tren de carga del Distrito 3 llega con 20 minutos de retraso por vapor en la vía.',
        'El Muelle de Suministros recibió estaño limpio y fusibles revisados.',
        'El Bar de Recolectores sirve caldo caliente para quienes vuelven del Vertedero.',
        'Inspectores del Distrito 3 revisan sellos de garantía en electrónicos revendidos.',
        'Circula el rumor de una caja precolapso hallada junto a las bombas del Nivel -4.',
        'El Taller recomienda limpiar contactos antes de la subida de humedad.',
        'Los coleccionistas pagan mejor por reliquias originales sin piezas modernas.',
      ],
    },
    coffee: {
      sipsLeft: 'Café disponible',
      empty: 'Cafetera vacía hoy. Descansa en el Bar o cierra turno.',
      drank: 'Café caliente tomado',
      fullStamina: 'Energía ya está completa.',
    },
    tasksPanel: {
      kicker: 'Tabla del Mostrador',
      title: 'TAREAS DEL DÍA',
      back: 'Volver',
      statusPending: 'Pendiente',
      statusInProgress: 'En progreso',
      statusCompleted: 'Completada',
      requirementPrefix: 'Req.',
    },
    trayPanel: {
      kicker: 'Bandeja Metálica',
      title: 'RECEPCIÓN DE ÍTEMS',
      subtitle: 'Mercancías esperando triaje, inspección o preparación.',
      empty: 'Sin objetos en recepción.',
      inspectBtn: 'Inspeccionar',
      needsReview: 'Pendiente de triaje',
      readyLabel: 'Listo',
    },
    armarioPanel: {
      kicker: 'Armario Central',
      title: 'PIEZAS Y STOCK',
      subtitle: 'Repuestos, suministros y artículos almacenados.',
      empty: 'Armario vacío.',
      toWorkbench: 'Mesa',
      closedNotice: 'Cartel en CERRADO: gíralo a ABIERTA para atender clientes.',
      reopenBtn: 'Abrir Tienda (Cartel)',
    },
  },
  de: {
    sectorLabel: 'Distrikt 3 · Untergrund',
    day: 'Tag',
    money: 'Cr$',
    parts: 'Teile',
    supplies: 'Bedarf',
    stamina: 'Ausdauer',
    tired: 'Erschöpft',
    rentLabel: 'Miete',
    mapLocal: 'Untergrund-Karte',
    save: 'Speichern',
    controlsHint: 'Bewegen: A/D oder Pfeile · Sprint: Shift · Betreten: E',
    enterPrompt: 'Drücke E für:',
    enterBtn: 'Betreten [E]',
    close: 'Schließen',
    backToStreet: 'Zurück zu Distrikt 3',
    mapCityTitle: 'Ebenen von Nova Liberdade (Aufzug)',
    mapLocalTitle: 'Orte in Distrikt 3',
    districtCurrentTag: 'Aktueller Distrikt',
    districtBuildingTag: 'Im Bau',
    miniTrainLabel: 'Minizug (D3 ↔ D4)',
    miniTrainNote: 'Kurze Schienenverbindung im Bau zum Platz in Distrikt 4.',
    conditionLabels: {
      broken: 'Defekt',
      worn: 'Abgenutzt',
      good: 'Funktional',
      mint: 'Überholt',
    },
    locationNames: {
      sua_loja: 'Dein Laden',
      ferro_velho: 'Schrottplatz',
      oficina: 'Werkzeugladen',
      bar: 'Sammler-Bar',
      doca: 'Versorgungsdock',
      lixao: 'Untergrund-Halde',
      servico_publico: 'Bürgeramt',
      barracas_comida: 'Essensstände am Platz',
      estatua_trabalhadores: 'Arbeiter-Denkmal',
      mural_rede: 'Lokales Netz-Terminal',
      elevador_meio: 'Zentral-Aufzug (Mitte)',
      elevador: 'Ost-Aufzug (Ende)',
      estacao_trem: 'U-Bahn-Station (Linie 01)',
      arena_boxe: 'Undermarket-Arena (Boxclub)',
    },
    modes: {
      balcao: 'Tresen',
      bancada: 'Werkbank',
      estoque: 'Lager',
      vitrine: 'Vitrine',
      terminal: 'PC-Terminal',
    },
    tools: {
      lupa: 'Prüfen (Lupe)',
      scanner: 'Scannen',
      limpador: 'Reinigen',
      solda: 'Löten',
      kitReparo: 'Teil tauschen',
      etiquetadora: 'Etikettieren',
      embaladora: 'Verpacken',
    },
    serveCustomer: 'Nächster Kunde',
    acceptOffer: 'Annehmen',
    negotiateOffer: 'Gegenangebot (+12%)',
    declineOffer: 'Ablehnen',
    putInVitrine: 'In Vitrine stellen',
    removeFromVitrine: 'Entfernen',
    passShift: 'Schicht beenden',
    scavengeBtn: 'Schrott suchen (-18 Ausdauer, +1h)',
    buyBtn: 'Kaufen',
    owned: 'Vorhanden',
    benchObjects: {
      mug: 'KAFFEETASSE',
      radio: 'RADIO 88.7 FM',
      clipboard: 'TAGESAUFGABEN',
      tray: 'WARENANNAHME',
      pc: 'PC ÖFFNEN',
      door: 'ZU DISTRIKT 3',
      doorOpen: 'OFFEN',
      doorClosed: 'GESCHLOSSEN',
      armario: 'TEILE & LAGER',
      vitrine: 'VITRINE',
      bancada: 'WERKBANK',
      bancadaSign: 'WERKSTATT',
      balcao: 'TRESEN',
    },
    radioBroadcast: {
      onTag: 'RADIO AN',
      offTag: 'RADIO AUS',
      stationName: 'UNTERGRUND 88.7 FM',
      newsPrefix: 'DISTRIKT 3 NEWS',
      turnedOnMsg: 'Radio eingeschaltet — Untergrund 88.7 FM.',
      turnedOffMsg: 'Radio ausgeschaltet.',
      newsList: [
        'Kurzer Spannungsabfall im Osttunnel; Techniker suchen Relais und Regler.',
        'Der Frachtzug aus Distrikt 3 hat wegen Tunneldampf 20 Minuten Verspätung.',
        'Am Versorgungsdock sind frisches Lötzinn und geprüfte Sicherungen eingetroffen.',
        'In der Sammler-Bar gibt es heiße Brühe für Rückkehrer aus der Halde.',
        'Prüfer in Distrikt 3 achten strenger auf Siegel bei gebrauchten Elektronikgeräten.',
        'Gerüchten zufolge wurde nahe den alten Pumpen auf Ebene -4 eine Kiste entdeckt.',
        'Der Werkzeugladen rät, Kontakte vor der feuchten Wetterfront zu reinigen.',
        'Sammler zahlen mehr für unverbastelte Reliquien im Originalzustand.',
      ],
    },
    coffee: {
      sipsLeft: 'Kaffee verfügbar',
      empty: 'Kaffeekanne heute leer. Ruhe in der Bar oder Schicht beenden.',
      drank: 'Heißen Kaffee getrunken',
      fullStamina: 'Ausdauer ist bereits voll.',
    },
    tasksPanel: {
      kicker: 'Tresen-Klemmbrett',
      title: 'TAGESAUFGABEN',
      back: 'Zurück',
      statusPending: 'Offen',
      statusInProgress: 'In Arbeit',
      statusCompleted: 'Erledigt',
      requirementPrefix: 'Vorauss.',
    },
    trayPanel: {
      kicker: 'Metallablage',
      title: 'WARENANNAHME',
      subtitle: 'Eingegangene Waren zur Sichtung oder Prüfung.',
      empty: 'Keine Waren in der Annahme.',
      inspectBtn: 'Prüfen',
      needsReview: 'Prüfung offen',
      readyLabel: 'Bereit',
    },
    armarioPanel: {
      kicker: 'Lagerschrank',
      title: 'TEILE & LAGER',
      subtitle: 'Ersatzteile, Material und gelagerte Waren.',
      empty: 'Schrank leer.',
      toWorkbench: 'Werkbank',
      closedNotice: 'Türschild auf GESCHLOSSEN: zum Bedienen auf OFFEN drehen.',
      reopenBtn: 'Laden öffnen',
    },
  },
  'zh-CN': {
    sectorLabel: '第3区 · 地下层',
    day: '第几天',
    money: '信用点',
    parts: '零件',
    supplies: '耗材',
    stamina: '体力',
    tired: '疲惫',
    rentLabel: '租金',
    mapLocal: '地下城地图',
    save: '保存',
    controlsHint: '移动: A/D 或方向键 · 冲刺: Shift · 进入: E',
    enterPrompt: '按 E 交互：',
    enterBtn: '进入 [E]',
    close: '关闭',
    backToStreet: '返回第3区',
    mapCityTitle: '新自由城各层 (地下电梯)',
    mapLocalTitle: '第3区地点',
    districtCurrentTag: '当前区域',
    districtBuildingTag: '建设中',
    miniTrainLabel: '小型矿车 (第3区 ↔ 第4区)',
    miniTrainNote: '通往第4区广场的短途铁路正在施工中。',
    conditionLabels: {
      broken: '故障',
      worn: '磨损',
      good: '可用',
      mint: '已翻新',
    },
    locationNames: {
      sua_loja: '你的店铺',
      ferro_velho: '废铁场',
      oficina: '工具工坊',
      bar: '采集者酒吧',
      doca: '补给码头',
      lixao: '地下垃圾场',
      servico_publico: '市政柜台',
      barracas_comida: '广场食摊走廊',
      estatua_trabalhadores: '工人纪念雕像',
      mural_rede: '局域网公告终端',
      elevador_meio: '中段主升降梯',
      elevador: '东段终点升降梯',
      estacao_trem: '地铁站（01号线）',
      arena_boxe: '地下市场拳击场（搏击俱乐部）',
    },
    modes: {
      balcao: '柜台',
      bancada: '维修台',
      estoque: '库存',
      vitrine: '橱窗',
      terminal: '终端电脑',
    },
    tools: {
      lupa: '检查 (放大镜)',
      scanner: '扫描仪',
      limpador: '清洁',
      solda: '焊接',
      kitReparo: '更换零件',
      etiquetadora: '贴标',
      embaladora: '包装',
    },
    serveCustomer: '接待下一位顾客',
    acceptOffer: '成交',
    negotiateOffer: '还价 (+12%)',
    declineOffer: '拒绝',
    putInVitrine: '放入橱窗',
    removeFromVitrine: '取下',
    passShift: '结束营业',
    scavengeBtn: '翻找废料 (-18 体力, +1小时)',
    buyBtn: '购买',
    owned: '已拥有',
    benchObjects: {
      mug: '咖啡杯',
      radio: '收音机 88.7 FM',
      clipboard: '今日任务',
      tray: '收货托盘',
      pc: '打开电脑',
      door: '离开到第3区',
      doorOpen: '营业中',
      doorClosed: '已打烊',
      armario: '零件与库存',
      vitrine: '橱窗',
      bancada: '维修台',
      bancadaSign: '维修工台',
      balcao: '柜台',
    },
    radioBroadcast: {
      onTag: '收音机 开',
      offTag: '收音机 关',
      stationName: '地下电台 88.7 FM',
      newsPrefix: '第3区快讯',
      turnedOnMsg: '收音机已开启 — 正在收听地下电台 88.7 FM。',
      turnedOffMsg: '收音机已关闭。',
      newsList: [
        '东区隧道出现短暂电压波动，维修队正在采购继电器和稳压模块。',
        '受管道蒸汽影响，第3区货运列车晚点约二十分钟。',
        '补给码头刚卸下一批新焊锡丝与检测过的保险丝。',
        '采集者酒吧今晚为从地下垃圾场归来的工人提供热汤。',
        '第3区稽查人员本周重点检查二手电子设备的防拆封条。',
        '传闻有人在负4层旧水泵附近发现了崩塌前的密封箱。',
        '工坊提醒在潮湿气流到来前尽快清洁金属触点。',
        '收藏家更偏爱未经现代零件改动的老物件。',
      ],
    },
    coffee: {
      sipsLeft: '有热咖啡',
      empty: '今日咖啡壶已空，请去酒吧休息或结束营业。',
      drank: '喝了热咖啡',
      fullStamina: '体力已满。',
    },
    tasksPanel: {
      kicker: '柜台任务板',
      title: '今日任务',
      back: '返回',
      statusPending: '待办',
      statusInProgress: '进行中',
      statusCompleted: '已完成',
      requirementPrefix: '条件',
    },
    trayPanel: {
      kicker: '金属托盘',
      title: '收货托盘',
      subtitle: '等待分拣、检查或维修整理的物品。',
      empty: '托盘内暂无物品。',
      inspectBtn: '送去检查',
      needsReview: '待分拣',
      readyLabel: '已就绪',
    },
    armarioPanel: {
      kicker: '中央储物柜',
      title: '零件与库存',
      subtitle: '零件耗材与店内库存物品。',
      empty: '储物柜为空。',
      toWorkbench: '维修台',
      closedNotice: '门牌为已打烊：点击门牌翻至营业中以接待顾客。',
      reopenBtn: '开门营业',
    },
  },
};
