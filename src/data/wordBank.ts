import { WordCategory, WordEntry } from '../types/game';

export const BUILT_IN_CATEGORIES: WordCategory[] = [
  'Historia',
  'Ciencia y Espacio',
  'Animales',
  'Geografía y Países',
  'Tecnología',
  'Videojuegos',
  'Cine y Series',
  'Comida',
  'Música y Arte',
  'Deportes',
  'Fantasía y Mitología',
];

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Todas: 'Mezcla épica de todas las temáticas disponibles.',
  Historia: 'Imperios, inventos, batallas y grandes hitos humanos.',
  'Ciencia y Espacio': 'Astronomía, física, biología y grandes descubrimientos.',
  Animales: 'Fauna salvaje, criaturas marinas y especies exóticas.',
  'Geografía y Países': 'Ciudades míticas, cordilleras, ríos y naciones.',
  Tecnología: 'Informática, redes, hardware y era digital.',
  Videojuegos: 'Clásicos arcade, mecánicas y mundos legendarios.',
  'Cine y Series': 'Películas icónicas, géneros y cultura audiovisual.',
  Comida: 'Gastronomía del mundo, postres e ingredientes.',
  'Música y Arte': 'Instrumentos, corrientes artísticas y obras universales.',
  Deportes: 'Disciplinas olímpicas, torneos y términos deportivos.',
  'Fantasía y Mitología': 'Leyendas antiguas, criaturas míticas y magia.',
  Personalizada: 'Palabras creadas e importadas por ti.',
};

export const BUILT_IN_WORDS: WordEntry[] = [
  // Historia
  { id: 'his-1', word: 'RENACIMIENTO', category: 'Historia', hint: 'Movimiento cultural europeo que floreció entre los siglos XV y XVI.', difficulty: 'dificil' },
  { id: 'his-2', word: 'MESOPOTAMIA', category: 'Historia', hint: 'Región entre los ríos Tigris y Éufrates, cuna de la escritura.', difficulty: 'dificil' },
  { id: 'his-3', word: 'CARABELA', category: 'Historia', hint: 'Embarcación ligera de vela usada en las grandes travesías oceánicas.', difficulty: 'normal' },
  { id: 'his-4', word: 'FARAÓN', category: 'Historia', hint: 'Soberano supremo del antiguo Egipto considerado divino.', difficulty: 'facil' },
  { id: 'his-5', word: 'IMPRENTA', category: 'Historia', hint: 'Invención de tipos móviles que revolucionó la difusión de libros.', difficulty: 'normal' },
  { id: 'his-6', word: 'ACUEDUCTO', category: 'Historia', hint: 'Construcción romana en arcos diseñada para transportar agua.', difficulty: 'normal' },
  { id: 'his-7', word: 'SAMURÁI', category: 'Historia', hint: 'Guerrero de la élite militar del Japón feudal.', difficulty: 'facil' },
  { id: 'his-8', word: 'VIKINGO', category: 'Historia', hint: 'Navegante y explorador nórdico de la Edad Media.', difficulty: 'facil' },
  { id: 'his-9', word: 'REVOLUCIÓN', category: 'Historia', hint: 'Cambio profundo y rápido en las estructuras políticas o sociales.', difficulty: 'normal' },
  { id: 'his-10', word: 'PERGAMINO', category: 'Historia', hint: 'Lámina preparada con piel para escribir manuscritos antiguos.', difficulty: 'normal' },
  { id: 'his-11', word: 'GLADIADOR', category: 'Historia', hint: 'Combatiente armado que luchaba en los anfiteatros romanos.', difficulty: 'normal' },
  { id: 'his-12', word: 'RUTA DE LA SEDA', category: 'Historia', hint: 'Red histórica de rutas comerciales entre Asia y el Mediterráneo.', difficulty: 'dificil' },
  { id: 'his-13', word: 'ASTROLAbIO'.toUpperCase(), category: 'Historia', hint: 'Antiguo instrumento usado por navegantes para medir la altura de los astros.', difficulty: 'dificil' },
  { id: 'his-14', word: 'FEUDALISMO', category: 'Historia', hint: 'Sistema político y económico medieval basado en vasallaje y tierras.', difficulty: 'dificil' },

  // Ciencia y Espacio
  { id: 'cie-1', word: 'NEBULOSA', category: 'Ciencia y Espacio', hint: 'Nube interestelar gigante de polvo y gas donde nacen estrellas.', difficulty: 'normal' },
  { id: 'cie-2', word: 'GRAVEDAD', category: 'Ciencia y Espacio', hint: 'Fuerza invisible que mantiene a los planetas en órbita.', difficulty: 'facil' },
  { id: 'cie-3', word: 'TELESCOPIO', category: 'Ciencia y Espacio', hint: 'Instrumento óptico para observar astros lejanos.', difficulty: 'normal' },
  { id: 'cie-4', word: 'SUPERNOVA', category: 'Ciencia y Espacio', hint: 'Explosión colosal al final de la vida de una estrella.', difficulty: 'dificil' },
  { id: 'cie-5', word: 'MOLÉCULA', category: 'Ciencia y Espacio', hint: 'Unión estable de dos o más átomos.', difficulty: 'normal' },
  { id: 'cie-6', word: 'SATURNO', category: 'Ciencia y Espacio', hint: 'Gigante gaseoso famoso por sus espectaculares anillos.', difficulty: 'facil' },
  { id: 'cie-7', word: 'ASTRONAUTA', category: 'Ciencia y Espacio', hint: 'Explorador entrenado para viajar fuera de la atmósfera.', difficulty: 'normal' },
  { id: 'cie-8', word: 'FOTOSÍNTESIS', category: 'Ciencia y Espacio', hint: 'Proceso mediante el cual las plantas convierten luz en energía.', difficulty: 'dificil' },
  { id: 'cie-9', word: 'ECLIPSE', category: 'Ciencia y Espacio', hint: 'Alineación celeste en la que un astro oculta a otro.', difficulty: 'facil' },
  { id: 'cie-10', word: 'CUÁNTICA', category: 'Ciencia y Espacio', hint: 'Rama de la física que estudia lo subatómico.', difficulty: 'dificil' },
  { id: 'cie-11', word: 'COMETA', category: 'Ciencia y Espacio', hint: 'Cuerpo helado que desarrolla una cola brillante cerca del Sol.', difficulty: 'facil' },
  { id: 'cie-12', word: 'AGUJERO NEGRO', category: 'Ciencia y Espacio', hint: 'Región espacial cuya gravedad impide escapar incluso a la luz.', difficulty: 'dificil' },
  { id: 'cie-13', word: 'CROMOSOMA', category: 'Ciencia y Espacio', hint: 'Estructura celular organizada que contiene el ADN.', difficulty: 'dificil' },
  { id: 'cie-14', word: 'EXOPLANETA', category: 'Ciencia y Espacio', hint: 'Planeta que orbita una estrella fuera del sistema solar.', difficulty: 'normal' },

  // Tecnología
  { id: 'tec-1', word: 'ALGORITMO', category: 'Tecnología', hint: 'Conjunto ordenado de pasos lógicos para resolver un problema.', difficulty: 'normal' },
  { id: 'tec-2', word: 'MICROCHIP', category: 'Tecnología', hint: 'Circuito integrado diminuto que impulsa dispositivos electrónicos.', difficulty: 'normal' },
  { id: 'tec-3', word: 'CIBERSEGURIDAD', category: 'Tecnología', hint: 'Práctica de proteger redes, datos y sistemas frente a ataques.', difficulty: 'dificil' },
  { id: 'tec-4', word: 'TECLADO', category: 'Tecnología', hint: 'Periférico lleno de teclas para introducir texto y comandos.', difficulty: 'facil' },
  { id: 'tec-5', word: 'SERVIDOR', category: 'Tecnología', hint: 'Computadora dedicada a atender peticiones en una red.', difficulty: 'normal' },
  { id: 'tec-6', word: 'CÓDIGO BINARIO', category: 'Tecnología', hint: 'Sistema numérico de ceros y unos que entienden los procesadores.', difficulty: 'dificil' },
  { id: 'tec-7', word: 'SATÉLITE', category: 'Tecnología', hint: 'Dispositivo en órbita usado para GPS, clima o comunicaciones.', difficulty: 'normal' },
  { id: 'tec-8', word: 'ROBÓTICA', category: 'Tecnología', hint: 'Ingeniería enfocada en diseñar máquinas programables autónomas.', difficulty: 'normal' },
  { id: 'tec-9', word: 'PANTALLA', category: 'Tecnología', hint: 'Superficie visual donde se muestran gráficos e interfaces.', difficulty: 'facil' },
  { id: 'tec-10', word: 'ENCRIPTACIÓN', category: 'Tecnología', hint: 'Técnica para cifrar información y hacerla ilegible sin clave.', difficulty: 'dificil' },

  // Animales
  { id: 'ani-1', word: 'CAMALEÓN', category: 'Animales', hint: 'Reptil maestro del camuflaje que cambia de color.', difficulty: 'normal' },
  { id: 'ani-2', word: 'ORNITORRINCO', category: 'Animales', hint: 'Mamífero semiacuático con pico de pato que pone huevos.', difficulty: 'dificil' },
  { id: 'ani-3', word: 'PINGÜINO', category: 'Animales', hint: 'Ave marina que no vuela pero nada como un torpedo.', difficulty: 'normal' },
  { id: 'ani-4', word: 'AJOLOTE', category: 'Animales', hint: 'Anfibio mexicano famoso por regenerar sus extremidades.', difficulty: 'normal' },
  { id: 'ani-5', word: 'MURCIÉLAGO', category: 'Animales', hint: 'Único mamífero capaz de volar y orientarse por eco.', difficulty: 'normal' },
  { id: 'ani-6', word: 'JAGUAR', category: 'Animales', hint: 'El felino más grande de América.', difficulty: 'facil' },
  { id: 'ani-7', word: 'LUCIÉRNAGA', category: 'Animales', hint: 'Insecto nocturno que brilla con luz propia.', difficulty: 'normal' },
  { id: 'ani-8', word: 'DELFÍN', category: 'Animales', hint: 'Mamífero marino muy inteligente que usa ecolocalización.', difficulty: 'facil' },
  { id: 'ani-9', word: 'ESCARABAJO', category: 'Animales', hint: 'Insecto de caparazón duro venerado en el antiguo Egipto.', difficulty: 'normal' },
  { id: 'ani-10', word: 'GUACAMAYO', category: 'Animales', hint: 'Ave tropical de plumaje vibrante y pico curvo.', difficulty: 'normal' },
  { id: 'ani-11', word: 'HIPOPÓTAMO', category: 'Animales', hint: 'Gigante semiacuático africano de enorme mandíbula.', difficulty: 'dificil' },
  { id: 'ani-12', word: 'TORTUGA', category: 'Animales', hint: 'Reptil longevo que carga su casa en la espalda.', difficulty: 'facil' },
  { id: 'ani-13', word: 'COLIBRÍ', category: 'Animales', hint: 'Pequeño pájaro que puede volar hacia atrás.', difficulty: 'normal' },
  { id: 'ani-14', word: 'CALAMAR', category: 'Animales', hint: 'Cefalópodo marino con diez extremidades y tinta.', difficulty: 'facil' },

  // Geografía y Países
  { id: 'lug-1', word: 'PATAGONIA', category: 'Geografía y Países', hint: 'Región austral famosa por sus glaciares y montañas.', difficulty: 'normal' },
  { id: 'lug-2', word: 'KIOTO', category: 'Geografía y Países', hint: 'Antigua capital imperial japonesa llena de templos.', difficulty: 'facil' },
  { id: 'lug-3', word: 'CARTAGENA', category: 'Geografía y Países', hint: 'Ciudad amurallada histórica frente al mar Caribe.', difficulty: 'normal' },
  { id: 'lug-4', word: 'ISLANDIA', category: 'Geografía y Países', hint: 'Isla nórdica de volcanes, géiseres y auroras.', difficulty: 'facil' },
  { id: 'lug-5', word: 'MACHU PICCHU', category: 'Geografía y Países', hint: 'Ciudadela inca en lo alto de los Andes peruanos.', difficulty: 'dificil' },
  { id: 'lug-6', word: 'MARRUECOS', category: 'Geografía y Países', hint: 'País del norte de África famoso por sus zocos y el Sáhara.', difficulty: 'normal' },
  { id: 'lug-7', word: 'VENECIA', category: 'Geografía y Países', hint: 'Ciudad italiana construida sobre canales y góndolas.', difficulty: 'facil' },
  { id: 'lug-8', word: 'ANTÁRTIDA', category: 'Geografía y Países', hint: 'El continente más frío, seco y ventoso del planeta.', difficulty: 'normal' },
  { id: 'lug-9', word: 'AMAZONAS', category: 'Geografía y Países', hint: 'El río más caudaloso y selva tropical más extensa.', difficulty: 'facil' },
  { id: 'lug-10', word: 'ESTAMBUL', category: 'Geografía y Países', hint: 'Metrópoli histórica que une Europa y Asia.', difficulty: 'normal' },
  { id: 'lug-11', word: 'HIMALAYA', category: 'Geografía y Países', hint: 'Cordillera asiática donde se alza el monte Everest.', difficulty: 'normal' },
  { id: 'lug-12', word: 'ARCHIPIÉLAGO', category: 'Geografía y Países', hint: 'Conjunto numeroso de islas agrupadas en el mar.', difficulty: 'dificil' },

  // Videojuegos
  { id: 'vid-1', word: 'PIXEL ART', category: 'Videojuegos', hint: 'Estilo artístico retro creado punto por punto.', difficulty: 'normal' },
  { id: 'vid-2', word: 'CALABOZO', category: 'Videojuegos', hint: 'Mazmorra subterránea llena de cofres y monstruos.', difficulty: 'normal' },
  { id: 'vid-3', word: 'JOYSTICK', category: 'Videojuegos', hint: 'Palanca de control clásica de máquinas arcade.', difficulty: 'dificil' },
  { id: 'vid-4', word: 'ZELDA', category: 'Videojuegos', hint: 'Legendaria saga de aventuras en el reino de Hyrule.', difficulty: 'facil' },
  { id: 'vid-5', word: 'CARTUCHO', category: 'Videojuegos', hint: 'Formato físico clásico al que muchos soplaban antes de jugar.', difficulty: 'normal' },
  { id: 'vid-6', word: 'JEFE FINAL', category: 'Videojuegos', hint: 'El enemigo más poderoso al término de la aventura.', difficulty: 'dificil' },
  { id: 'vid-7', word: 'CONTRASEÑA', category: 'Videojuegos', hint: 'Clave secreta para guardar tu progreso en juegos retro.', difficulty: 'dificil' },
  { id: 'vid-8', word: 'ESCUDO', category: 'Videojuegos', hint: 'Pieza de equipo para bloquear golpes enemigos.', difficulty: 'facil' },
  { id: 'vid-9', word: 'MINECRAFT', category: 'Videojuegos', hint: 'Mundo abierto infinito construido con bloques.', difficulty: 'normal' },
  { id: 'vid-10', word: 'SPEEDRUN', category: 'Videojuegos', hint: 'Reto de completar un juego en el menor tiempo posible.', difficulty: 'dificil' },
  { id: 'vid-11', word: 'POCIÓN', category: 'Videojuegos', hint: 'Frasco rojo o azul para recuperar salud o maná.', difficulty: 'facil' },
  { id: 'vid-12', word: 'ARCADE', category: 'Videojuegos', hint: 'Máquina recreativa clásica de salón con fichas.', difficulty: 'facil' },

  // Cine y Series
  { id: 'cin-1', word: 'INTERSTELLAR', category: 'Cine y Series', hint: 'Viaje espacial a través de un agujero de gusano.', difficulty: 'dificil' },
  { id: 'cin-2', word: 'MATRIX', category: 'Cine y Series', hint: 'Realidad simulada donde Neo elige la píldora roja.', difficulty: 'facil' },
  { id: 'cin-3', word: 'LABERINTO', category: 'Cine y Series', hint: 'Construcción de caminos confusos popular en fantasía y cine.', difficulty: 'normal' },
  { id: 'cin-4', word: 'TITANIC', category: 'Cine y Series', hint: 'Transatlántico inolvidable en una historia de 1912.', difficulty: 'facil' },
  { id: 'cin-5', word: 'JURÁSICO', category: 'Cine y Series', hint: 'Parque temático donde los dinosaurios vuelven a la vida.', difficulty: 'normal' },
  { id: 'cin-6', word: 'INCEPTION', category: 'Cine y Series', hint: 'Ladrones que se infiltran en sueños dentro de sueños.', difficulty: 'dificil' },
  { id: 'cin-7', word: 'COCO', category: 'Cine y Series', hint: 'Película animada inspirada en el Día de Muertos.', difficulty: 'facil' },
  { id: 'cin-8', word: 'PALOMITAS', category: 'Cine y Series', hint: 'Acompañamiento crujiente indispensable en la sala.', difficulty: 'normal' },
  { id: 'cin-9', word: 'BANDA SONORA', category: 'Cine y Series', hint: 'Música original compuesta para acompañar una película.', difficulty: 'dificil' },
  { id: 'cin-10', word: 'CLACQUETA'.replace('CQ', 'Q'), category: 'Cine y Series', hint: 'Pizarra con bisagra que suena al iniciar cada toma.', difficulty: 'normal' },

  // Comida
  { id: 'com-1', word: 'GUACAMOLE', category: 'Comida', hint: 'Salsa cremosa preparada con aguacate, limón y cilantro.', difficulty: 'normal' },
  { id: 'com-2', word: 'EMPANADA', category: 'Comida', hint: 'Masa horneada o frita rellena de carne, queso o verduras.', difficulty: 'facil' },
  { id: 'com-3', word: 'CROISSANT', category: 'Comida', hint: 'Pieza de panadería francesa en forma de media luna.', difficulty: 'dificil' },
  { id: 'com-4', word: 'CHOCOLATE', category: 'Comida', hint: 'Delicia dulce elaborada a partir del grano de cacao.', difficulty: 'facil' },
  { id: 'com-5', word: 'TORTILLA', category: 'Comida', hint: 'Clásico de papas y huevo o base del taco mexicano.', difficulty: 'facil' },
  { id: 'com-6', word: 'PISTACHO', category: 'Comida', hint: 'Fruto seco verde encerrado en una cáscara entreabierta.', difficulty: 'normal' },
  { id: 'com-7', word: 'TIRAMISÚ', category: 'Comida', hint: 'Postre italiano con capas de café, cacao y mascarpone.', difficulty: 'normal' },
  { id: 'com-8', word: 'GAZPACHO', category: 'Comida', hint: 'Sopa fría andaluza a base de tomate y pimiento.', difficulty: 'normal' },
  { id: 'com-9', word: 'CEVICHE', category: 'Comida', hint: 'Pescado marinado en cítricos con cebolla y ají.', difficulty: 'facil' },
  { id: 'com-10', word: 'ALCACHOFA', category: 'Comida', hint: 'Hortaliza de hojas superpuestas y corazón tierno.', difficulty: 'dificil' },

  // Música y Arte
  { id: 'mus-1', word: 'SINFONÍA', category: 'Música y Arte', hint: 'Composición musical extensa escrita para gran orquesta.', difficulty: 'normal' },
  { id: 'mus-2', word: 'ACUARELA', category: 'Música y Arte', hint: 'Técnica pictórica que diluye pigmentos en agua.', difficulty: 'normal' },
  { id: 'mus-3', word: 'SAXOFÓN', category: 'Música y Arte', hint: 'Instrumento de viento metal fundamental en el jazz.', difficulty: 'normal' },
  { id: 'mus-4', word: 'ESCULTURA', category: 'Música y Arte', hint: 'Arte de modelar o tallar piedra, madera o metal.', difficulty: 'facil' },
  { id: 'mus-5', word: 'PENTAGRAMA', category: 'Música y Arte', hint: 'Conjunto de cinco líneas paralelas donde se escriben notas.', difficulty: 'dificil' },
  { id: 'mus-6', word: 'SURREALISMO', category: 'Música y Arte', hint: 'Vanguardia artística inspirada en los sueños y el inconsciente.', difficulty: 'dificil' },
  { id: 'mus-7', word: 'GUITARRA', category: 'Música y Arte', hint: 'Instrumento de seis cuerdas con caja de resonancia.', difficulty: 'facil' },
  { id: 'mus-8', word: 'LIENZO', category: 'Música y Arte', hint: 'Tela tensada sobre un bastidor usada para pintar al óleo.', difficulty: 'facil' },
  { id: 'mus-9', word: 'METRÓNOMO', category: 'Música y Arte', hint: 'Aparato que marca con precisión el pulso o tempo musical.', difficulty: 'dificil' },
  { id: 'mus-10', word: 'MURALISMO', category: 'Música y Arte', hint: 'Corriente artística que plasma grandes obras sobre paredes.', difficulty: 'normal' },

  // Deportes
  { id: 'dep-1', word: 'MARATÓN', category: 'Deportes', hint: 'Carrera de resistencia de cuarenta y dos kilómetros.', difficulty: 'normal' },
  { id: 'dep-2', word: 'BALONCESTO', category: 'Deportes', hint: 'Deporte de equipo donde se encesta un balón en un aro.', difficulty: 'normal' },
  { id: 'dep-3', word: 'ESGRIMA', category: 'Deportes', hint: 'Deporte de combate elegante con florete, espada o sable.', difficulty: 'facil' },
  { id: 'dep-4', word: 'PENALTI', category: 'Deportes', hint: 'Tiro directo frente al portero tras falta en el área.', difficulty: 'facil' },
  { id: 'dep-5', word: 'ATLETISMO', category: 'Deportes', hint: 'Conjunto de pruebas de pista, saltos y lanzamientos.', difficulty: 'normal' },
  { id: 'dep-6', word: 'TRIATLÓN', category: 'Deportes', hint: 'Competición que combina natación, ciclismo y carrera.', difficulty: 'normal' },
  { id: 'dep-7', word: 'BÁDMINTON', category: 'Deportes', hint: 'Juego de raqueta que golpea un volante con plumas.', difficulty: 'dificil' },
  { id: 'dep-8', word: 'OLIMPIADAS', category: 'Deportes', hint: 'Evento deportivo internacional celebrado cada cuatro años.', difficulty: 'normal' },
  { id: 'dep-9', word: 'AJEDREZ', category: 'Deportes', hint: 'Juego de estrategia sobre sesenta y cuatro casillas.', difficulty: 'facil' },
  { id: 'dep-10', word: 'VELÓDROMO', category: 'Deportes', hint: 'Pista ovalada con peralte diseñada para ciclismo.', difficulty: 'dificil' },

  // Fantasía y Mitología
  { id: 'fan-1', word: 'EXCALIBUR', category: 'Fantasía y Mitología', hint: 'Espada legendaria asociada al rey Arturo.', difficulty: 'dificil' },
  { id: 'fan-2', word: 'MINOTAURO', category: 'Fantasía y Mitología', hint: 'Criatura con cuerpo de hombre y cabeza de toro en Creta.', difficulty: 'normal' },
  { id: 'fan-3', word: 'DRAGÓN', category: 'Fantasía y Mitología', hint: 'Bestia alada que custodia tesoros y exhala fuego.', difficulty: 'facil' },
  { id: 'fan-4', word: 'GRIMORIO', category: 'Fantasía y Mitología', hint: 'Libro antiguo de hechizos y conocimientos arcanos.', difficulty: 'normal' },
  { id: 'fan-5', word: 'CENTAURO', category: 'Fantasía y Mitología', hint: 'Ser mitológico mitad humano y mitad caballo.', difficulty: 'normal' },
  { id: 'fan-6', word: 'VALQUIRIA', category: 'Fantasía y Mitología', hint: 'Guerrera nórdica que guía a los caídos al Valhalla.', difficulty: 'dificil' },
  { id: 'fan-7', word: 'FÉNIX', category: 'Fantasía y Mitología', hint: 'Ave inmortal que renace de sus propias cenizas.', difficulty: 'facil' },
  { id: 'fan-8', word: 'ALQUIMIA', category: 'Fantasía y Mitología', hint: 'Arte antiguo que buscaba la piedra filosofal.', difficulty: 'normal' },
  { id: 'fan-9', word: 'HECHICERO', category: 'Fantasía y Mitología', hint: 'Maestro de la magia que conjura con bastón y runas.', difficulty: 'normal' },
  { id: 'fan-10', word: 'POSEIDÓN', category: 'Fantasía y Mitología', hint: 'Dios griego de los mares armado con un tridente.', difficulty: 'normal' },
  { id: 'fan-11', word: 'SIRENA', category: 'Fantasía y Mitología', hint: 'Criatura marina cuyo canto hechizaba a los marineros.', difficulty: 'facil' },
  { id: 'fan-12', word: 'KRAKEN', category: 'Fantasía y Mitología', hint: 'Monstruo marino colosal de múltiples tentáculos.', difficulty: 'facil' },
];

export function normalizeLetter(char: string): string {
  const upper = char.toUpperCase();
  switch (upper) {
    case 'Á':
    case 'À':
    case 'Â':
    case 'Ä':
      return 'A';
    case 'É':
    case 'È':
    case 'Ê':
    case 'Ë':
      return 'E';
    case 'Í':
    case 'Ì':
    case 'Î':
    case 'Ï':
      return 'I';
    case 'Ó':
    case 'Ò':
    case 'Ô':
    case 'Ö':
      return 'O';
    case 'Ú':
    case 'Ù':
    case 'Û':
    case 'Ü':
      return 'U';
    default:
      return upper;
  }
}

export function sanitizeWordInput(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase()
    .replace(/[^A-ZÑÁÉÍÓÚÜ\s]/g, '');
}

export function isGuessableChar(char: string): boolean {
  return /^[A-ZÑÁÉÍÓÚÜ]$/i.test(char);
}

export function getUniqueNormalizedLetters(word: string): string[] {
  const set = new Set<string>();
  for (const ch of word) {
    if (isGuessableChar(ch)) {
      set.add(normalizeLetter(ch));
    }
  }
  return Array.from(set);
}

export function encodeChallengeToken(payload: { word: string; hint?: string; from?: string }): string {
  const json = JSON.stringify({
    w: sanitizeWordInput(payload.word),
    h: (payload.hint || '').trim().slice(0, 120),
    f: (payload.from || '').trim().slice(0, 24),
  });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeChallengeToken(token: string): { word: string; hint: string; from: string } | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    const cleanWord = sanitizeWordInput(String(parsed.w || ''));
    if (cleanWord.replace(/\s/g, '').length < 2) return null;
    return {
      word: cleanWord,
      hint: String(parsed.h || '').trim(),
      from: String(parsed.f || '').trim(),
    };
  } catch {
    return null;
  }
}
