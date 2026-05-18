# CLAUDE.md — Simulador de Votación TSJE (React Native, Offline, Android)

## Descripción del Proyecto

Aplicación móvil Android que replica **exactamente** el simulador oficial de capacitación para el uso de la máquina de votación del Tribunal Superior de Justicia Electoral (TSJE) del Paraguay. La app debe funcionar **100% offline**, sin necesidad de conexión a internet.

**Objetivo de fidelidad:** El UI, el flujo de pantallas, los textos, los colores y las imágenes deben ser idénticos al sitio oficial. Cualquier diferencia visual respecto al simulador oficial es un bug.

Referencia oficial: https://simuladoroficial.tsje.gov.py/

---

## Stack Tecnológico

- **Framework:** React Native (CLI, no Expo)
- **Lenguaje:** TypeScript
- **Navegación:** React Navigation v6 (`@react-navigation/native`, `@react-navigation/stack`)
- **Estado:** React Context API + `useReducer` (no Redux)
- **Persistencia local:** AsyncStorage (`@react-native-async-storage/async-storage`)
- **Plataforma objetivo:** Android (mínimo API 21 / Android 5.0)
- **Sin dependencias de red:** toda la data está hardcodeada localmente

---

## Arquitectura de Carpetas

```
/src
  /assets
    /images
      logo_eleccion.png       # Header izquierda
      header.png              # Header derecha
      maquina0_p6.png         # Bienvenida
      boleta-troquel.png      # Paso 1
      maquina2_p6.png         # Paso 2
      maquina_verificar_p6.png # Paso 3
      dobla_voto.png          # Paso 4
      info_tinta.png          # Paso 5
      agradecimiento.png      # Agradecimiento
  /components
    Header.tsx                # Logo izq + texto/logo der, altura 60px
    GraficoStep.tsx           # Imagen centrada max-height 42vh
    BotonFijo.tsx             # Botón fixed bottom center 160x50px
    ItemUbicacion.tsx         # <li> btn-default para partidos/depto/distrito/zona
    ListaUbicaciones.tsx      # FlatList de ItemUbicacion con scroll sin scrollbar
  /data
    partidos.ts               # 54 partidos con su data-id oficial
    departamentos_por_partido.ts  # Qué departamentos tiene cada partido
    distritos.ts              # Distritos por departamento
    zonas.ts                  # Zonas/mesas por distrito (con titulo-ubicacion)
  /screens
    BienvenidaScreen.tsx      # #bienvenido
    Paso1Screen.tsx           # #paso-1 — cédula
    Paso2Screen.tsx           # #paso-2 — insertar boletín
    UbicacionesScreen.tsx     # #ubicaciones — selección partido→depto→dist→zona
    SufragioScreen.tsx        # app.html — máquina BUE (votación real)
    Paso3Screen.tsx           # #paso-3 — verificar
    Paso4Screen.tsx           # #paso-4 — doblar
    Paso5Screen.tsx           # #paso-5 — entintar
    AgradecimientoScreen.tsx  # #agradecimiento
  /navigation
    AppNavigator.tsx
  /context
    SimuladorContext.tsx
  /utils
    helpers.ts
App.tsx
```

---

## Flujo de Pantallas (Paso a Paso) — FUENTE: HTML OFICIAL

El flujo real extraído del HTML fuente tiene **9 pantallas** más la pantalla de votación BUE (`app.html`). El texto en **negrita** en los h1 corresponde a `<b>` en el HTML original.

### Bienvenida (`#bienvenido`)
- Imagen: `img/maquina0_p6.png`
- Título: `"Simulador del uso de la máquina de votación."`
- Botón: **"Comenzar"** → verde (`btn-success`) → Paso 1

### Paso 1 — Presentar Cédula (`#paso-1`)
- Imagen: `img/boleta-troquel.png`
- Texto: `"Presentá tu <b>cédula de identidad civil</b> a los miembros de la mesa receptora de votos, quienes te entregarán el <b>boletín</b> firmado por los dos vocales."`
- Botón: **"Continuar"** → azul (`btn-primary`) → Paso 2

### Paso 2 — Insertar Boletín (`#paso-2`)
- Imagen: `img/maquina2_p6.png`
- Texto: `"Colocá el <b>boletín</b> en la ranura como lo indica la flecha."`
- Botón: **"Continuar"** → Paso Ubicaciones

### Ubicaciones (`#ubicaciones`) — Selección jerárquica de 4 niveles
Título dinámico: `"Seleccione <span id='nivel-a-elegir'>Partido</span>"` (cambia a "el Departamento", "el Distrito", "la Zona").

**Sub-paso A — Partido:** Lista completa de 54 partidos como `<li class="btn btn-default btn-lg">`. Sin botón "Confirmar" — tocar el ítem avanza.

**Sub-paso B — Departamento:** Se muestra la lista de departamentos del partido seleccionado en formato `"0-CAPITAL"`, `"1-CONCEPCION"`, etc. Solo los departamentos que tiene ese partido (varía por partido).

**Sub-paso C — Distrito:** Lista de distritos del departamento seleccionado.

**Sub-paso D — Zona/Mesa:** Lista de mesas/zonas del distrito. Al tocar → redirige a la pantalla de votación BUE (`SufragioScreen`).

> **Nota auto-avance:** Si un distrito tiene UNA SOLA zona, se selecciona automáticamente sin mostrarla (`saltar_unica = true` en el JS oficial).

### Sufragio / Máquina BUE (`sufragio.html → app.html`)
La pantalla de votación real. En el sitio web carga `app.html` en un iframe que muestra la máquina BUE completa con:
- Selección de candidatos por cargo
- Teclado virtual para accesibilidad
- Pantalla de confirmación con imagen de la boleta impresa
- Datos de candidatos cargados por `dataService.js` según la `ubicacion` seleccionada

Para la app React Native, esta es la pantalla más compleja. Ver sección **Pantalla BUE** más abajo.

### Paso 3 — Verificar Boletín (`#paso-3`)
- Imagen: `img/maquina_verificar_p6.png`
- Texto: `"Una vez impreso el boletín, <b>verificá</b> que el registro electrónico de tu voto, coincida con la versión impresa, acercando el boletín al lector verificador."`
- Botón: **"Continuar"** → Paso 4

### Paso 4 — Doblar Boletín (`#paso-4`)
- Imagen: `img/dobla_voto.png`
- Texto: `"<b>Doblá</b> el boletín de manera que se asegure el secreto del voto.<br><b>Entregá</b> al presidente de mesa para que lo firme."`
- Botón: **"Continuar"** → Paso 5

### Paso 5 — Entintar y Depositar (`#paso-5`)
- Imagen: `img/info_tinta.png`
- Texto: `"<b>Entintate</b> el dedo índice de la mano derecha. Recibí del presidente de mesa el boletín y <b>depositalo</b> en la urna plástica. Retirá tu cédula de identidad civil."`
- Botón: **"Continuar"** → Agradecimiento

### Agradecimiento (`#agradecimiento`)
- Imagen: `img/agradecimiento.png`
- Texto: `"Gracias por utilizar el simulador para el uso de la <b>Máquina de votación.</b>"`
- Botón: **"Reiniciar"** → azul (`btn-primary`) → reinicia desde Bienvenida

---

## Data Completa (Hardcodeada)

### Partidos Políticos (`/src/data/partidos.ts`)

```typescript
export const PARTIDOS = [
  { id: 1, nombre: "ASOCIACION NACIONAL REPUBLICANA" },
  { id: 2, nombre: "PARTIDO LIBERAL RADICAL AUTENTICO" },
  { id: 3, nombre: "PARTIDO UNIÓN NACIONAL DE CIUDADANOS ÉTICOS" },
  { id: 4, nombre: "PARTIDO REVOLUCIONARIO FEBRERISTA" },
  { id: 5, nombre: "PARTIDO PAÍS SOLIDARIO" },
  { id: 6, nombre: "PARTIDO ENCUENTRO NACIONAL" },
  { id: 7, nombre: "PARTIDO YO CREO CONCIENCIA DEMOCRÁTICA NACIONAL" },
  { id: 8, nombre: "PARTIDO FRENTE AMPLIO" },
  { id: 9, nombre: "PARTIDO CRUZADA NACIONAL" },
  { id: 10, nombre: "PARTIDO POPULAR TEKOJOJA" },
  { id: 11, nombre: "PARTIDO DE LA PARTICIPACIÓN CIUDADANA" },
  { id: 12, nombre: "PARTIDO NACIONAL UNÁMONOS" },
  { id: 13, nombre: "PARTIDO CONVERGENCIA POPULAR SOCIALISTA" },
  { id: 14, nombre: "PARTIDO DE LA JUVENTUD" },
  { id: 15, nombre: "PARTIDO DE LA GENTE 30A" },
  { id: 16, nombre: "PARTIDO DEL FRENTE PATRIÓTICO TEETE" },
  { id: 17, nombre: "PARTIDO PATRIOTAS INDEPENDIENTES" },
  { id: 18, nombre: "PARTIDO PARAGUAY PYAHURA" },
  { id: 19, nombre: "PARTIDO DE LA A" },
  { id: 20, nombre: "PARTIDO PATRIA SOÑADA" },
  { id: 21, nombre: "PARTIDO LIBERTAD Y REPÚBLICA" },
  { id: 22, nombre: "PARTIDO PATRIA QUERIDA" },
  { id: 23, nombre: "PARTIDO COMUNISTA PARAGUAYO" },
  { id: 24, nombre: "MOV. POLÍTICO DEPARTAMENTAL UNIDOS PODEMOS" },
  { id: 25, nombre: "PARTIDO POLÍTICO HAGAMOS" },
  { id: 26, nombre: "PARTIDO DEMOCRÁTA CRISTIANO" },
  { id: 27, nombre: "PARTIDO MBORIAHÚ MEMBY" },
  { id: 28, nombre: "MOV.POLÍTICO INDEPENDIENTE TRANSITORIO UNIDAD POPULAR RENOVADORA" },
  { id: 29, nombre: "PARTIDO PARAGUAY DEFIENDE Y ACTÚA" },
  { id: 30, nombre: "MOV.POLÍTICO INDEPENDIENTE DISTRITAL TODOS POR VALENZUELA" },
  { id: 31, nombre: "MOV.POLÍTICO INDEPENDIENTE DISTRITAL AVANCEMOS FILADELFIA" },
  { id: 32, nombre: "MOV.POLÍTICO INDEPENDIENTE DISTRITAL SI SE PUEDE" },
  { id: 33, nombre: "PARTIDO DEMOCRÁTICO PROGRESISTA" },
  { id: 34, nombre: "MOV. POLÍTICO INDEPENDIENTE JUNTOS PODEMOS HERNANDARIAS" },
  { id: 35, nombre: "MOV. POLÍTICO INDEPENDIENTE RENACER UNIONENSE" },
  { id: 36, nombre: "MOV. POLÍTICO INDEPENDIENTE JUNTOS POR LAURELES" },
  { id: 37, nombre: "MOV. INDEPENDIENTE AVANZAMOS JUNTOS NUEVA TOLEDO" },
  { id: 38, nombre: "MOV.POLÍTICO INDEPENDIENTE DISTRITAL OÑONDIVEPÁ" },
  { id: 39, nombre: "PARTIDO ECOLOGISTA" },
  { id: 40, nombre: "MOV. POLÍTICO INDEPENDIENTE ESPERANZA HERNANDARIENSE" },
  { id: 41, nombre: "PARTIDO DE LA UNIDAD POPULAR" },
  { id: 42, nombre: "MOV. INDEPENDIENTE SANTA FE PARA EL CAMBIO" },
  { id: 43, nombre: "MOV.POLÍTICO INDEPENDIENTE DISTRITAL SAN BER QUERIDO" },
  { id: 44, nombre: "MOV.POLÍTICO INDEPENDIENTE UNIDOS POR EL CAMBIO EN TOMAS ROMERO PEREIRA" },
  { id: 45, nombre: "MOV. POLÍTICO INDEPENDIENTE UNIDOS PARA EL CAMBIO" },
  { id: 46, nombre: "MOV. POLÍTICO INDEPENDIENTE NATALIO PYAHU 20-50" },
  { id: 47, nombre: "MOV.POLÍTICO INDEPENDIENTE DISTRITAL JUNTOS PODEMOS ALTOS" },
  { id: 48, nombre: "MOV. INDEPENDIENTE IMPULSO POPULAR DE LOS TRABAJADORES" },
  { id: 49, nombre: "MOV. POLÍTICO DISTRITAL UNIÓN DE EMBOSCADEÑOS LIBRES" },
  { id: 50, nombre: "MOV. POLÍTICO INDEPENDIENTE UNIDOS POR SALTOS DEL GUAIRÁ" },
  { id: 51, nombre: "MOV. POLÍTICO INDEPENDIENTE YATYTAY AVANZA" },
  { id: 52, nombre: "MOV. INDEPENDIENTE JUNTOS POR SANTA ROSA" },
  { id: 53, nombre: "PARTIDO DEL MOV. AL SOCIALISMO" },
  { id: 54, nombre: "PARTIDO FUERZA COMÚN" },
];
```

### Departamentos (`/src/data/departamentos.ts`)

```typescript
export const DEPARTAMENTOS = [
  { id: 0, nombre: "CAPITAL" },
  { id: 1, nombre: "CONCEPCION" },
  { id: 2, nombre: "SAN PEDRO" },
  { id: 3, nombre: "CORDILLERA" },
  { id: 4, nombre: "GUAIRA" },
  { id: 5, nombre: "CAAGUAZU" },
  { id: 6, nombre: "CAAZAPA" },
  { id: 7, nombre: "ITAPUA" },
  { id: 8, nombre: "MISIONES" },
  { id: 9, nombre: "PARAGUARI" },
  { id: 10, nombre: "ALTO PARANA" },
  { id: 11, nombre: "CENTRAL" },
  { id: 12, nombre: "ÑEEMBUCU" },
  { id: 13, nombre: "AMAMBAY" },
  { id: 14, nombre: "CANINDEYU" },
  { id: 15, nombre: "PDTE. HAYES" },
  { id: 16, nombre: "ALTO PARAGUAY" },
  { id: 17, nombre: "BOQUERON" },
  { id: 18, nombre: "EXTERIOR" },
];
```

> **Nota:** Los departamentos disponibles varían según el partido seleccionado. Para simplificar la implementación inicial, mostrar todos los departamentos y luego filtrar los distritos disponibles. Los partidos de movimientos locales solo tienen 1-3 departamentos disponibles; los partidos nacionales tienen todos.

### Distritos por Departamento (`/src/data/distritos.ts`)

Estructura base (usar los datos completos del HTML fuente):

```typescript
export const DISTRITOS_POR_DEPARTAMENTO: Record<number, {id: number, nombre: string}[]> = {
  0: [ // CAPITAL (Asunción - seccionales)
    { id: 0, nombre: "ASUNCION" }
  ],
  1: [ // CONCEPCION
    { id: 0, nombre: "CONCEPCIÓN" },
    { id: 1, nombre: "BELÉN" },
    { id: 2, nombre: "AZOTEY" },
    { id: 3, nombre: "HORQUETA" },
    { id: 4, nombre: "STO. JOSE F. LOPEZ" },
    { id: 5, nombre: "LORETO" },
    { id: 6, nombre: "SAN CARLOS DEL APA" },
    { id: 7, nombre: "SAN LAZARO" },
    { id: 8, nombre: "SAN ALFREDO" },
    { id: 9, nombre: "YBYYAÙ" },
    { id: 10, nombre: "PASO BARRETO" },
    { id: 11, nombre: "ARROYITO" },
    { id: 12, nombre: "PASO HORQUETA" },
    { id: 13, nombre: "ITACUA" },
  ],
  2: [ // SAN PEDRO
    { id: 0, nombre: "SAN PEDRO DEL YCUAMANDYYU" },
    { id: 1, nombre: "25 DE DICIEMBRE" },
    { id: 3, nombre: "ANTEQUERA" },
    { id: 5, nombre: "CAPIIVARY" },
    { id: 7, nombre: "CHORE" },
    { id: 9, nombre: "GRAL. ELIZARDO AQUINO" },
    { id: 11, nombre: "GRAL. FRANCISCO RESQUIN" },
    { id: 13, nombre: "GUAJAYVI" },
    { id: 15, nombre: "ITACURUBI DEL ROSARIO" },
    { id: 16, nombre: "LIBERACION" },
    { id: 17, nombre: "LIMA" },
    { id: 19, nombre: "NUEVA GERMANIA" },
    { id: 21, nombre: "SAN ESTANISLAO" },
    { id: 22, nombre: "SAN VICENTE PANCHOLO" },
    { id: 23, nombre: "SAN PABLO" },
    { id: 24, nombre: "SANTA ROSA DEL AGUARAY" },
    { id: 25, nombre: "TACUATI" },
    { id: 27, nombre: "UNION" },
    { id: 29, nombre: "VILLA DEL ROSARIO" },
    { id: 31, nombre: "YATAITY DEL NORTE" },
    { id: 32, nombre: "YRYBUCUA" },
    { id: 33, nombre: "SAN JOSE DEL ROSARIO" },
  ],
  3: [ // CORDILLERA
    { id: 0, nombre: "CAACUPE" },
    { id: 1, nombre: "1º DE MARZO" },
    { id: 3, nombre: "ALTOS" },
    { id: 5, nombre: "ARROYOS Y ESTEROS" },
    { id: 7, nombre: "ATYRA" },
    { id: 9, nombre: "CARAGUATAY" },
    { id: 11, nombre: "EMBOSCADA" },
    { id: 13, nombre: "EUSEBIO AYALA" },
    { id: 15, nombre: "ISLA PUCU" },
    { id: 17, nombre: "ITACURUBI DE LA CORDILLERA" },
    { id: 19, nombre: "JUAN DE MENA" },
    { id: 21, nombre: "LOMA GRANDE" },
    { id: 23, nombre: "MBOCAYATY DEL YHAGUY" },
    { id: 25, nombre: "NUEVA COLOMBIA" },
    { id: 27, nombre: "PIRIBEBUY" },
    { id: 29, nombre: "SAN BERNARDINO" },
    { id: 31, nombre: "SAN JOSE OBRERO" },
    { id: 33, nombre: "SANTA ELENA" },
    { id: 35, nombre: "TOBATI" },
    { id: 37, nombre: "VALENZUELA" },
  ],
  4: [ // GUAIRA
    { id: 0, nombre: "VILLARRICA" },
    { id: 1, nombre: "BORJA" },
    { id: 3, nombre: "CAP. MAURICIO JOSE TROCHE" },
    { id: 5, nombre: "CORONEL MARTINEZ" },
    { id: 7, nombre: "DR. BOTRELL" },
    { id: 9, nombre: "FELIX PEREZ CARDOZO" },
    { id: 11, nombre: "GRAL. EUGENIO A. GARAY" },
    { id: 13, nombre: "INDEPENDENCIA" },
    { id: 15, nombre: "ITAPE" },
    { id: 17, nombre: "ITURBE" },
    { id: 19, nombre: "JOSE A. FASSARDI" },
    { id: 21, nombre: "MBOCAYATY DEL GUAIRA" },
    { id: 23, nombre: "NATALICIO TALAVERA" },
    { id: 25, nombre: "ÑUMI" },
    { id: 27, nombre: "PASO YOVAI" },
    { id: 29, nombre: "SAN SALVADOR" },
    { id: 30, nombre: "TEBYCUARY" },
    { id: 31, nombre: "YATAITY DEL GUAIRA" },
  ],
  5: [ // CAAGUAZU
    { id: 0, nombre: "CORONEL OVIEDO" },
    { id: 1, nombre: "3 DE FEBRERO" },
    { id: 3, nombre: "CAAGUAZU" },
    { id: 5, nombre: "CARAYAO" },
    { id: 7, nombre: "DR. CECILIO BAEZ" },
    { id: 9, nombre: "DR. J.EULOGIO ESTIGARRIBIA" },
    { id: 11, nombre: "DR. JUAN M. FRUTOS" },
    { id: 13, nombre: "JOSE DOMINGO OCAMPOS" },
    { id: 15, nombre: "LA PASTORA" },
    { id: 17, nombre: "MCAL. FRANCISCO S. LOPEZ" },
    { id: 19, nombre: "NUEVA LONDRES" },
    { id: 20, nombre: "NUEVA TOLEDO" },
    { id: 21, nombre: "R.I. 3 CORRALES" },
    { id: 23, nombre: "RAUL ARSENIO OVIEDO" },
    { id: 25, nombre: "REPATRIACION" },
    { id: 27, nombre: "SAN JOAQUIN" },
    { id: 29, nombre: "SAN JOSE DE LOS ARROYOS" },
    { id: 31, nombre: "STA.ROSA DEL MBUTUY" },
    { id: 33, nombre: "SIMON BOLIVAR" },
    { id: 34, nombre: "TEMBIAPORA" },
    { id: 35, nombre: "VAQUERIA" },
    { id: 37, nombre: "YHU" },
  ],
  6: [ // CAAZAPA
    { id: 0, nombre: "CAAZAPÀ" },
    { id: 1, nombre: "ABAÌ" },
    { id: 2, nombre: "3 DE MAYO" },
    { id: 3, nombre: "BUENA VISTA" },
    { id: 5, nombre: "DR. MOISÈS BERTONI" },
    { id: 7, nombre: "FULGENCIO YEGROS" },
    { id: 9, nombre: "GRAL.MORINIGO" },
    { id: 11, nombre: "MACIEL" },
    { id: 13, nombre: "SAN JUAN NEPOMUCENO" },
    { id: 15, nombre: "TAVAÌ" },
    { id: 17, nombre: "YUTY" },
  ],
  7: [ // ITAPUA
    { id: 0, nombre: "ENCARNACION" },
    { id: 1, nombre: "ALTO VERA" },
    { id: 3, nombre: "BELLA VISTA" },
    { id: 5, nombre: "CAMBYRETA" },
    { id: 7, nombre: "CAPITAN MEZA" },
    { id: 9, nombre: "CAPITAN MIRANDA" },
    { id: 11, nombre: "CARLOS ANTONIO LOPEZ" },
    { id: 13, nombre: "CARMEN DEL PARANA" },
    { id: 15, nombre: "CORONEL BOGADO" },
    { id: 17, nombre: "EDELIRA" },
    { id: 19, nombre: "FRAM" },
    { id: 21, nombre: "GENERAL ARTIGAS" },
    { id: 23, nombre: "GENERAL DELGADO" },
    { id: 25, nombre: "HOHENAU" },
    { id: 27, nombre: "ITAPUA POTY" },
    { id: 29, nombre: "JESUS" },
    { id: 31, nombre: "JOSE LEANDRO OVIEDO" },
    { id: 33, nombre: "LA PAZ" },
    { id: 35, nombre: "MAYOR OTAÑO" },
    { id: 37, nombre: "NATALIO" },
    { id: 39, nombre: "NUEVA ALBORADA" },
    { id: 41, nombre: "OBLIGADO" },
    { id: 43, nombre: "PIRAPO" },
    { id: 45, nombre: "SAN COSME Y DAMIAN" },
    { id: 47, nombre: "SAN JUAN DEL PARANA" },
    { id: 49, nombre: "SAN PEDRO DEL PARANA" },
    { id: 51, nombre: "SAN RAFAEL DEL PARANA" },
    { id: 53, nombre: "TOMAS ROMERO PEREIRA" },
    { id: 55, nombre: "TRINIDAD" },
    { id: 57, nombre: "YATYTAY" },
  ],
  8: [ // MISIONES
    { id: 0, nombre: "SAN JUAN BAUTISTA" },
    { id: 1, nombre: "AYOLAS" },
    { id: 3, nombre: "SAN IGNACIO" },
    { id: 5, nombre: "SAN MIGUEL" },
    { id: 7, nombre: "SAN PATRICIO" },
    { id: 9, nombre: "SANTA MARIA DE FE" },
    { id: 11, nombre: "SANTA ROSA" },
    { id: 13, nombre: "SANTIAGO" },
    { id: 15, nombre: "VILLA FLORIDA" },
    { id: 17, nombre: "YAVEVYRY" },
  ],
  9: [ // PARAGUARI
    { id: 0, nombre: "PARAGUARI" },
    { id: 1, nombre: "ACAHAY" },
    { id: 3, nombre: "CAAPUCU" },
    { id: 5, nombre: "CARAPEGUA" },
    { id: 7, nombre: "ESCOBAR" },
    { id: 9, nombre: "GRAL. BERNARDINO CABALLERO" },
    { id: 11, nombre: "LA COLMENA" },
    { id: 12, nombre: "MARIA ANTONIA" },
    { id: 13, nombre: "MBUYAPEY" },
    { id: 15, nombre: "PIRAYU" },
    { id: 17, nombre: "QUIINDY" },
    { id: 19, nombre: "QUYQUYHO" },
    { id: 21, nombre: "SAN ROQUE GONZALEZ" },
    { id: 23, nombre: "SAPUCAI" },
    { id: 25, nombre: "TEBICUARYMI" },
    { id: 27, nombre: "YAGUARON" },
    { id: 29, nombre: "YBYCUI" },
    { id: 31, nombre: "YBYTYMI" },
  ],
  10: [ // ALTO PARANA
    { id: 0, nombre: "CIUDAD DEL ESTE" },
    { id: 1, nombre: "DR. J. L. MALLORQUIN" },
    { id: 2, nombre: "DR. RAUL PEÑA" },
    { id: 3, nombre: "DOMINGO M. DE IRALA" },
    { id: 5, nombre: "HERNANDARIAS" },
    { id: 7, nombre: "IRUÑA" },
    { id: 9, nombre: "ITAKYRY" },
    { id: 11, nombre: "JUAN E. O'LEARY" },
    { id: 13, nombre: "LOS CEDRALES" },
    { id: 15, nombre: "MBARACAYU" },
    { id: 17, nombre: "MINGA GUAZU" },
    { id: 19, nombre: "MINGA PORA" },
    { id: 21, nombre: "NARANJAL" },
    { id: 23, nombre: "ÑACUNDAY" },
    { id: 25, nombre: "PRESIDENTE FRANCO" },
    { id: 27, nombre: "SAN ALBERTO" },
    { id: 29, nombre: "SAN CRISTOBAL" },
    { id: 30, nombre: "SANTA FE DEL PARANA" },
    { id: 31, nombre: "SANTA RITA" },
    { id: 33, nombre: "SANTA ROSA DEL MONDAY" },
    { id: 34, nombre: "TAVAPY" },
    { id: 35, nombre: "YGUAZU" },
  ],
  11: [ // CENTRAL
    { id: 0, nombre: "AREGUA" },
    { id: 1, nombre: "CAPIATA" },
    { id: 3, nombre: "FERNANDO DE LA MORA" },
    { id: 5, nombre: "GUARAMBARE" },
    { id: 7, nombre: "ITA" },
    { id: 9, nombre: "ITAUGUA" },
    { id: 11, nombre: "J. AUGUSTO SALDIVAR" },
    { id: 13, nombre: "LAMBARE" },
    { id: 15, nombre: "LIMPIO" },
    { id: 17, nombre: "LUQUE" },
    { id: 19, nombre: "MARIANO R. ALONSO" },
    { id: 21, nombre: "NUEVA ITALIA" },
    { id: 23, nombre: "ÑEMBY" },
    { id: 25, nombre: "SAN ANTONIO" },
    { id: 27, nombre: "SAN LORENZO" },
    { id: 29, nombre: "VILLA ELISA" },
    { id: 31, nombre: "VILLETA" },
    { id: 33, nombre: "YPACARAI" },
    { id: 35, nombre: "YPANE" },
  ],
  12: [ // ÑEEMBUCU
    { id: 0, nombre: "PILAR" },
    { id: 1, nombre: "ALBERDI" },
    { id: 3, nombre: "CERRITO" },
    { id: 5, nombre: "DESMOCHADOS" },
    { id: 7, nombre: "GRAL. JOSE E. DIAZ" },
    { id: 9, nombre: "GUAZU CUA" },
    { id: 11, nombre: "HUMAITA" },
    { id: 13, nombre: "ISLA UMBU" },
    { id: 15, nombre: "LAURELES" },
    { id: 17, nombre: "MAYOR J. MARTINEZ" },
    { id: 19, nombre: "PASO DE PATRIA" },
    { id: 21, nombre: "SAN JUAN BAUTISTA DEL ÑEEMBUCU" },
    { id: 23, nombre: "TACUARAS" },
    { id: 25, nombre: "VILLA FRANCA" },
    { id: 27, nombre: "VILLA OLIVA" },
    { id: 29, nombre: "VILLALBIN" },
  ],
  13: [ // AMAMBAY
    { id: 0, nombre: "PEDRO J. CABALLERO" },
    { id: 1, nombre: "BELLA VISTA" },
    { id: 3, nombre: "CAPITAN BADO" },
    { id: 4, nombre: "ZANJA PYTA" },
    { id: 5, nombre: "KARAPAI" },
    { id: 6, nombre: "CERRO CORA" },
  ],
  14: [ // CANINDEYU
    { id: 0, nombre: "SALTO DEL GUAIRA" },
    { id: 1, nombre: "CORPUS CHRISTI" },
    { id: 3, nombre: "FRANCISCO CABALLERO ALVAREZ" },
    { id: 5, nombre: "ITANARA" },
    { id: 7, nombre: "KATUETE" },
    { id: 9, nombre: "LA PALOMA" },
    { id: 11, nombre: "NUEVA ESPERANZA" },
    { id: 12, nombre: "MARACANA" },
    { id: 13, nombre: "VILLA SAN ISIDRO CURUGUATY" },
    { id: 14, nombre: "PUERTO ADELA" },
    { id: 15, nombre: "VILLA YGATIMI" },
    { id: 16, nombre: "YASY CAÑY" },
    { id: 17, nombre: "YPE JHU" },
    { id: 18, nombre: "YBYRAROVANA" },
    { id: 19, nombre: "YBY PYTA" },
    { id: 20, nombre: "LAUREL" },
  ],
  15: [ // PRESIDENTE HAYES
    { id: 0, nombre: "VILLA HAYES" },
    { id: 1, nombre: "BENJAMIN ACEVAL" },
    { id: 2, nombre: "CAMPO ACEVAL" },
    { id: 3, nombre: "FORTIN JOSE FALCON" },
    { id: 4, nombre: "GRAL. JOSE MARIA BRUGUEZ" },
    { id: 5, nombre: "NANAWA" },
    { id: 6, nombre: "NUEVA ASUNCION" },
    { id: 7, nombre: "PTO. PINASCO" },
    { id: 9, nombre: "TTE. IRALA FERNANDEZ" },
    { id: 11, nombre: "TTE. ESTEBAN MARTINEZ" },
  ],
  16: [ // ALTO PARAGUAY
    { id: 0, nombre: "FUERTE OLIMPO" },
    { id: 1, nombre: "PUERTO CASADO" },
    { id: 2, nombre: "CARMELO PERALTA" },
    { id: 3, nombre: "BAHIA NEGRA" },
  ],
  17: [ // BOQUERON
    { id: 0, nombre: "FILADELFIA" },
    { id: 1, nombre: "LOMA PLATA" },
    { id: 3, nombre: "MARISCAL ESTIGARRIBIA" },
    { id: 4, nombre: "BOQUERON" },
  ],
  18: [ // EXTERIOR
    { id: 1, nombre: "ARGENTINA" },
    { id: 2, nombre: "EE. UU." },
    { id: 3, nombre: "ESPAÑA" },
  ],
};
```

### Seccionales (`/src/data/seccionales.ts`)

Las seccionales son listas de comités/secciones por distrito. Para Capital (Asunción) hay 50 comités con variantes Jóvenes/Mayores. Para los demás distritos hay seccionales numeradas. Implementar la data completa extraída del HTML fuente.

**Ejemplo para Asunción (Departamento 0, Distrito 0):**
```typescript
export const SECCIONALES_POR_DISTRITO: Record<string, {id: number | string, nombre: string}[]> = {
  "0-0": [ // dep=0 (Capital), dist=0 (Asunción)
    { id: "1-J", nombre: "Comite 01 - Sajonia (Jóvenes)" },
    { id: "1-M", nombre: "Comite 01 - Sajonia (Mayores)" },
    { id: "2-J", nombre: "Comite 02 - San Antonio (Jóvenes)" },
    { id: "2-M", nombre: "Comite 02 - San Antonio (Mayores)" },
    // ... hasta Comite 50
  ],
  "1-0": [ // dep=1 (Concepción), dist=0
    { id: "127", nombre: "Concepcion" },
  ],
  // etc.
};
```

> **Nota de implementación:** La data de seccionales es muy extensa. Crearla como un archivo JSON separado (`/src/data/seccionales.json`) e importarlo es más práctico que hardcodear en TypeScript.

---

## Estado Global (Context)

```typescript
// /src/context/SimuladorContext.tsx

interface Partido    { id: number; nombre: string; }
interface Departamento { id: string; nombre: string; } // ej: "261.0"
interface Distrito   { id: string; nombre: string; }   // ej: "261.0.3"
interface Zona       { id: string; nombre: string; tituloUbicacion: string; } // "PARTIDO / DEPTO / DIST / ZONA"

interface SimuladorState {
  // navegación
  pantalla: 'bienvenida' | 'paso1' | 'paso2' | 'ubicaciones' | 'sufragio'
           | 'paso3' | 'paso4' | 'paso5' | 'agradecimiento';
  nivelUbicacion: 'partido' | 'departamento' | 'distrito' | 'zona';

  // selecciones
  partidoSeleccionado: Partido | null;
  departamentoSeleccionado: Departamento | null;
  distritoSeleccionado: Distrito | null;
  zonaSeleccionada: Zona | null;
  ubicacionId: string | null;  // el id numérico de la mesa, eg "1234"
}

type SimuladorAction =
  | { type: 'IR_A'; payload: SimuladorState['pantalla'] }
  | { type: 'SELECCIONAR_PARTIDO'; payload: Partido }
  | { type: 'SELECCIONAR_DEPARTAMENTO'; payload: Departamento }
  | { type: 'SELECCIONAR_DISTRITO'; payload: Distrito }
  | { type: 'SELECCIONAR_ZONA'; payload: Zona }
  | { type: 'REINICIAR' };
```

> **Nota sobre IDs:** El sitio oficial usa IDs compuestos (`data-id`). El partido tiene id numérico (261, 260, etc.). El departamento tiene `261.0`, `261.1`... El distrito tiene `261.0`, `261.1`... La zona/mesa tiene un id numérico simple que es la `ubicacion` que se pasa a `sufragio.html?ubicacion=X`.

---

## Diseño Visual — FUENTE: CSS OFICIAL (`instructivo.css`)

> **Regla:** Los valores exactos vienen del CSS oficial. No inventar colores ni layouts.

### Colores exactos
```typescript
const COLORS = {
  background: '#e6e5e4',    // body background — gris beige
  text: '#000000',          // color de todos los textos
  btnSuccess: '#5cb85c',    // "Comenzar" — Bootstrap btn-success
  btnSuccessBorder: '#4cae4c',
  btnPrimary: '#337ab7',    // "Continuar" / "Reiniciar" — Bootstrap btn-primary
  btnPrimaryBorder: '#2e6da4',
  btnDefault: '#ffffff',    // ítems de lista (partidos, departamentos, etc.)
  btnDefaultBorder: '#cccccc',
  btnDefaultText: '#333333',
  btnDefaultHover: '#e6e6e6',
};
```

### Layout — 3 zonas fijas
```
┌─────────────────────────────┐
│  HEADER  (60px fijo)        │  logo izq + texto/logo der
├─────────────────────────────┤
│                             │
│  CONTENIDO  (flex: 1)       │  imagen + texto, centrado vertical
│                             │
├─────────────────────────────┤
│  BOTÓN (position fixed,     │  centrado horizontal, bottom: 16px
│         bottom 16px)        │  height: 50px, width: 160px
└─────────────────────────────┘
```

### Header
- Altura: **60px**
- Izquierda: `img/logo_eleccion.png` (max-height 50px)
- Derecha: texto `"GUÍA RÁPIDA PARA VOTAR EN LA MÁQUINA DE VOTACIÓN"` (font-size 0.75rem) + `img/header.png`
- En mobile (≤768px): la zona derecha (`texto-tribunal`) se **oculta** (`display:none`)

### Imágenes (clase `.grafico`)
- `max-height: 42vh`
- `max-width: 80%`
- `object-fit: contain`
- Centradas horizontalmente

### Textos
- Pasos normales `h1`: `font-size: clamp(1rem, 2.5vw, 1.8em)`, color `#000`, `max-width: 80%`, centrado
- Bienvenida/Agradecimiento `h1`: `font-size: clamp(1.2rem, 3vw, 2.3em)`
- Padding inferior del contenido: **80px** (para que el botón fijo no tape el texto)

### Botones
- Tamaño: **height 50px, width 160px** (mobile ≤768px: 40px × 135px, font-size 15px)
- Posición: `position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%)`
- "Comenzar": fondo `#5cb85c` (verde Bootstrap), texto blanco
- "Continuar" / "Reiniciar": fondo `#337ab7` (azul Bootstrap), texto blanco
- Radius: Bootstrap por defecto (`border-radius: 6px`)

### Lista de ítems (Partidos / Departamentos / Distritos / Zonas)
- Cada ítem: `btn btn-default btn-lg` — fondo blanco, borde `#ccc`, texto `#333`
- Al tocar: navega inmediatamente (no hay botón "Confirmar" separado)
- **Partido**: 1 columna, `max-width: 600px`, centrado
- **Departamento / Distrito / Zona** (desktop): 2 columnas con `calc(50% - 4px)`
- **Mobile / touch** (`pointer: coarse`): siempre 1 columna al 100%
- `row-gap: 10-12px` entre ítems, sin scrollbar visible
- Título dinámico sobre la lista: `"Seleccione Partido"` → `"Seleccione el Departamento"` → `"Seleccione el Distrito"` → `"Seleccione la Zona"`

### Imágenes a descargar del sitio oficial
Guardar en `/src/assets/images/`:
| Archivo | Pantalla |
|---------|----------|
| `img/logo_eleccion.png` | Header |
| `img/header.png` | Header derecho |
| `img/maquina0_p6.png` | Bienvenida |
| `img/boleta-troquel.png` | Paso 1 |
| `img/maquina2_p6.png` | Paso 2 |
| `img/maquina_verificar_p6.png` | Paso 3 |
| `img/dobla_voto.png` | Paso 4 |
| `img/info_tinta.png` | Paso 5 |
| `img/agradecimiento.png` | Agradecimiento |

Descargar con: `curl -O "https://simuladoroficial.tsje.gov.py/img/<nombre>"` (requiere Referer header)

---

## Configuración del Proyecto

### package.json — Versiones EXACTAS que funcionan con RN 0.73.9

> **CRÍTICO:** No actualizar estas versiones sin verificar compatibilidad. Las versiones más nuevas de `react-native-screens` y `react-native-gesture-handler` usan `BaseReactPackage` y `ViewManagerWithGeneratedInterface` que solo existen en RN 0.74+.

```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-native": "0.73.9",
    "@react-navigation/native": "^6.1.17",
    "@react-navigation/stack": "^6.3.29",
    "react-native-gesture-handler": "2.14.1",
    "react-native-safe-area-context": "^4.9.0",
    "react-native-screens": "3.29.0",
    "@react-native-async-storage/async-storage": "^1.23.1"
  }
}
```

**Por qué estas versiones:**
- `react-native-screens@3.29.0` — última versión compatible con RN 0.73. La 3.30+ requiere RN 0.74+.
- `react-native-gesture-handler@2.14.1` — última compatible con RN 0.73. La 2.16+ requiere RN 0.74+ y `androidx.core:1.16.0` (incompatible con AGP 8.1.1).

### android/build.gradle (raíz)
```groovy
ext {
  buildToolsVersion = "34.0.0"
  minSdkVersion = 21
  compileSdkVersion = 34
  targetSdkVersion = 34
  ndkVersion = "25.1.8937393"
  kotlinVersion = "1.8.0"
}
```

### android/local.properties
Este archivo **NO está en git** y debe crearse manualmente en cada máquina:
```
sdk.dir=C\:\\Users\\<usuario>\\AppData\\Local\\Android\\Sdk
```
En la máquina de desarrollo actual (`manue`):
```
sdk.dir=C\:\\Users\\manue\\AppData\\Local\\Android\\Sdk
```

### Soporte de caracteres especiales
Asegurarse que todas las cadenas con caracteres especiales paraguayos (Ñ, Ã, tildes) estén en UTF-8.

---

## Funcionalidades Adicionales (Opcionales / Segunda Iteración)

1. **Contador de simulaciones** — mostrar cuántas veces ha practicado el usuario
2. **Modo tutor** — tooltips explicativos en cada paso
3. **Búsqueda de partido** — barra de búsqueda en la lista de partidos
4. **Idioma Guaraní** — opción para cambiar textos clave al guaraní
5. **Accesibilidad** — soporte para TalkBack de Android
6. **Historial** — ver las últimas simulaciones completadas (AsyncStorage)
7. **Animaciones** — transiciones suaves entre pantallas con `Animated` API nativa

---

## Consideraciones de Offline

- **Sin llamadas de red en ningún momento.** Todos los datos están en `/src/data/`.
- Las imágenes se almacenan en `/src/assets/images/` como recursos bundleados.
- AsyncStorage solo para guardar el historial de simulaciones (opcional).
- No usar `fetch`, `axios`, ni ninguna llamada HTTP.
- El bundle APK debe ser autosuficiente.

---

## Comandos de Desarrollo

```bash
# Instalar dependencias
npm install

# Iniciar Metro bundler
npx react-native start

# Correr en Android (con dispositivo/emulador conectado)
npx react-native run-android

# Generar APK release (desde la carpeta android/)
cd android
.\gradlew.bat assembleRelease          # Windows
./gradlew assembleRelease              # Linux/Mac

# APK generado en:
# android/app/build/outputs/apk/release/app-release.apk
```

### Primer setup en una máquina nueva
1. Crear `android/local.properties` con la ruta del SDK (ver sección anterior).
2. `npm install` — instala dependencias con las versiones pinneadas.
3. No ejecutar `npm update` ni cambiar versiones de `react-native-screens` o `react-native-gesture-handler` sin leer la nota de compatibilidad.

---

## Notas de Implementación Importantes

### Comportamientos exactos del JS oficial (`instructivo.js`)

1. **Sin botón "Confirmar" en listas** — Tocar un ítem avanza inmediatamente al siguiente nivel. No hay confirmación intermedia.

2. **Auto-avance si hay una sola zona** — `saltar_unica = true`: si un distrito tiene exactamente 1 zona, se selecciona automáticamente y avanza directo a `SufragioScreen` sin mostrar la lista.

3. **Departamentos filtrados por partido** — Cada partido tiene su propia `<ul data-eleccion="ID">` con solo los departamentos disponibles. Replicar esta data exactamente en `/src/data/departamentos_por_partido.ts`.

4. **Título dinámico de la pantalla Ubicaciones:**
   - Al entrar: `"Seleccione Partido"`
   - Tras elegir partido: `"Seleccione el Departamento"`
   - Tras elegir departamento: `"Seleccione el Distrito"`
   - Tras elegir distrito: `"Seleccione la Zona"`

5. **`tituloUbicacion`** — Cada zona tiene un atributo `titulo-ubicacion` con formato `"PARTIDO / DEPARTAMENTO / DISTRITO / ZONA"`. Este valor se muestra en `SufragioScreen` para identificar la ubicación seleccionada.

6. **Reiniciar** — Vuelve a Bienvenida y limpia toda la selección (`localStorage.removeItem` en el original). En React Native: `dispatch({ type: 'REINICIAR' })`.

### Técnicas React Native

7. **FlatList para listas** — La lista de partidos tiene 54 ítems, la de zonas puede superar 100. Usar siempre `FlatList` con `keyExtractor`.

8. **Sin scroll bar visible** — El CSS oficial oculta el scrollbar (`scrollbar-width: none`). En RN el scrollbar no existe en Android, comportamiento correcto por defecto.

9. **Padding inferior 80px en contenido** — Evita que el botón fijo tape el último ítem de la lista.

10. **Navegación hacia atrás** — El botón físico de Android debe ir al nivel anterior (zona→distrito→departamento→partido), no salir de la app.

11. **Caracteres especiales** — Nombres en paraguayo con Ñ, Ã, À, Ü. Todo en UTF-8, sin conversión.

12. **Orientación portrait** — Bloquear en `AndroidManifest.xml`: `android:screenOrientation="portrait"`.

### Descargar imágenes del sitio oficial

```bash
mkdir -p src/assets/images
for img in logo_eleccion.png header.png maquina0_p6.png boleta-troquel.png \
           maquina2_p6.png maquina_verificar_p6.png dobla_voto.png \
           info_tinta.png agradecimiento.png; do
  curl -s "https://simuladoroficial.tsje.gov.py/img/$img" \
    -H "Referer: https://simuladoroficial.tsje.gov.py/" \
    -o "src/assets/images/$img"
done
```
