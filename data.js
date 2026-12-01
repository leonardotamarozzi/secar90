/* ==========================================================
   DADOS DO PLANO — edite aqui para mudar dieta, treino e metas.
   Imagens: free-exercise-db (domínio público / Unlicense)
   https://github.com/yuhonas/free-exercise-db
   ========================================================== */

const IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

const METAS = {
  kcal: 2250,
  proteina: 195,
  carbo: 240,
  gordura: 55,
  fibras: 30,
  aguaMl: 3500,
  passosFase1: 8000,
  passosFase2: 10000
};

const PADRAO_CONFIG = {
  pesoInicial: 90,
  pesoMeta: 80,
  duracaoDias: 90
};

/* ---------- EXERCÍCIOS ----------
   img: pasta do exercício no free-exercise-db (sem /0.jpg). null = sem imagem.
   trocas: chaves de outros exercícios equivalentes (mesmo músculo).   */
const EXERCICIOS = {
  // ----- PEITO -----
  supino_reto: { nome: 'Supino reto (barra)', musculo: 'Peito', img: 'Barbell_Bench_Press_-_Medium_Grip',
    dica: 'Escápulas encaixadas, pés firmes no chão. Desça a barra até o meio do peito e empurre sem tirar o quadril do banco.',
    trocas: ['supino_halteres', 'flexao'] },
  supino_halteres: { nome: 'Supino reto com halteres', musculo: 'Peito', img: 'Dumbbell_Bench_Press',
    dica: 'Desça os halteres na linha do peito com cotovelos a ~45°. Suba juntando levemente os halteres.',
    trocas: ['supino_reto', 'flexao'] },
  flexao: { nome: 'Flexão de braço', musculo: 'Peito', img: 'Pushups',
    dica: 'Corpo reto da cabeça ao pé, abdômen firme. Peito quase encosta no chão. Se ficar fácil, use mochila com peso.',
    trocas: ['supino_reto', 'supino_halteres'] },
  supino_incl_halter: { nome: 'Supino inclinado com halteres', musculo: 'Peito (superior)', img: 'Incline_Dumbbell_Press',
    dica: 'Banco a 30–45°. Desça controlando até alongar o peito e empurre para cima sem bater os halteres.',
    trocas: ['supino_incl_barra', 'cross_over'] },
  supino_incl_barra: { nome: 'Supino inclinado (barra ou Smith)', musculo: 'Peito (superior)', img: 'Barbell_Incline_Bench_Press_-_Medium_Grip',
    dica: 'Banco a 30–45°. Barra desce na parte alta do peito, cotovelos levemente para dentro.',
    trocas: ['supino_incl_halter', 'supino_halteres'] },
  peck_deck: { nome: 'Peck deck (voador)', musculo: 'Peito', img: 'Butterfly',
    dica: 'Costas coladas no encosto, cotovelos levemente flexionados. Junte os braços à frente apertando o peito.',
    trocas: ['crucifixo', 'cross_over'] },
  crucifixo: { nome: 'Crucifixo com halteres', musculo: 'Peito', img: 'Dumbbell_Flyes',
    dica: 'Braços quase retos, abra até sentir alongar o peito e feche como se abraçasse uma árvore.',
    trocas: ['peck_deck', 'cross_over'] },
  cross_over: { nome: 'Crossover no cabo', musculo: 'Peito', img: 'Cable_Crossover',
    dica: 'Um pé à frente, tronco levemente inclinado. Traga as mãos juntas à frente do quadril, controlando a volta.',
    trocas: ['peck_deck', 'crucifixo'] },

  // ----- OMBRO -----
  desenv_halter: { nome: 'Desenvolvimento com halteres', musculo: 'Ombro', img: 'Seated_Dumbbell_Press',
    dica: 'Sentado, costas apoiadas. Empurre os halteres acima da cabeça sem arquear a lombar.',
    trocas: ['arnold', 'desenv_maquina'] },
  arnold: { nome: 'Desenvolvimento Arnold', musculo: 'Ombro', img: 'Arnold_Dumbbell_Press',
    dica: 'Comece com as palmas viradas para você e gire enquanto empurra para cima. Movimento controlado.',
    trocas: ['desenv_halter', 'desenv_maquina'] },
  desenv_maquina: { nome: 'Desenvolvimento na máquina', musculo: 'Ombro', img: 'Machine_Shoulder_Military_Press',
    dica: 'Ajuste o banco para as pegadas ficarem na altura dos ombros. Empurre sem travar os cotovelos.',
    trocas: ['desenv_halter', 'desenv_smith'] },
  desenv_smith: { nome: 'Desenvolvimento no Smith', musculo: 'Ombro', img: 'Smith_Machine_Overhead_Shoulder_Press',
    dica: 'Banco logo abaixo da barra. Desça até a altura do queixo e empurre sem arquear as costas.',
    trocas: ['desenv_maquina', 'desenv_halter'] },
  elev_lateral: { nome: 'Elevação lateral com halteres', musculo: 'Ombro (lateral)', img: 'Side_Lateral_Raise',
    dica: 'Cotovelos levemente flexionados, suba até a linha dos ombros. Sem balançar o tronco.',
    trocas: ['elev_lateral_cabo', 'elev_lateral_unilateral'] },
  elev_lateral_cabo: { nome: 'Elevação lateral no cabo', musculo: 'Ombro (lateral)', img: 'Standing_Low-Pulley_Deltoid_Raise',
    dica: 'Polia baixa, um braço por vez. Suba até a linha do ombro e desça devagar.',
    trocas: ['elev_lateral', 'elev_lateral_unilateral'] },
  elev_lateral_unilateral: { nome: 'Elevação lateral unilateral', musculo: 'Ombro (lateral)', img: 'One-Arm_Side_Laterals',
    dica: 'Segure em um apoio com a mão livre e incline levemente. Isola melhor o ombro.',
    trocas: ['elev_lateral', 'elev_lateral_cabo'] },
  face_pull: { nome: 'Face pull', musculo: 'Ombro (posterior)', img: 'Face_Pull',
    dica: 'Corda na polia alta. Puxe em direção ao rosto abrindo os cotovelos e apertando as escápulas.',
    trocas: ['crucifixo_inverso', 'remada_maquina'] },
  crucifixo_inverso: { nome: 'Crucifixo inverso', musculo: 'Ombro (posterior)', img: 'Reverse_Flyes',
    dica: 'Tronco inclinado à frente, abra os braços para os lados apertando as costas. Peso leve.',
    trocas: ['face_pull', 'remada_maquina'] },

  // ----- TRÍCEPS -----
  triceps_corda: { nome: 'Tríceps na corda', musculo: 'Tríceps', img: 'Triceps_Pushdown_-_Rope_Attachment',
    dica: 'Cotovelos colados ao corpo. Estenda até o fim e abra a corda embaixo.',
    trocas: ['triceps_barra', 'triceps_frances_corda'] },
  triceps_barra: { nome: 'Tríceps na polia (barra)', musculo: 'Tríceps', img: 'Triceps_Pushdown',
    dica: 'Cotovelos fixos ao lado do corpo, só o antebraço se move.',
    trocas: ['triceps_corda', 'triceps_frances_corda'] },
  triceps_testa: { nome: 'Tríceps francês / testa (barra W)', musculo: 'Tríceps', img: 'EZ-Bar_Skullcrusher',
    dica: 'Deitado, cotovelos apontando para o teto. Desça a barra em direção à testa e estenda.',
    trocas: ['triceps_frances_corda', 'supino_fechado'] },
  triceps_frances_corda: { nome: 'Tríceps francês na corda', musculo: 'Tríceps', img: 'Cable_Rope_Overhead_Triceps_Extension',
    dica: 'De costas para a polia, corda atrás da cabeça. Estenda os braços à frente/acima.',
    trocas: ['triceps_testa', 'triceps_corda'] },
  supino_fechado: { nome: 'Supino pegada fechada', musculo: 'Tríceps', img: 'Close-Grip_Barbell_Bench_Press',
    dica: 'Mãos na largura dos ombros, cotovelos perto do corpo. Desça até a parte baixa do peito.',
    trocas: ['triceps_testa', 'mergulho'] },
  mergulho: { nome: 'Mergulho nas paralelas', musculo: 'Peito / Tríceps', img: 'Dips_-_Chest_Version',
    dica: 'Desça até os cotovelos a ~90°. Se não conseguir, use a máquina assistida ou apoie os pés.',
    trocas: ['supino_fechado', 'flexao'] },

  // ----- COSTAS -----
  barra_fixa: { nome: 'Barra fixa', musculo: 'Costas', img: 'Pullups',
    dica: 'Pegada aberta, puxe o peito em direção à barra. Se não sair, use elástico ou troque pela puxada.',
    trocas: ['puxada_aberta', 'chin_up'] },
  chin_up: { nome: 'Barra fixa supinada', musculo: 'Costas / Bíceps', img: 'Chin-Up',
    dica: 'Palmas viradas para você, mãos na largura dos ombros. Suba até o queixo passar a barra.',
    trocas: ['barra_fixa', 'puxada_aberta'] },
  puxada_aberta: { nome: 'Puxada frente (aberta)', musculo: 'Costas', img: 'Wide-Grip_Lat_Pulldown',
    dica: 'Peito estufado, puxe a barra até o alto do peito levando os cotovelos para baixo.',
    trocas: ['barra_fixa', 'chin_up'] },
  remada_curvada: { nome: 'Remada curvada (barra)', musculo: 'Costas', img: 'Bent_Over_Barbell_Row',
    dica: 'Tronco inclinado ~45°, coluna neutra. Puxe a barra até o umbigo apertando as costas.',
    trocas: ['remada_cavalinho', 'remada_unilateral'] },
  remada_baixa: { nome: 'Remada baixa (cabo)', musculo: 'Costas', img: 'Seated_Cable_Rows',
    dica: 'Sentado, coluna reta. Puxe o triângulo até a barriga, segure 1 segundo e volte devagar.',
    trocas: ['remada_maquina', 'remada_unilateral'] },
  remada_unilateral: { nome: 'Remada unilateral com halter', musculo: 'Costas', img: 'One-Arm_Dumbbell_Row',
    dica: 'Joelho e mão no banco. Puxe o halter em direção ao quadril, sem girar o tronco.',
    trocas: ['remada_baixa', 'remada_maquina'] },
  remada_cavalinho: { nome: 'Remada cavalinho (T-bar)', musculo: 'Costas', img: 'T-Bar_Row_with_Handle',
    dica: 'Joelhos flexionados, coluna neutra. Puxe a pegada até o peito e controle a descida.',
    trocas: ['remada_curvada', 'remada_maquina'] },
  remada_maquina: { nome: 'Remada na máquina', musculo: 'Costas', img: 'Leverage_Iso_Row',
    dica: 'Peito apoiado, puxe as pegadas levando os cotovelos para trás.',
    trocas: ['remada_baixa', 'remada_unilateral'] },
  pullover_cabo: { nome: 'Pullover no cabo', musculo: 'Costas', img: 'Straight-Arm_Pulldown',
    dica: 'Braços quase retos, puxe a barra da altura da cabeça até a coxa, sentindo as costas.',
    trocas: ['puxada_aberta', 'remada_baixa'] },

  // ----- BÍCEPS -----
  rosca_direta: { nome: 'Rosca direta (barra)', musculo: 'Bíceps', img: 'Barbell_Curl',
    dica: 'Cotovelos parados ao lado do corpo. Suba sem balançar o tronco e desça devagar.',
    trocas: ['rosca_cabo', 'rosca_scott'] },
  rosca_martelo: { nome: 'Rosca martelo', musculo: 'Bíceps / Antebraço', img: 'Hammer_Curls',
    dica: 'Palmas viradas uma para a outra o tempo todo. Alterne ou faça os dois juntos.',
    trocas: ['rosca_cabo', 'rosca_concentrada'] },
  rosca_inclinada: { nome: 'Rosca inclinada com halteres', musculo: 'Bíceps', img: 'Incline_Dumbbell_Curl',
    dica: 'Banco a ~45°, braços pendurados atrás do tronco. Suba sem mover os ombros.',
    trocas: ['rosca_direta', 'rosca_cabo'] },
  rosca_concentrada: { nome: 'Rosca concentrada', musculo: 'Bíceps', img: 'Concentration_Curls',
    dica: 'Sentado, cotovelo apoiado na parte interna da coxa. Suba apertando o bíceps.',
    trocas: ['rosca_scott', 'rosca_martelo'] },
  rosca_scott: { nome: 'Rosca Scott', musculo: 'Bíceps', img: 'Preacher_Curl',
    dica: 'Braços apoiados no banco Scott. Não estenda totalmente o cotovelo com peso pesado.',
    trocas: ['rosca_concentrada', 'rosca_direta'] },
  rosca_cabo: { nome: 'Rosca no cabo', musculo: 'Bíceps', img: 'Standing_Biceps_Cable_Curl',
    dica: 'Polia baixa, cotovelos fixos. Tensão constante na subida e na descida.',
    trocas: ['rosca_direta', 'rosca_martelo'] },

  // ----- PERNAS -----
  agachamento: { nome: 'Agachamento livre', musculo: 'Quadríceps / Glúteo', img: 'Barbell_Full_Squat',
    dica: 'Pés na largura dos ombros, desça com o quadril para trás e o peito aberto. Joelhos na direção dos pés.',
    trocas: ['hack', 'goblet'] },
  hack: { nome: 'Hack squat (máquina)', musculo: 'Quadríceps', img: 'Hack_Squat',
    dica: 'Costas coladas no encosto. Desça até ~90° ou mais, sem tirar o calcanhar.',
    trocas: ['agachamento', 'leg_press'] },
  goblet: { nome: 'Agachamento goblet', musculo: 'Quadríceps / Glúteo', img: 'Goblet_Squat',
    dica: 'Halter ou kettlebell junto ao peito. Desça fundo mantendo o tronco ereto.',
    trocas: ['agachamento', 'bulgaro'] },
  leg_press: { nome: 'Leg press 45°', musculo: 'Quadríceps / Glúteo', img: 'Leg_Press',
    dica: 'Lombar colada no banco. Desça até ~90° nos joelhos e empurre sem travar.',
    trocas: ['hack', 'afundo'] },
  leg_press_alto: { nome: 'Leg press com pés altos', musculo: 'Glúteo / Posterior', img: 'Leg_Press',
    dica: 'Pés no alto da plataforma: trabalha mais glúteo e posterior. Lombar sempre apoiada.',
    trocas: ['hack', 'goblet'] },
  afundo: { nome: 'Afundo com halteres', musculo: 'Quadríceps / Glúteo', img: 'Dumbbell_Lunges',
    dica: 'Passo largo, desça até o joelho de trás quase tocar o chão. Tronco reto.',
    trocas: ['bulgaro', 'leg_press'] },
  bulgaro: { nome: 'Agachamento búlgaro', musculo: 'Quadríceps / Glúteo', img: 'Split_Squat_with_Dumbbells',
    dica: 'Pé de trás apoiado no banco. Desça na vertical, joelho da frente alinhado ao pé.',
    trocas: ['afundo', 'goblet'] },
  extensora: { nome: 'Cadeira extensora', musculo: 'Quadríceps', img: 'Leg_Extensions',
    dica: 'Ajuste o rolo acima do tornozelo. Estenda totalmente e segure 1 segundo em cima.',
    trocas: ['afundo', 'goblet'] },
  stiff: { nome: 'Stiff (barra)', musculo: 'Posterior / Glúteo', img: 'Stiff-Legged_Barbell_Deadlift',
    dica: 'Joelhos quase retos, leve o quadril para trás descendo a barra rente às pernas. Coluna neutra.',
    trocas: ['terra_romeno', 'good_morning'] },
  terra_romeno: { nome: 'Levantamento terra romeno', musculo: 'Posterior / Glúteo', img: 'Romanian_Deadlift',
    dica: 'Joelhos levemente flexionados, empurre o quadril para trás até sentir alongar o posterior.',
    trocas: ['stiff', 'good_morning'] },
  good_morning: { nome: 'Good morning', musculo: 'Posterior / Lombar', img: 'Good_Morning',
    dica: 'Barra nas costas, incline o tronco à frente com o quadril para trás. Peso leve, coluna neutra.',
    trocas: ['stiff', 'terra_romeno'] },
  flexora: { nome: 'Mesa flexora', musculo: 'Posterior', img: 'Lying_Leg_Curls',
    dica: 'Quadril colado no banco. Flexione até o fim e desça devagar.',
    trocas: ['flexora_sentada', 'stiff'] },
  flexora_sentada: { nome: 'Cadeira flexora', musculo: 'Posterior', img: 'Seated_Leg_Curl',
    dica: 'Trave a coxa no apoio. Flexione os joelhos até o fim e controle a volta.',
    trocas: ['flexora', 'stiff'] },
  hip_thrust: { nome: 'Hip thrust (elevação de quadril)', musculo: 'Glúteo', img: 'Barbell_Hip_Thrust',
    dica: 'Costas apoiadas no banco, barra no quadril (use protetor). Suba apertando o glúteo.',
    trocas: ['elevacao_pelvica', 'pull_through'] },
  elevacao_pelvica: { nome: 'Elevação pélvica no chão', musculo: 'Glúteo', img: 'Barbell_Glute_Bridge',
    dica: 'Deitado, pés próximos ao glúteo. Suba o quadril e segure 1 segundo em cima.',
    trocas: ['hip_thrust', 'pull_through'] },
  pull_through: { nome: 'Pull through no cabo', musculo: 'Glúteo / Posterior', img: 'Pull_Through',
    dica: 'De costas para a polia baixa, corda entre as pernas. Estenda o quadril apertando o glúteo.',
    trocas: ['hip_thrust', 'elevacao_pelvica'] },
  panturrilha_pe: { nome: 'Panturrilha em pé', musculo: 'Panturrilha', img: 'Standing_Calf_Raises',
    dica: 'Desça o calcanhar até alongar bem e suba na ponta dos pés. Pausa de 1 segundo em cima.',
    trocas: ['panturrilha_leg', 'panturrilha_sentado'] },
  panturrilha_sentado: { nome: 'Panturrilha sentado', musculo: 'Panturrilha', img: 'Seated_Calf_Raise',
    dica: 'Joelhos sob o apoio. Amplitude total, descendo devagar.',
    trocas: ['panturrilha_pe', 'panturrilha_leg'] },
  panturrilha_leg: { nome: 'Panturrilha no leg press', musculo: 'Panturrilha', img: 'Calf_Press_On_The_Leg_Press_Machine',
    dica: 'Só a ponta dos pés na plataforma. Empurre com os tornozelos, joelhos retos.',
    trocas: ['panturrilha_pe', 'panturrilha_sentado'] },

  // ----- ABDÔMEN -----
  prancha: { nome: 'Prancha', musculo: 'Abdômen', img: 'Plank',
    dica: 'Antebraços no chão, corpo reto. Contraia abdômen e glúteo. Não deixe o quadril cair.',
    trocas: ['abdominal', 'elev_pernas'] },
  abdominal: { nome: 'Abdominal crunch', musculo: 'Abdômen', img: 'Crunches',
    dica: 'Tire só os ombros do chão, sem puxar o pescoço. Solte o ar ao subir.',
    trocas: ['prancha', 'elev_pernas'] },
  elev_pernas: { nome: 'Abdominal infra (elevação de pernas)', musculo: 'Abdômen', img: 'Hanging_Leg_Raise',
    dica: 'Pendurado na barra (ou deitado), suba as pernas sem balançar. Desça devagar.',
    trocas: ['abdominal', 'prancha'] }
};

/* ---------- TREINOS ----------
   desc: descanso em segundos. comp: exercício composto. */
const TREINOS = {
  pushA: { nome: 'Push A', foco: 'Peito, ombro e tríceps', itens: [
    { ex: 'supino_reto', series: 4, reps: '6–8', desc: 120, rir: '1–2', comp: true },
    { ex: 'supino_incl_halter', series: 3, reps: '8–10', desc: 120, rir: '1–2', comp: true },
    { ex: 'desenv_halter', series: 3, reps: '8–10', desc: 90, rir: '1–2', comp: true },
    { ex: 'elev_lateral', series: 4, reps: '12–15', desc: 60, rir: '1–2' },
    { ex: 'triceps_corda', series: 3, reps: '10–12', desc: 60, rir: '1–2' },
    { ex: 'triceps_testa', series: 3, reps: '10–12', desc: 60, rir: '1–2' },
    { ex: 'prancha', series: 3, reps: '40 s', desc: 60, rir: '—' }
  ]},
  pullA: { nome: 'Pull A', foco: 'Costas e bíceps', itens: [
    { ex: 'barra_fixa', series: 4, reps: '6–10', desc: 120, rir: '1–2', comp: true },
    { ex: 'remada_curvada', series: 4, reps: '6–8', desc: 120, rir: '1–2', comp: true },
    { ex: 'remada_baixa', series: 3, reps: '10', desc: 90, rir: '1–2' },
    { ex: 'face_pull', series: 3, reps: '15', desc: 60, rir: '1–2' },
    { ex: 'rosca_direta', series: 3, reps: '8–10', desc: 60, rir: '1–2' },
    { ex: 'rosca_martelo', series: 3, reps: '10–12', desc: 60, rir: '1–2' }
  ]},
  legsA: { nome: 'Legs A', foco: 'Pernas (quadríceps)', itens: [
    { ex: 'agachamento', series: 4, reps: '6–8', desc: 150, rir: '1–2', comp: true },
    { ex: 'leg_press', series: 3, reps: '10–12', desc: 120, rir: '1–2', comp: true },
    { ex: 'stiff', series: 3, reps: '8–10', desc: 120, rir: '1–2', comp: true },
    { ex: 'extensora', series: 3, reps: '12–15', desc: 60, rir: '1–2' },
    { ex: 'panturrilha_pe', series: 4, reps: '10–15', desc: 60, rir: '1–2' },
    { ex: 'elev_pernas', series: 3, reps: '12–15', desc: 60, rir: '—' }
  ]},
  pushB: { nome: 'Push B', foco: 'Peito, ombro e tríceps', itens: [
    { ex: 'supino_incl_barra', series: 4, reps: '6–8', desc: 120, rir: '1–2', comp: true },
    { ex: 'peck_deck', series: 3, reps: '12', desc: 60, rir: '1–2' },
    { ex: 'desenv_maquina', series: 3, reps: '10', desc: 90, rir: '1–2', comp: true },
    { ex: 'elev_lateral_cabo', series: 4, reps: '12–15', desc: 60, rir: '1–2' },
    { ex: 'mergulho', series: 3, reps: '8–12', desc: 90, rir: '1–2', comp: true },
    { ex: 'triceps_corda', series: 3, reps: '12–15', desc: 60, rir: '1–2' }
  ]},
  pullB: { nome: 'Pull B', foco: 'Costas e bíceps', itens: [
    { ex: 'puxada_aberta', series: 4, reps: '8–10', desc: 120, rir: '1–2', comp: true },
    { ex: 'remada_unilateral', series: 3, reps: '8–10 cada', desc: 90, rir: '1–2', comp: true },
    { ex: 'remada_cavalinho', series: 3, reps: '10', desc: 90, rir: '1–2', comp: true },
    { ex: 'pullover_cabo', series: 3, reps: '12', desc: 60, rir: '1–2' },
    { ex: 'rosca_inclinada', series: 3, reps: '10–12', desc: 60, rir: '1–2' },
    { ex: 'rosca_concentrada', series: 3, reps: '12', desc: 60, rir: '1–2' }
  ]},
  legsB: { nome: 'Legs B', foco: 'Pernas (posterior e glúteo)', itens: [
    { ex: 'bulgaro', series: 3, reps: '8–10 cada', desc: 120, rir: '1–2', comp: true },
    { ex: 'terra_romeno', series: 3, reps: '8–10', desc: 120, rir: '1–2', comp: true },
    { ex: 'leg_press_alto', series: 3, reps: '12', desc: 90, rir: '1–2' },
    { ex: 'flexora', series: 3, reps: '10–12', desc: 60, rir: '1–2' },
    { ex: 'hip_thrust', series: 3, reps: '10', desc: 90, rir: '1–2' },
    { ex: 'panturrilha_sentado', series: 4, reps: '12–15', desc: 60, rir: '1–2' }
  ]}
};

/* ---------- CARDIO ----------
   icone: bike | esteira | inclinada | corrida | caminhada */
const CARDIOS = {
  bike35: { titulo: 'Bike', icone: 'bike', duracao: '35 min', intensidade: 'Moderada — respira mais forte, mas ainda consegue falar frases curtas.',
    passos: ['Ajuste o banco: perna quase reta embaixo.', '5 min leve para aquecer.', '25 min em ritmo moderado.', '5 min leve para desacelerar.'] },
  corridaLeve: { titulo: 'Corrida leve', icone: 'corrida', duracao: '30–35 min', intensidade: 'Leve — dá para conversar enquanto corre (zona 2).',
    passos: ['5 min caminhando rápido.', '20–25 min trotando leve (esteira ~8 km/h ou na rua).', '5 min caminhando.'] },
  inclinada: { titulo: 'Caminhada inclinada (esteira)', icone: 'inclinada', duracao: '30 min', intensidade: 'Moderada — esteira a 8–10% de inclinação, 5 km/h.',
    passos: ['Suba a inclinação aos poucos nos 3 primeiros minutos.', 'Mantenha 8–10% a 5 km/h.', 'Não segure no apoio da esteira.'] },
  intervalado: { titulo: 'Corrida intervalada', icone: 'esteira', duracao: '~30 min', intensidade: 'Alta nos tiros — 1 min forte (8/10 de esforço), 2 min caminhando.',
    passos: ['5 min de aquecimento caminhando/trotando.', '8 rodadas: 1 min forte + 2 min caminhando.', '5 min leve para desacelerar.'] },
  bikeOuCaminhada40: { titulo: 'Bike ou caminhada', icone: 'bike', duracao: '40 min', intensidade: 'Leve a moderada — ritmo confortável e constante.',
    passos: ['Escolha bike ou esteira/rua.', '40 min em ritmo confortável.', 'Use o tempo para ouvir um podcast.'] },
  caminhada30: { titulo: 'Caminhada', icone: 'caminhada', duracao: '30 min', intensidade: 'Leve — recuperação das pernas.',
    passos: ['Caminhada em ritmo normal, na esteira ou na rua.', 'Foco em soltar as pernas depois do treino de ontem.'] },
  caminhadaLonga: { titulo: 'Caminhada ao ar livre', icone: 'caminhada', duracao: '45–60 min', intensidade: 'Leve — descanso ativo.',
    passos: ['Caminhe ao ar livre em ritmo confortável.', 'Aproveite para alongar e fazer mobilidade depois.'] }
};

/* ---------- SEMANA ---------- (0 = domingo ... 6 = sábado) */
const SEMANA = [
  { dia: 'Domingo', curto: 'Dom', treino: null, cardio: 'caminhadaLonga', carne: 'Carne assada ou de panela (coxão mole em cubos)' },
  { dia: 'Segunda', curto: 'Seg', treino: 'pushA', cardio: 'bike35', carne: 'Bife de patinho grelhado' },
  { dia: 'Terça', curto: 'Ter', treino: 'pullA', cardio: 'corridaLeve', carne: 'Carne moída magra (patinho) refogada com legumes' },
  { dia: 'Quarta', curto: 'Qua', treino: 'legsA', cardio: 'inclinada', carne: 'Coxão mole ou alcatra magra' },
  { dia: 'Quinta', curto: 'Qui', treino: 'pushB', cardio: 'intervalado', carne: 'Carne moída com abóbora' },
  { dia: 'Sexta', curto: 'Sex', treino: 'pullB', cardio: 'bikeOuCaminhada40', carne: 'Maminha ou filé mignon magro' },
  { dia: 'Sábado', curto: 'Sáb', treino: 'legsB', cardio: 'caminhada30', carne: 'Almoço: bife magro · Jantar: LIVRE' }
];

/* ---------- DIETA ----------
   qtd: medida principal (colheres / caseira). troca: grupo de equivalentes. */
const REFEICOES = [
  { id: 'cafe', nome: 'Café da manhã', hora: '08:00', kcal: 440, p: 25, c: 48, g: 17, itens: [
    { alimento: 'Ovos mexidos (pouco óleo)', qtd: '3 ovos', troca: 'ovos' },
    { alimento: 'Pão integral', qtd: '2 fatias', troca: 'pao' },
    { alimento: 'Banana', qtd: '1 média', troca: 'fruta' },
    { alimento: 'Café sem açúcar', qtd: 'à vontade' }
  ]},
  { id: 'lanche', nome: 'Lanche da manhã', hora: '10:30', kcal: 265, p: 31, c: 31, g: 2, itens: [
    { alimento: 'Whey protein', qtd: '1 scoop (30 g)', troca: 'whey' },
    { alimento: 'Leite desnatado', qtd: '200 ml (1 copo)' },
    { alimento: 'Maçã', qtd: '1 média', troca: 'fruta' }
  ]},
  { id: 'almoco', nome: 'Almoço', hora: '12:30', kcal: 560, p: 54, c: 52, g: 15, itens: [
    { alimento: 'Carne bovina magra', qtd: '1 bife médio (palma da mão, ~130 g pronto) ou 5 col. sopa cheias de carne moída', troca: 'carne', colheres: 5 },
    { alimento: 'Arroz', qtd: '5 col. sopa', troca: 'carbo_almoco', colheres: 5 },
    { alimento: 'Feijão', qtd: '3 col. sopa', troca: 'feijao', colheres: 3 },
    { alimento: 'Legumes cozidos', qtd: '3 col. sopa', colheres: 3 },
    { alimento: 'Salada de folhas, tomate, pepino', qtd: 'à vontade' },
    { alimento: 'Azeite', qtd: '1 col. chá (5 ml)' }
  ]},
  { id: 'pre', nome: 'Pré-treino', hora: '15:00', kcal: 290, p: 13, c: 49, g: 5, itens: [
    { alimento: 'Pão integral', qtd: '2 fatias', troca: 'pao' },
    { alimento: 'Queijo cottage', qtd: '3 col. sopa', troca: 'cottage', colheres: 3 },
    { alimento: 'Banana', qtd: '1 média', troca: 'fruta' }
  ]},
  { id: 'jantar', nome: 'Jantar', hora: '19:30', kcal: 530, p: 54, c: 45, g: 15, itens: [
    { alimento: 'Carne bovina magra', qtd: '1 bife médio (~130 g pronto) ou 5 col. sopa cheias de carne moída', troca: 'carne', colheres: 5 },
    { alimento: 'Arroz', qtd: '4 col. sopa', troca: 'carbo_jantar', colheres: 4 },
    { alimento: 'Feijão', qtd: '3 col. sopa', troca: 'feijao', colheres: 3 },
    { alimento: 'Legumes cozidos', qtd: '3 col. sopa', colheres: 3 },
    { alimento: 'Salada de folhas', qtd: 'à vontade' },
    { alimento: 'Azeite', qtd: '1 col. chá (5 ml)' }
  ]},
  { id: 'ceia', nome: 'Ceia', hora: '22:00', kcal: 150, p: 19, c: 15, g: 2, itens: [
    { alimento: 'Iogurte grego 0%', qtd: '1 pote (170 g)', troca: 'iogurte' },
    { alimento: 'Aveia', qtd: '1 col. sopa', colheres: 1 }
  ]}
];

const TROCAS = {
  carbo_almoco: { titulo: 'Troca do arroz (almoço)', opcoes: [
    '5 col. sopa de arroz (~125 g)', '1 batata-doce média (~200 g)', '2 pedaços médios de mandioca (~130 g)', '6 col. sopa de macarrão cozido (~150 g)' ] },
  carbo_jantar: { titulo: 'Troca do arroz (jantar)', opcoes: [
    '4 col. sopa de arroz (~100 g)', '1 batata-doce pequena (~160 g)', '1 pedaço e meio de mandioca (~100 g)', '5 col. sopa de macarrão cozido (~120 g)' ] },
  carne: { titulo: 'Troca da carne', opcoes: [
    '1 bife médio de carne magra (~130 g pronto)', '5 col. sopa cheias de carne moída magra', '4 ovos + 3 claras', '1 scoop de whey + 3 ovos', '170 g de tilápia grelhada (só se você comer peixe)' ] },
  fruta: { titulo: 'Troca da fruta', opcoes: [
    '1 banana média', '1 maçã média', '1 fatia média de mamão', '1 laranja', '2 kiwis', '1 fatia grande de melão', 'Evite suco: 1 copo = 2 frutas sem fibra' ] },
  pao: { titulo: 'Troca do pão (2 fatias)', opcoes: [
    '2 fatias de pão integral', '3 col. sopa de aveia', '1 tapioca média (3 col. sopa de goma)', '1 pão francês sem miolo' ] },
  ovos: { titulo: 'Troca dos ovos', opcoes: [
    '3 ovos inteiros', '2 ovos + 3 claras', '1 scoop de whey + 1 ovo' ] },
  whey: { titulo: 'Troca do whey', opcoes: [
    '1 scoop de whey (30 g)', '2 potes de iogurte grego 0%', '3 ovos cozidos (mais gordura)' ] },
  feijao: { titulo: 'Troca do feijão', opcoes: [
    '3 col. sopa de feijão', '3 col. sopa de lentilha', '3 col. sopa de grão-de-bico' ] },
  cottage: { titulo: 'Troca do cottage', opcoes: [
    '3 col. sopa de cottage', '2 fatias finas de queijo minas frescal light', '2 ovos cozidos' ] },
  iogurte: { titulo: 'Troca do iogurte', opcoes: [
    '1 pote de iogurte grego 0% (170 g)', '200 ml de leite desnatado + ½ scoop de whey', '3 col. sopa de cottage' ] }
};

const GUIA_MEDIDAS = [
  ['1 col. sopa cheia de arroz', '≈ 25 g'],
  ['1 col. sopa de feijão (grão + caldo)', '≈ 20 g'],
  ['1 col. sopa cheia de carne moída', '≈ 25 g'],
  ['1 col. sopa de cottage', '≈ 20 g'],
  ['1 col. sopa de aveia', '≈ 15 g'],
  ['1 col. chá de azeite', '≈ 5 ml'],
  ['Bife do tamanho da palma da mão', '≈ 130 g pronto'],
  ['1 scoop de whey', '≈ 30 g']
];

const LISTA_COMPRAS = [
  '~2,4 kg de carne bovina magra (patinho, coxão mole, alcatra, maminha)',
  '21 ovos',
  '1,4 L de leite desnatado',
  '7 potes de iogurte grego 0%',
  '420 g de queijo cottage',
  'Whey (7 doses)',
  '28 fatias de pão integral',
  '~600 g de arroz',
  '~300 g de feijão',
  '14 bananas',
  '7 maçãs',
  '1 pote de aveia',
  'Verduras e legumes variados',
  'Azeite',
  'Café'
];

const FASES = [
  { de: 1, ate: 30, nome: 'Fase 1 — Adaptação', texto: 'Siga o plano à risca e aprenda as porções. Meta: 8.000 passos/dia.' },
  { de: 31, ate: 60, nome: 'Fase 2 — Ajuste', texto: 'Use as médias semanais para ajustar calorias ou cardio. Meta: 10.000 passos/dia.' },
  { de: 61, ate: 9999, nome: 'Fase 3 — Intensificação', texto: 'Se o ritmo estagnar, ajuste o déficit ou o cardio (nunca os dois juntos). 10.000 passos/dia.' }
];

const SEMANAS_DELOAD = [5, 10];

const AVISO = 'Plano educativo. Não substitui médico ou nutricionista. Se tiver pressão alta ou tomar medicamento, consulte um profissional antes de começar.';
