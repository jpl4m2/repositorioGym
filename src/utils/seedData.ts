import * as SQLite from 'expo-sqlite';

const EXERCISES = [
  // Pecho
  { name: 'Press de Banca', muscle_group: 'Pecho', description: 'Acostado en un banco, baja la barra al pecho con control. Mantén los pies en el suelo, los omóplatos retraídos y los codos a 45-75° del cuerpo. Empuja la barra hacia arriba hasta extender los brazos completamente. Ideal para desarrollar la masa del pecho.' },
  { name: 'Press de Banca Inclinado', muscle_group: 'Pecho', description: 'Similar al press de banca pero con el banco inclinado 30-45°. Activa más la parte superior del pecho. Controla la bajada y empuja de forma explosiva hacia arriba.' },
  { name: 'Aperturas con Mancuernas', muscle_group: 'Pecho', description: 'Acostado en banco plano, con mancuernas en cada mano y codos ligeramente doblados. Baja los brazos en arco hasta el nivel del pecho y sube como si abrazaras un árbol. Excelente para estirar y contraer el pecho.' },
  { name: 'Fondos en Paralelas', muscle_group: 'Pecho', description: 'Apóyate en las barras paralelas y baja el cuerpo doblando los codos hasta 90°. Inclínate levemente hacia adelante para mayor activación del pecho. Empuja hasta subir. Puedes agregar peso con un cinturón.' },
  { name: 'Press de Pecho en Máquina', muscle_group: 'Pecho', description: 'Siéntate en la máquina con los respaldos ajustados. Empuja las manijas hacia adelante extendiendo los brazos y controla la vuelta. Más seguro que la barra, ideal para aislar el pecho.' },
  { name: 'Cruce de Poleas', muscle_group: 'Pecho', description: 'De pie entre dos poleas altas, toma una manija en cada mano. Lleva las manos hacia el centro y ligeramente hacia abajo en arco. Mantén una ligera inclinación del torso. Excelente para definición del pecho.' },

  // Espalda
  { name: 'Dominadas', muscle_group: 'Espalda', description: 'Cuelga de una barra con agarre prono (palmas hacia afuera). Tira de tu cuerpo hacia arriba llevando el pecho a la barra, luego baja con control. Activa espalda ancha, bíceps y core. Una de las mejores para espalda.' },
  { name: 'Remo con Barra', muscle_group: 'Espalda', description: 'Con la espalda inclinada a 45°, agarra la barra con agarre prono. Tira de la barra hacia el abdomen retrayendo los omóplatos. Controla la bajada. Trabaja la espalda media y baja junto con trapecios.' },
  { name: 'Jalón al Pecho', muscle_group: 'Espalda', description: 'Sentado en la máquina, agarra la barra con agarre amplio. Tira hacia abajo llevando la barra al pecho mientras llevas los codos hacia los costados. No te inclines demasiado hacia atrás. Trabaja la espalda ancha.' },
  { name: 'Remo en Máquina', muscle_group: 'Espalda', description: 'Siéntate con el pecho en el soporte de la máquina. Tira de las manijas hacia ti retrayendo los omóplatos. Mantén la espalda erguida y controla el movimiento. Excelente para espalda media y romboides.' },
  { name: 'Peso Muerto', muscle_group: 'Espalda', description: 'Con barra en el suelo, agáchate con espalda recta y agarra la barra. Empuja el suelo y sube la cadera y los hombros al mismo tiempo. Mantén la barra cerca del cuerpo. Trabaja toda la cadena posterior: espalda, glúteos y piernas.' },
  { name: 'Hiperextensiones', muscle_group: 'Espalda', description: 'En el banco de hiperextensiones, dobla el torso hacia abajo y luego sube hasta alinear con las piernas. No hiperextiendas la espalda baja. Trabaja la zona lumbar, glúteos e isquiotibiales.' },

  // Piernas
  { name: 'Sentadilla con Barra', muscle_group: 'Piernas', description: 'Con la barra en los trapecios, baja flexionando rodillas y caderas hasta que los muslos queden paralelos al suelo. Mantén la espalda recta, el pecho arriba y las rodillas alineadas con los pies. El rey de los ejercicios de pierna.' },
  { name: 'Prensa de Piernas', muscle_group: 'Piernas', description: 'Siéntate en la máquina con los pies en la plataforma a la anchura de los hombros. Baja la plataforma hasta 90° en las rodillas y empuja hasta casi extender (no bloquees). Ajusta la posición de los pies para activar diferentes zonas.' },
  { name: 'Extensión de Cuádriceps', muscle_group: 'Piernas', description: 'Sentado en la máquina, coloca los tobillos bajo el rodillo y extiende las piernas hasta arriba. Mantén un segundo y baja con control. Aísla perfectamente el cuádriceps. No uses exceso de peso para proteger las rodillas.' },
  { name: 'Curl de Isquiotibiales', muscle_group: 'Piernas', description: 'Acostado boca abajo en la máquina, coloca los tobillos bajo el rodillo y dobla las rodillas llevando los talones hacia los glúteos. Baja con control. Trabaja específicamente los isquiotibiales.' },
  { name: 'Zancadas', muscle_group: 'Piernas', description: 'De pie con mancuernas o barra, da un paso largo hacia adelante y baja la rodilla trasera casi al suelo. Empuja con el pie delantero para volver. Trabaja cuádriceps, glúteos e isquiotibiales con énfasis en el equilibrio.' },
  { name: 'Sentadilla Goblet', muscle_group: 'Piernas', description: 'Sostén una mancuerna o kettlebell al pecho con ambas manos. Realiza una sentadilla profunda manteniendo el torso erguido. Excelente para practicar la técnica de sentadilla y trabajar el core.' },

  // Hombros
  { name: 'Press Militar con Barra', muscle_group: 'Hombros', description: 'De pie o sentado, empuja la barra desde el nivel de los hombros hasta arriba de la cabeza. No arquees la espalda. Al bajar, la barra debe quedar frente a la cara. Trabaja los tres haces del deltoides.' },
  { name: 'Elevaciones Laterales', muscle_group: 'Hombros', description: 'De pie con mancuernas a los lados, levanta los brazos hasta la altura de los hombros con los codos ligeramente doblados. No uses impulso. Controla la bajada. Aísla el deltoides lateral para dar amplitud.' },
  { name: 'Elevaciones Frontales', muscle_group: 'Hombros', description: 'De pie, levanta las mancuernas hacia el frente hasta la altura de los hombros con los brazos casi rectos. Alterna brazos o hazlo simultáneo. Trabaja el deltoides anterior.' },
  { name: 'Vuelos Posteriores', muscle_group: 'Hombros', description: 'Inclinado hacia adelante con la espalda paralela al suelo, levanta los brazos hacia los lados abriendo como alas. Activa el deltoides posterior, romboides y trapecios. Fundamental para el equilibrio muscular del hombro.' },
  { name: 'Press de Hombros en Máquina', muscle_group: 'Hombros', description: 'Sentado en la máquina, empuja las manijas hacia arriba y controla la bajada hasta los hombros. Más seguro que el press libre para principiantes o cuando se trabaja con mucho peso.' },

  // Biceps
  { name: 'Curl con Barra', muscle_group: 'Biceps', description: 'De pie, agarra la barra con agarre supino (palmas arriba). Dobla los codos levantando la barra hasta los hombros sin mover los codos hacia adelante. Baja con control. El ejercicio básico para bíceps.' },
  { name: 'Curl con Mancuernas', muscle_group: 'Biceps', description: 'De pie o sentado, realiza el curl alternando brazos o simultáneamente. Al subir, gira la muñeca hacia afuera (supinación) para mayor contracción. Permite mayor rango de movimiento que la barra.' },
  { name: 'Curl Martillo', muscle_group: 'Biceps', description: 'Igual que el curl con mancuernas pero con las palmas enfrentadas (agarre neutro) durante todo el movimiento. Trabaja el braquial y braquiorradial además del bíceps. Da grosor al brazo.' },
  { name: 'Curl en Banco Scott', muscle_group: 'Biceps', description: 'Apoya los brazos en el soporte inclinado del banco Scott. Realiza el curl sin posibilidad de hacer trampa con el cuerpo. Aísla perfectamente los bíceps eliminando el movimiento del torso.' },

  // Triceps
  { name: 'Press Francés', muscle_group: 'Triceps', description: 'Acostado en banco, sostén la barra EZ o mancuernas con brazos extendidos. Dobla los codos bajando el peso hacia la frente o detrás de la cabeza, luego extiende. Trabaja la cabeza larga del tríceps.' },
  { name: 'Fondos en Banco', muscle_group: 'Triceps', description: 'Con las manos en un banco detrás y los pies en el suelo o en otro banco, baja el cuerpo doblando los codos y sube empujando. Mantén el cuerpo cerca del banco. Excelente para tríceps con peso corporal.' },
  { name: 'Extensión de Tríceps en Polea', muscle_group: 'Triceps', description: 'De pie frente a la polea alta, tira de la cuerda o barra hacia abajo hasta extender completamente los brazos. Mantén los codos cerca del cuerpo y quietos. Aísla perfectamente el tríceps.' },
  { name: 'Patada de Tríceps', muscle_group: 'Triceps', description: 'Inclinado hacia adelante con una mancuerna, lleva el codo a 90° y extiende el brazo hacia atrás hasta que quede paralelo al suelo. Regresa con control. Excelente para la definición del tríceps.' },

  // Core
  { name: 'Plancha', muscle_group: 'Core', description: 'Apóyate sobre los antebrazos y puntillas de los pies. Mantén el cuerpo recto como una tabla, sin hundir la cadera ni elevarla. Mantén la posición el tiempo requerido. Trabaja todo el core isométricamente.' },
  { name: 'Crunches Abdominales', muscle_group: 'Core', description: 'Acostado boca arriba, rodillas dobladas, manos detrás de la cabeza. Eleva solo los hombros del suelo contrayendo el abdomen. No jales el cuello. Mantén la zona lumbar en contacto con el suelo.' },
  { name: 'Elevación de Piernas', muscle_group: 'Core', description: 'Acostado en banco o en el suelo, eleva las piernas rectas hasta los 90° y baja sin tocar el suelo. Trabaja el abdomen inferior. Puedes doblar ligeramente las rodillas si es muy difícil.' },
  { name: 'Rueda Abdominal', muscle_group: 'Core', description: 'Arrodillado, sostén la rueda abdominal con ambas manos. Extiende los brazos rodando hacia adelante hasta casi tocar el suelo con el pecho y regresa contrayendo el core. Muy exigente, perfecto para el core completo.' },
  { name: 'Russian Twist', muscle_group: 'Core', description: 'Sentado con las rodillas dobladas y el torso inclinado a 45°, gira el torso de lado a lado sosteniendo una mancuerna o plato. Mantén la espalda recta. Trabaja los oblicuos y el core rotacional.' },

  // Gluteos
  { name: 'Hip Thrust', muscle_group: 'Gluteos', description: 'Apoya los hombros en un banco, coloca la barra sobre las caderas. Baja las caderas hacia el suelo y empuja hacia arriba contrayendo los glúteos. Mantén los pies planos y las rodillas a 90°. El mejor para los glúteos.' },
  { name: 'Peso Muerto Rumano', muscle_group: 'Gluteos', description: 'De pie con barra o mancuernas, baja el peso deslizándolo por las piernas mientras mantienes la espalda recta y las rodillas ligeramente dobladas. Siente el estiramiento en isquiotibiales y glúteos. Sube apretando los glúteos.' },
  { name: 'Abducción de Cadera en Máquina', muscle_group: 'Gluteos', description: 'Sentado en la máquina con las piernas juntas, separa las piernas contra la resistencia. Mantén un segundo en la posición abierta y vuelve con control. Trabaja el glúteo medio, fundamental para estabilidad.' },

  // Cardio
  { name: 'Cinta de Correr', muscle_group: 'Cardio', description: 'Camina o corre en la cinta a la velocidad e inclinación deseadas. Ideal para cardio de baja a alta intensidad. Puedes hacer intervalos alternando velocidad. Mantén buena postura y no te apoyes en los laterales.' },
  { name: 'Bicicleta Estática', muscle_group: 'Cardio', description: 'Pedalea a ritmo constante o en intervalos de alta intensidad. Ajusta la resistencia según tu nivel. Bajo impacto en las articulaciones, ideal para recuperación activa o cardio general.' },
  { name: 'Elíptica', muscle_group: 'Cardio', description: 'Ejercicio cardiovascular de bajo impacto que simula correr sin el impacto en las articulaciones. Trabaja tanto el tren superior como el inferior. Ajusta la resistencia y la inclinación para variar la intensidad.' },
  { name: 'Remo Ergómetro', muscle_group: 'Cardio', description: 'Siéntate en el remo, tira del manillar llevando los codos hacia los costados mientras extiendes las piernas. Trabaja el 86% de los músculos del cuerpo. Excelente cardio de alta intensidad y bajo impacto articular.' },
  { name: 'Saltar a la Cuerda', muscle_group: 'Cardio', description: 'Salta la cuerda con los pies juntos o alternando. Mantén los codos cerca del cuerpo y gira la cuerda con las muñecas. Excelente para coordinación, cardio y tren inferior. Comienza despacio y aumenta el ritmo.' },
];

export async function seedExercises(db: SQLite.SQLiteDatabase): Promise<void> {
  for (const ex of EXERCISES) {
    await db.runAsync(
      'INSERT OR IGNORE INTO exercises (name, muscle_group, description) VALUES (?, ?, ?)',
      [ex.name, ex.muscle_group, ex.description]
    );
  }
}
