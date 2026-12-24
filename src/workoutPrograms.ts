// Gerado a partir do PDF "Treino de hipertrofia baseado em evidências" (8 programas). Editar com cuidado.
import type { ModeloTreino } from './workoutTemplates';

export const PROGRAMAS: ModeloTreino[] = [
  {
    "id": "p1",
    "nome": "P1 · Corpo inteiro 2×",
    "resumo": "2 dias de musculação (segunda e quinta) mais cardio moderado. Dose mínima para começar: fica abaixo de 10 séries por músculo de propósito. Use RIR 2–3.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Séries por músculo/semana: 6–8. Cardio por semana: 150 min moderado."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P1 · Treino A – Corpo inteiro 2×",
        "exercicios": "Agachamento livre 3×6-10 · RIR 2-3 · 2 min\nSupino reto 4×6-10 · RIR 2-3 · 2 min\nPuxada na frente 4×8-12 · RIR 2-3 · 2 min\nCadeira flexora 3×8-12 · RIR 2-3 · 90 s\nRosca direta 2×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 3×8-15 · RIR 2-3 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 45 min",
        "exercicios": "Cardio contínuo moderado de 45 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      },
      {
        "tipo": "strength",
        "rotulo": "P1 · Treino B – Corpo inteiro 2×",
        "exercicios": "Leg press 3×8-12 · RIR 2-3 · 2 min\nTerra romeno 3×8-10 · RIR 2-3 · 2 min\nSupino inclinado com halteres 4×8-12 · RIR 2-3 · 2 min\nRemada baixa 4×8-12 · RIR 2-3 · 2 min\nElevação lateral 3×10-20 · RIR 2-3 · 90 s\nTríceps francês 2×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 3×10-15 · RIR 2-3 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 45 min",
        "exercicios": "Cardio contínuo moderado de 45 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 60 min",
        "exercicios": "Cardio contínuo moderado de 60 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      }
    ]
  },
  {
    "id": "p2",
    "nome": "P2 · Corpo inteiro 3×",
    "resumo": "3 dias de musculação (segunda, quarta e sexta), com cardio moderado nos dias livres. Mesma lógica do P1, com mais volume. Comece com RIR 2–3.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Séries por músculo/semana: 7–10,5. Cardio por semana: 150 min moderado."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P2 · Treino A – Corpo inteiro 3×",
        "exercicios": "Agachamento livre 3×6-10 · RIR 2-3 · 2 min\nSupino reto 4×6-10 · RIR 2-3 · 2 min\nPuxada na frente 4×8-12 · RIR 2-3 · 2 min\nCadeira flexora 3×8-12 · RIR 2-3 · 90 s\nElevação lateral 3×10-20 · RIR 2-3 · 90 s\nRosca inclinada 2×10-15 · RIR 2-3 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 45 min",
        "exercicios": "Cardio contínuo moderado de 45 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "strength",
        "rotulo": "P2 · Treino B – Corpo inteiro 3×",
        "exercicios": "Terra romeno 3×8-10 · RIR 2-3 · 2 min\nLeg press 3×8-12 · RIR 2-3 · 2 min\nDesenvolvimento com halteres 3×8-12 · RIR 2-3 · 2 min\nRemada baixa 3×8-12 · RIR 2-3 · 2 min\nTríceps francês 3×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 4×8-15 · RIR 2-3 · 90 s\nCrucifixo na máquina 2×10-15 · RIR 2-3 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 45 min",
        "exercicios": "Cardio contínuo moderado de 45 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "strength",
        "rotulo": "P2 · Treino C – Corpo inteiro 3×",
        "exercicios": "Agachamento hack 3×8-12 · RIR 2-3 · 2 min\nSupino inclinado com halteres 4×8-12 · RIR 2-3 · 2 min\nRemada com apoio no peito 3×8-12 · RIR 2-3 · 2 min\nElevação pélvica 3×8-12 · RIR 2-3 · 2 min\nCadeira flexora 3×10-15 · RIR 2-3 · 90 s\nRosca direta 2×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 3×10-15 · RIR 2-3 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 60 min",
        "exercicios": "Cardio contínuo moderado de 60 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      }
    ]
  },
  {
    "id": "p3",
    "nome": "P3 · Rápido com bi-sets",
    "resumo": "3 dias de musculação com bi-sets (segunda, quarta e sexta), em 45–50 min, e cardio vigoroso curto nos dias livres. Cada par junta músculos opostos ou distantes, o que poupa tempo; o esforço percebido é maior.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "Bi-sets: faça o exercício \"a\" e o \"b\" em sequência e descanse só depois do par.",
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Séries por músculo/semana: 6–11,5. Cardio por semana: 75 min vigoroso."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P3 · Treino A – Rápido com bi-sets",
        "exercicios": "1a. Supino reto 4×6-10 · RIR 1-3\n1b. Puxada na frente 4×8-12 · RIR 1-3 · 2 min\n2a. Agachamento livre 3×6-10 · RIR 1-3\n2b. Cadeira flexora 3×10-15 · RIR 0-2 · 90 s\n3a. Elevação lateral 3×12-20 · RIR 0-2\n3b. Panturrilha em pé 3×10-15 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio vigoroso – 25 min",
        "exercicios": "Cardio vigoroso de 25 min. Intensidade vigorosa: só saem poucas palavras antes de respirar. Um minuto vigoroso vale por dois moderados."
      },
      {
        "tipo": "strength",
        "rotulo": "P3 · Treino B – Rápido com bi-sets",
        "exercicios": "1a. Supino na máquina 3×8-12 · RIR 1-3\n1b. Remada baixa 3×8-12 · RIR 1-3 · 2 min\n2a. Terra romeno 3×8-10 · RIR 1-3\n2b. Cadeira extensora 3×10-15 · RIR 0-2 · 90 s\n3a. Rosca inclinada 3×10-15 · RIR 0-2\n3b. Tríceps francês 3×10-15 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio vigoroso – 25 min",
        "exercicios": "Cardio vigoroso de 25 min. Intensidade vigorosa: só saem poucas palavras antes de respirar. Um minuto vigoroso vale por dois moderados."
      },
      {
        "tipo": "strength",
        "rotulo": "P3 · Treino C – Rápido com bi-sets",
        "exercicios": "1a. Supino inclinado com halteres 4×8-12 · RIR 1-3\n1b. Remada com apoio no peito 4×8-12 · RIR 1-3 · 2 min\n2a. Agachamento búlgaro 3×8-12 · RIR 1-3\n2b. Cadeira flexora 3×10-15 · RIR 0-2 · 90 s\n3a. Elevação lateral 3×12-20 · RIR 0-2\n3b. Panturrilha em pé 3×10-15 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio vigoroso – 25 min",
        "exercicios": "Cardio vigoroso de 25 min. Intensidade vigorosa: só saem poucas palavras antes de respirar. Um minuto vigoroso vale por dois moderados."
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      }
    ]
  },
  {
    "id": "p4",
    "nome": "P4 · Superior/inferior 4×",
    "resumo": "4 dias de musculação (superior e inferior, 2× cada), com intervalado e cardio moderado. Cada músculo treina 2 vezes, com 8 a 14 séries na semana.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "Para ganhar tempo, junte rosca e tríceps em bi-set.",
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Intervalado: 4 blocos de 4 min fortes com 3 min leves, na bicicleta, após 5 min de aquecimento.",
      "Séries por músculo/semana: 8–14. Cardio por semana: 120 min moderado + 16 min vigoroso."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P4 · Superior A – Superior/inferior 4×",
        "exercicios": "Supino reto 4×5-8 · RIR 1-3 · 2 min\nRemada baixa 4×6-10 · RIR 1-3 · 2 min\nDesenvolvimento com halteres 3×8-12 · RIR 1-3 · 2 min\nPuxada na frente 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nRosca direta 3×8-12 · RIR 0-2 · 90 s\nTríceps francês 3×10-15 · RIR 0-2 · 90 s\nCardio: 30 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P4 · Inferior A – Superior/inferior 4×",
        "exercicios": "Agachamento livre 4×5-8 · RIR 1-3 · 2 min\nTerra romeno 3×8-10 · RIR 1-3 · 2 min\nLeg press 3×8-12 · RIR 1-3 · 2 min\nCadeira flexora 4×8-12 · RIR 0-2 · 90 s\nPanturrilha em pé 4×8-12 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Intervalado 4×4",
        "exercicios": "Aquecimento: 5 min leves, de preferência na bicicleta\n4 blocos de 4 min fortes, com 3 min leves entre eles\nEsse formato é uma escolha prática; ajuste a duração se estiver parado há tempo."
      },
      {
        "tipo": "strength",
        "rotulo": "P4 · Superior B – Superior/inferior 4×",
        "exercicios": "Supino inclinado com halteres 4×8-12 · RIR 1-3 · 2 min\nPuxada na frente 4×6-10 · RIR 1-3 · 2 min\nCrucifixo na máquina 3×10-15 · RIR 0-2 · 90 s\nRemada com apoio no peito 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nRosca inclinada 3×10-15 · RIR 0-2 · 90 s\nTríceps na polia 2×10-15 · RIR 0-2 · 90 s\nCardio: 30 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P4 · Inferior B – Superior/inferior 4×",
        "exercicios": "Agachamento hack 4×8-12 · RIR 1-3 · 2 min\nElevação pélvica 3×8-12 · RIR 1-3 · 2 min\nCadeira extensora 3×10-15 · RIR 0-2 · 90 s\nCadeira flexora 3×10-15 · RIR 0-2 · 90 s\nPanturrilha no leg press 4×10-15 · RIR 1-3 · 2 min"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 60 min",
        "exercicios": "Cardio contínuo moderado de 60 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      }
    ]
  },
  {
    "id": "p5",
    "nome": "P5 · Híbrido 5×",
    "resumo": "5 dias de musculação: um dia de superiores e um de inferiores, depois empurrar, puxar e pernas. O estímulo de cada músculo se divide em 2 ou mais dias.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Séries por músculo/semana: 8–17. Cardio por semana: 150 min moderado."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P5 · Superior – Híbrido 5×",
        "exercicios": "Supino reto 4×6-8 · RIR 1-3 · 2 min\nRemada com apoio no peito 4×6-10 · RIR 1-3 · 2 min\nDesenvolvimento com halteres 3×8-10 · RIR 1-3 · 2 min\nPuxada na frente 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nCardio: 30 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P5 · Inferior – Híbrido 5×",
        "exercicios": "Agachamento livre 4×5-8 · RIR 1-3 · 2 min\nTerra romeno 3×8-10 · RIR 1-3 · 2 min\nLeg press 3×8-12 · RIR 1-3 · 2 min\nCadeira flexora 3×10-15 · RIR 0-2 · 90 s\nPanturrilha em pé 4×8-12 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 60 min",
        "exercicios": "Cardio contínuo moderado de 60 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "strength",
        "rotulo": "P5 · Empurrar – Híbrido 5×",
        "exercicios": "Supino inclinado com halteres 4×8-12 · RIR 1-3 · 2 min\nCrucifixo na máquina 3×10-15 · RIR 0-2 · 90 s\nElevação lateral 4×12-20 · RIR 0-2 · 90 s\nTríceps francês 4×10-15 · RIR 0-2 · 90 s\nTríceps na polia 2×10-15 · RIR 0-2 · 90 s\nCardio: 30 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P5 · Puxar – Híbrido 5×",
        "exercicios": "Barra fixa 4×6-10 · RIR 1-3 · 2 min\nRemada baixa 3×8-12 · RIR 1-3 · 2 min\nPullover no cabo 2×12-15 · RIR 0-2 · 90 s\nCrucifixo inverso 3×12-20 · RIR 0-2 · 90 s\nRosca inclinada 3×8-12 · RIR 0-2 · 90 s\nRosca martelo 3×10-15 · RIR 0-2 · 90 s\nCardio: 30 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P5 · Pernas – Híbrido 5×",
        "exercicios": "Agachamento hack 4×8-12 · RIR 1-3 · 2 min\nElevação pélvica 3×8-12 · RIR 1-3 · 2 min\nCadeira extensora 3×10-15 · RIR 0-2 · 90 s\nCadeira flexora 4×8-12 · RIR 0-2 · 90 s\nPanturrilha no leg press 4×10-15 · RIR 1-3 · 2 min"
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      }
    ]
  },
  {
    "id": "p6",
    "nome": "P6 · Empurrar/puxar/pernas 6×",
    "resumo": "6 dias de musculação, o programa de maior volume (10 a 21 séries por músculo). Reserve para quem já tem boa base e recupera bem.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Séries por músculo/semana: 10–21. Cardio por semana: 150 min moderado."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P6 · Empurrar A – Empurrar/puxar/pernas 6×",
        "exercicios": "Supino reto 4×5-8 · RIR 1-3 · 2 min\nDesenvolvimento com halteres 3×8-10 · RIR 1-3 · 2 min\nSupino inclinado com halteres 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nTríceps francês 3×10-15 · RIR 0-2 · 90 s\nTríceps na polia 2×10-15 · RIR 0-2 · 90 s\nCardio: 25 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P6 · Puxar A – Empurrar/puxar/pernas 6×",
        "exercicios": "Barra fixa 4×6-10 · RIR 1-3 · 2 min\nRemada baixa 4×8-10 · RIR 1-3 · 2 min\nCrucifixo inverso 2×12-20 · RIR 0-2 · 90 s\nRosca direta 3×8-12 · RIR 0-2 · 90 s\nRosca inclinada 3×10-15 · RIR 0-2 · 90 s\nCardio: 25 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P6 · Pernas A – Empurrar/puxar/pernas 6×",
        "exercicios": "Agachamento livre 4×5-8 · RIR 1-3 · 2 min\nTerra romeno 4×8-10 · RIR 1-3 · 2 min\nCadeira extensora 4×10-15 · RIR 0-2 · 90 s\nCadeira flexora 4×10-15 · RIR 0-2 · 90 s\nPanturrilha em pé 5×8-12 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "strength",
        "rotulo": "P6 · Empurrar B – Empurrar/puxar/pernas 6×",
        "exercicios": "Supino inclinado com halteres 4×8-12 · RIR 1-3 · 2 min\nSupino na máquina 3×8-12 · RIR 1-3 · 2 min\nCrucifixo na máquina 3×10-15 · RIR 0-2 · 90 s\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nTríceps francês 4×10-15 · RIR 0-2 · 90 s\nCardio: 25 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P6 · Puxar B – Empurrar/puxar/pernas 6×",
        "exercicios": "Puxada na frente 4×8-12 · RIR 1-3 · 2 min\nRemada com apoio no peito 4×8-12 · RIR 1-3 · 2 min\nPullover no cabo 3×12-15 · RIR 0-2 · 90 s\nCrucifixo inverso 3×12-20 · RIR 0-2 · 90 s\nRosca Scott 3×10-15 · RIR 0-2 · 90 s\nRosca martelo 2×10-15 · RIR 0-2 · 90 s\nCardio: 25 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P6 · Pernas B – Empurrar/puxar/pernas 6×",
        "exercicios": "Agachamento hack 4×8-12 · RIR 1-3 · 2 min\nElevação pélvica 3×8-12 · RIR 1-3 · 2 min\nLeg press 4×10-15 · RIR 1-3 · 2 min\nCadeira flexora 4×8-12 · RIR 0-2 · 90 s\nPanturrilha no leg press 5×10-15 · RIR 1-3 · 2 min"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 50 min",
        "exercicios": "Cardio contínuo moderado de 50 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      }
    ]
  },
  {
    "id": "p7",
    "nome": "P7 · Ênfase em ombros e braços 4×",
    "resumo": "4 dias de musculação que concentram séries em ombros e braços e deixam o resto em 4 a 8 por semana. Use como um bloco de 8 a 12 semanas. Para priorizar outro músculo, como o glúteo, siga a mesma lógica: mais séries nele, menos nos outros.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Intervalado: 4 blocos de 4 min fortes com 3 min leves, na bicicleta, após 5 min de aquecimento.",
      "Séries por músculo/semana: 15,5–22,5 no foco; 4–8 no resto. Cardio por semana: 120 min moderado + 16 min vigoroso."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P7 · Ombros e braços A – Ênfase em ombros e braços 4×",
        "exercicios": "Desenvolvimento com halteres 4×6-10 · RIR 1-3 · 2 min\nElevação lateral 4×12-20 · RIR 0-2 · 90 s\nCrucifixo inverso 3×12-20 · RIR 0-2 · 90 s\nRosca inclinada 4×8-12 · RIR 0-2 · 90 s\nTríceps francês 4×8-12 · RIR 0-2 · 90 s\nCardio: 30 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P7 · Pernas – Ênfase em ombros e braços 4×",
        "exercicios": "Agachamento livre 3×6-10 · RIR 1-3 · 2 min\nTerra romeno 3×8-10 · RIR 1-3 · 2 min\nCadeira extensora 2×10-15 · RIR 0-2 · 90 s\nCadeira flexora 3×10-15 · RIR 0-2 · 90 s\nPanturrilha em pé 4×8-12 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Intervalado 4×4",
        "exercicios": "Aquecimento: 5 min leves, de preferência na bicicleta\n4 blocos de 4 min fortes, com 3 min leves entre eles\nEsse formato é uma escolha prática; ajuste a duração se estiver parado há tempo."
      },
      {
        "tipo": "strength",
        "rotulo": "P7 · Tronco – Ênfase em ombros e braços 4×",
        "exercicios": "Supino reto 4×6-10 · RIR 1-3 · 2 min\nPuxada na frente 4×8-12 · RIR 1-3 · 2 min\nSupino inclinado com halteres 3×8-12 · RIR 1-3 · 2 min\nRemada baixa 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 4×12-20 · RIR 0-2 · 90 s\nRosca direta 3×8-12 · RIR 0-2 · 90 s\nCardio: 30 min moderado, depois da musculação"
      },
      {
        "tipo": "strength",
        "rotulo": "P7 · Ombros e braços B – Ênfase em ombros e braços 4×",
        "exercicios": "Leg press 3×8-12 · RIR 1-3 · 2 min\nCadeira flexora 2×10-15 · RIR 0-2 · 90 s\nElevação lateral 4×15-25 · RIR 0-2 · 90 s\nRosca Scott 3×10-15 · RIR 0-2 · 90 s\nRosca martelo 3×10-15 · RIR 0-2 · 90 s\nTríceps na polia 3×10-15 · RIR 0-2 · 90 s\nTríceps francês 3×10-15 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 60 min",
        "exercicios": "Cardio contínuo moderado de 60 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      }
    ]
  },
  {
    "id": "p8",
    "nome": "P8 · Em casa 3×",
    "resumo": "3 dias de musculação em casa (segunda, quarta e sexta), com halteres, elásticos e peso corporal. Como a carga é limitada, faça mais repetições e chegue perto da falha (RIR 0–2). Na flexão nórdica, prenda os pés em um apoio firme.",
    "fonte": "Base: ACSM (2026); Pelland et al. (2026); Robinson et al. (2024); Singer et al. (2024); Schumann et al. (2022). A montagem de cada semana é uma aplicação dessas regras: nenhum estudo testou estes programas. Valem para adulto saudável.",
    "notas": [
      "Bi-sets: faça o exercício \"a\" e o \"b\" em sequência e descanse só depois do par.",
      "RIR = repetições em reserva: quantas repetições sobrariam antes da falha. Compostos com RIR 1–3 e isolados com RIR 0–2; a falha total não é necessária.",
      "Descanso: cerca de 2 min nos compostos e 90 s nos isolados. Já está em cada exercício.",
      "Progressão: ao chegar ao topo da faixa de repetições em todas as séries, no RIR planejado, suba a carga em 2,5–5%. Sem mais carga em casa, dificulte o movimento.",
      "Mantenha os mesmos exercícios por 8 a 12 semanas para medir o progresso.",
      "Aquecimento: 5 min de cardio leve e 1 a 3 séries com carga crescente no primeiro exercício de cada músculo.",
      "Semana leve (deload) não é obrigatória; use se o desempenho cair ou o cansaço acumular.",
      "Proteína: cerca de 1,6 g por kg de peso por dia.",
      "Cardio: na mesma sessão, faça depois da musculação (aeróbico antes reduz a força na hora). Bicicleta é a melhor escolha; elíptico e caminhada inclinada também servem.",
      "Quem tem doença cardíaca, metabólica ou renal, ou sente dor no peito, desmaio ou falta de ar fora do comum, precisa de avaliação médica antes de treinar forte.",
      "Séries por músculo/semana: 8–17,5. Cardio por semana: 150 min moderado."
    ],
    "semana": [
      {
        "tipo": "strength",
        "rotulo": "P8 · Treino A – Em casa 3×",
        "exercicios": "1a. Flexão de braços 4×8-25 · RIR 0-2\n1b. Remada unilateral com halter 4×10-15 · RIR 0-2 · 2 min\n2a. Agachamento búlgaro 3×8-15 · RIR 0-2\n2b. Elevação lateral 3×15-25 · RIR 0-2 · 90 s\n3a. Terra romeno 3×10-15 · RIR 0-2\n3b. Tríceps francês 3×10-20 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 45 min",
        "exercicios": "Cardio contínuo moderado de 45 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "strength",
        "rotulo": "P8 · Treino B – Em casa 3×",
        "exercicios": "1a. Desenvolvimento com halteres 3×8-15 · RIR 0-2\n1b. Puxada com elástico ou barra fixa 4×8-20 · RIR 0-2 · 2 min\n2a. Agachamento goblet 3×10-25 · RIR 0-2\n2b. Flexão nórdica 3×4-10 · RIR 0-2 · 90 s\n3a. Flexão de braços 3×8-25 · RIR 0-2\n3b. Rosca inclinada 3×10-20 · RIR 0-2 · 90 s\n4a. Panturrilha em pé 4×10-25 · RIR 0-2\n4b. Crucifixo inverso 3×15-25 · RIR 0-2 · 90 s"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 45 min",
        "exercicios": "Cardio contínuo moderado de 45 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "strength",
        "rotulo": "P8 · Treino C – Em casa 3×",
        "exercicios": "1a. Supino com halteres 4×8-20 · RIR 0-2\n1b. Remada com elástico 4×12-25 · RIR 0-2 · 2 min\n2a. Agachamento búlgaro 3×8-15 · RIR 0-2\n2b. Rosca martelo 3×10-20 · RIR 0-2 · 90 s\n3a. Elevação pélvica unilateral 3×10-20 · RIR 0-2\n3b. Crucifixo inverso 3×15-25 · RIR 0-2 · 90 s\n4a. Panturrilha em pé 4×10-25 · RIR 0-2\n4b. Terra romeno 3×10-15 · RIR 0-2 · 2 min"
      },
      {
        "tipo": "cardio",
        "rotulo": "Cardio moderado – 60 min",
        "exercicios": "Cardio contínuo moderado de 60 min. Prefira bicicleta; elíptico e caminhada inclinada também servem. Intensidade moderada: dá para conversar, mas não para cantar."
      },
      {
        "tipo": "rest",
        "rotulo": "Descanso",
        "exercicios": "Nenhum treino – foco em sono e recuperação"
      }
    ]
  }
];
