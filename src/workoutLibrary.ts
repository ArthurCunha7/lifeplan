// src/workoutLibrary.ts — Biblioteca de treinos prontos (um dia de treino cada), vindos dos 8 programas do PDF.
// "exercicios": um exercício por linha, no formato "Nome 4×6-8 · RIR 1-2 · 2 min".
// O rótulo salvo no plano é "nome – foco" e é igual ao do programa semanal correspondente.
export const GRUPOS = ["Corpo inteiro", "Superior", "Inferior", "Empurrar", "Puxar", "Pernas", "Ombros e braços", "Em casa"] as const;
export type GrupoTreino = (typeof GRUPOS)[number];

export interface TreinoBiblioteca {
  id: string;
  nome: string;
  foco: string;
  grupo: GrupoTreino;
  nivel: string;
  duracao: string;
  descricao: string;
  exercicios: string;
}

export const BIBLIOTECA: TreinoBiblioteca[] = [
  {
    "id": "lib-p1a",
    "nome": "P1 · Treino A",
    "foco": "Corpo inteiro 2×",
    "grupo": "Corpo inteiro",
    "nivel": "Iniciante com pouca agenda",
    "duracao": "60–70 min",
    "descricao": "Corpo inteiro 2×: 2 dias de musculação (segunda e quinta) mais cardio moderado.",
    "exercicios": "Agachamento livre 3×6-10 · RIR 2-3 · 2 min\nSupino reto 4×6-10 · RIR 2-3 · 2 min\nPuxada na frente 4×8-12 · RIR 2-3 · 2 min\nCadeira flexora 3×8-12 · RIR 2-3 · 90 s\nRosca direta 2×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 3×8-15 · RIR 2-3 · 90 s"
  },
  {
    "id": "lib-p1b",
    "nome": "P1 · Treino B",
    "foco": "Corpo inteiro 2×",
    "grupo": "Corpo inteiro",
    "nivel": "Iniciante com pouca agenda",
    "duracao": "60–70 min",
    "descricao": "Corpo inteiro 2×: 2 dias de musculação (segunda e quinta) mais cardio moderado.",
    "exercicios": "Leg press 3×8-12 · RIR 2-3 · 2 min\nTerra romeno 3×8-10 · RIR 2-3 · 2 min\nSupino inclinado com halteres 4×8-12 · RIR 2-3 · 2 min\nRemada baixa 4×8-12 · RIR 2-3 · 2 min\nElevação lateral 3×10-20 · RIR 2-3 · 90 s\nTríceps francês 2×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 3×10-15 · RIR 2-3 · 90 s"
  },
  {
    "id": "lib-p2a",
    "nome": "P2 · Treino A",
    "foco": "Corpo inteiro 3×",
    "grupo": "Corpo inteiro",
    "nivel": "Iniciante",
    "duracao": "60–70 min",
    "descricao": "Corpo inteiro 3×: 3 dias de musculação (segunda, quarta e sexta), com cardio moderado nos dias livres.",
    "exercicios": "Agachamento livre 3×6-10 · RIR 2-3 · 2 min\nSupino reto 4×6-10 · RIR 2-3 · 2 min\nPuxada na frente 4×8-12 · RIR 2-3 · 2 min\nCadeira flexora 3×8-12 · RIR 2-3 · 90 s\nElevação lateral 3×10-20 · RIR 2-3 · 90 s\nRosca inclinada 2×10-15 · RIR 2-3 · 90 s"
  },
  {
    "id": "lib-p2b",
    "nome": "P2 · Treino B",
    "foco": "Corpo inteiro 3×",
    "grupo": "Corpo inteiro",
    "nivel": "Iniciante",
    "duracao": "60–70 min",
    "descricao": "Corpo inteiro 3×: 3 dias de musculação (segunda, quarta e sexta), com cardio moderado nos dias livres.",
    "exercicios": "Terra romeno 3×8-10 · RIR 2-3 · 2 min\nLeg press 3×8-12 · RIR 2-3 · 2 min\nDesenvolvimento com halteres 3×8-12 · RIR 2-3 · 2 min\nRemada baixa 3×8-12 · RIR 2-3 · 2 min\nTríceps francês 3×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 4×8-15 · RIR 2-3 · 90 s\nCrucifixo na máquina 2×10-15 · RIR 2-3 · 90 s"
  },
  {
    "id": "lib-p2c",
    "nome": "P2 · Treino C",
    "foco": "Corpo inteiro 3×",
    "grupo": "Corpo inteiro",
    "nivel": "Iniciante",
    "duracao": "60–70 min",
    "descricao": "Corpo inteiro 3×: 3 dias de musculação (segunda, quarta e sexta), com cardio moderado nos dias livres.",
    "exercicios": "Agachamento hack 3×8-12 · RIR 2-3 · 2 min\nSupino inclinado com halteres 4×8-12 · RIR 2-3 · 2 min\nRemada com apoio no peito 3×8-12 · RIR 2-3 · 2 min\nElevação pélvica 3×8-12 · RIR 2-3 · 2 min\nCadeira flexora 3×10-15 · RIR 2-3 · 90 s\nRosca direta 2×10-15 · RIR 2-3 · 90 s\nPanturrilha em pé 3×10-15 · RIR 2-3 · 90 s"
  },
  {
    "id": "lib-p3a",
    "nome": "P3 · Treino A",
    "foco": "Rápido com bi-sets",
    "grupo": "Corpo inteiro",
    "nivel": "Pouco tempo",
    "duracao": "45–50 min",
    "descricao": "Rápido com bi-sets: 3 dias de musculação com bi-sets (segunda, quarta e sexta), em 45–50 min, e cardio vigoroso curto nos dias livres.",
    "exercicios": "1a. Supino reto 4×6-10 · RIR 1-3\n1b. Puxada na frente 4×8-12 · RIR 1-3 · 2 min\n2a. Agachamento livre 3×6-10 · RIR 1-3\n2b. Cadeira flexora 3×10-15 · RIR 0-2 · 90 s\n3a. Elevação lateral 3×12-20 · RIR 0-2\n3b. Panturrilha em pé 3×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p3b",
    "nome": "P3 · Treino B",
    "foco": "Rápido com bi-sets",
    "grupo": "Corpo inteiro",
    "nivel": "Pouco tempo",
    "duracao": "45–50 min",
    "descricao": "Rápido com bi-sets: 3 dias de musculação com bi-sets (segunda, quarta e sexta), em 45–50 min, e cardio vigoroso curto nos dias livres.",
    "exercicios": "1a. Supino na máquina 3×8-12 · RIR 1-3\n1b. Remada baixa 3×8-12 · RIR 1-3 · 2 min\n2a. Terra romeno 3×8-10 · RIR 1-3\n2b. Cadeira extensora 3×10-15 · RIR 0-2 · 90 s\n3a. Rosca inclinada 3×10-15 · RIR 0-2\n3b. Tríceps francês 3×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p3c",
    "nome": "P3 · Treino C",
    "foco": "Rápido com bi-sets",
    "grupo": "Corpo inteiro",
    "nivel": "Pouco tempo",
    "duracao": "45–50 min",
    "descricao": "Rápido com bi-sets: 3 dias de musculação com bi-sets (segunda, quarta e sexta), em 45–50 min, e cardio vigoroso curto nos dias livres.",
    "exercicios": "1a. Supino inclinado com halteres 4×8-12 · RIR 1-3\n1b. Remada com apoio no peito 4×8-12 · RIR 1-3 · 2 min\n2a. Agachamento búlgaro 3×8-12 · RIR 1-3\n2b. Cadeira flexora 3×10-15 · RIR 0-2 · 90 s\n3a. Elevação lateral 3×12-20 · RIR 0-2\n3b. Panturrilha em pé 3×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p4sa",
    "nome": "P4 · Superior A",
    "foco": "Superior/inferior 4×",
    "grupo": "Superior",
    "nivel": "Intermediário",
    "duracao": "55–70 min",
    "descricao": "Superior/inferior 4×: 4 dias de musculação (superior e inferior, 2× cada), com intervalado e cardio moderado.",
    "exercicios": "Supino reto 4×5-8 · RIR 1-3 · 2 min\nRemada baixa 4×6-10 · RIR 1-3 · 2 min\nDesenvolvimento com halteres 3×8-12 · RIR 1-3 · 2 min\nPuxada na frente 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nRosca direta 3×8-12 · RIR 0-2 · 90 s\nTríceps francês 3×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p4ia",
    "nome": "P4 · Inferior A",
    "foco": "Superior/inferior 4×",
    "grupo": "Inferior",
    "nivel": "Intermediário",
    "duracao": "55–70 min",
    "descricao": "Superior/inferior 4×: 4 dias de musculação (superior e inferior, 2× cada), com intervalado e cardio moderado.",
    "exercicios": "Agachamento livre 4×5-8 · RIR 1-3 · 2 min\nTerra romeno 3×8-10 · RIR 1-3 · 2 min\nLeg press 3×8-12 · RIR 1-3 · 2 min\nCadeira flexora 4×8-12 · RIR 0-2 · 90 s\nPanturrilha em pé 4×8-12 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p4sb",
    "nome": "P4 · Superior B",
    "foco": "Superior/inferior 4×",
    "grupo": "Superior",
    "nivel": "Intermediário",
    "duracao": "55–70 min",
    "descricao": "Superior/inferior 4×: 4 dias de musculação (superior e inferior, 2× cada), com intervalado e cardio moderado.",
    "exercicios": "Supino inclinado com halteres 4×8-12 · RIR 1-3 · 2 min\nPuxada na frente 4×6-10 · RIR 1-3 · 2 min\nCrucifixo na máquina 3×10-15 · RIR 0-2 · 90 s\nRemada com apoio no peito 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nRosca inclinada 3×10-15 · RIR 0-2 · 90 s\nTríceps na polia 2×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p4ib",
    "nome": "P4 · Inferior B",
    "foco": "Superior/inferior 4×",
    "grupo": "Inferior",
    "nivel": "Intermediário",
    "duracao": "55–70 min",
    "descricao": "Superior/inferior 4×: 4 dias de musculação (superior e inferior, 2× cada), com intervalado e cardio moderado.",
    "exercicios": "Agachamento hack 4×8-12 · RIR 1-3 · 2 min\nElevação pélvica 3×8-12 · RIR 1-3 · 2 min\nCadeira extensora 3×10-15 · RIR 0-2 · 90 s\nCadeira flexora 3×10-15 · RIR 0-2 · 90 s\nPanturrilha no leg press 4×10-15 · RIR 1-3 · 2 min"
  },
  {
    "id": "lib-p5s",
    "nome": "P5 · Superior",
    "foco": "Híbrido 5×",
    "grupo": "Superior",
    "nivel": "Intermediário",
    "duracao": "50–60 min",
    "descricao": "Híbrido 5×: 5 dias de musculação: um dia de superiores e um de inferiores, depois empurrar, puxar e pernas.",
    "exercicios": "Supino reto 4×6-8 · RIR 1-3 · 2 min\nRemada com apoio no peito 4×6-10 · RIR 1-3 · 2 min\nDesenvolvimento com halteres 3×8-10 · RIR 1-3 · 2 min\nPuxada na frente 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p5i",
    "nome": "P5 · Inferior",
    "foco": "Híbrido 5×",
    "grupo": "Inferior",
    "nivel": "Intermediário",
    "duracao": "50–60 min",
    "descricao": "Híbrido 5×: 5 dias de musculação: um dia de superiores e um de inferiores, depois empurrar, puxar e pernas.",
    "exercicios": "Agachamento livre 4×5-8 · RIR 1-3 · 2 min\nTerra romeno 3×8-10 · RIR 1-3 · 2 min\nLeg press 3×8-12 · RIR 1-3 · 2 min\nCadeira flexora 3×10-15 · RIR 0-2 · 90 s\nPanturrilha em pé 4×8-12 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p5e",
    "nome": "P5 · Empurrar",
    "foco": "Híbrido 5×",
    "grupo": "Empurrar",
    "nivel": "Intermediário",
    "duracao": "50–60 min",
    "descricao": "Híbrido 5×: 5 dias de musculação: um dia de superiores e um de inferiores, depois empurrar, puxar e pernas.",
    "exercicios": "Supino inclinado com halteres 4×8-12 · RIR 1-3 · 2 min\nCrucifixo na máquina 3×10-15 · RIR 0-2 · 90 s\nElevação lateral 4×12-20 · RIR 0-2 · 90 s\nTríceps francês 4×10-15 · RIR 0-2 · 90 s\nTríceps na polia 2×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p5pu",
    "nome": "P5 · Puxar",
    "foco": "Híbrido 5×",
    "grupo": "Puxar",
    "nivel": "Intermediário",
    "duracao": "50–60 min",
    "descricao": "Híbrido 5×: 5 dias de musculação: um dia de superiores e um de inferiores, depois empurrar, puxar e pernas.",
    "exercicios": "Barra fixa 4×6-10 · RIR 1-3 · 2 min\nRemada baixa 3×8-12 · RIR 1-3 · 2 min\nPullover no cabo 2×12-15 · RIR 0-2 · 90 s\nCrucifixo inverso 3×12-20 · RIR 0-2 · 90 s\nRosca inclinada 3×8-12 · RIR 0-2 · 90 s\nRosca martelo 3×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p5pe",
    "nome": "P5 · Pernas",
    "foco": "Híbrido 5×",
    "grupo": "Pernas",
    "nivel": "Intermediário",
    "duracao": "50–60 min",
    "descricao": "Híbrido 5×: 5 dias de musculação: um dia de superiores e um de inferiores, depois empurrar, puxar e pernas.",
    "exercicios": "Agachamento hack 4×8-12 · RIR 1-3 · 2 min\nElevação pélvica 3×8-12 · RIR 1-3 · 2 min\nCadeira extensora 3×10-15 · RIR 0-2 · 90 s\nCadeira flexora 4×8-12 · RIR 0-2 · 90 s\nPanturrilha no leg press 4×10-15 · RIR 1-3 · 2 min"
  },
  {
    "id": "lib-p6ea",
    "nome": "P6 · Empurrar A",
    "foco": "Empurrar/puxar/pernas 6×",
    "grupo": "Empurrar",
    "nivel": "Avançado",
    "duracao": "50–60 min",
    "descricao": "Empurrar/puxar/pernas 6×: 6 dias de musculação, o programa de maior volume (10 a 21 séries por músculo).",
    "exercicios": "Supino reto 4×5-8 · RIR 1-3 · 2 min\nDesenvolvimento com halteres 3×8-10 · RIR 1-3 · 2 min\nSupino inclinado com halteres 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nTríceps francês 3×10-15 · RIR 0-2 · 90 s\nTríceps na polia 2×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p6pa",
    "nome": "P6 · Puxar A",
    "foco": "Empurrar/puxar/pernas 6×",
    "grupo": "Puxar",
    "nivel": "Avançado",
    "duracao": "50–60 min",
    "descricao": "Empurrar/puxar/pernas 6×: 6 dias de musculação, o programa de maior volume (10 a 21 séries por músculo).",
    "exercicios": "Barra fixa 4×6-10 · RIR 1-3 · 2 min\nRemada baixa 4×8-10 · RIR 1-3 · 2 min\nCrucifixo inverso 2×12-20 · RIR 0-2 · 90 s\nRosca direta 3×8-12 · RIR 0-2 · 90 s\nRosca inclinada 3×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p6la",
    "nome": "P6 · Pernas A",
    "foco": "Empurrar/puxar/pernas 6×",
    "grupo": "Pernas",
    "nivel": "Avançado",
    "duracao": "50–60 min",
    "descricao": "Empurrar/puxar/pernas 6×: 6 dias de musculação, o programa de maior volume (10 a 21 séries por músculo).",
    "exercicios": "Agachamento livre 4×5-8 · RIR 1-3 · 2 min\nTerra romeno 4×8-10 · RIR 1-3 · 2 min\nCadeira extensora 4×10-15 · RIR 0-2 · 90 s\nCadeira flexora 4×10-15 · RIR 0-2 · 90 s\nPanturrilha em pé 5×8-12 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p6eb",
    "nome": "P6 · Empurrar B",
    "foco": "Empurrar/puxar/pernas 6×",
    "grupo": "Empurrar",
    "nivel": "Avançado",
    "duracao": "50–60 min",
    "descricao": "Empurrar/puxar/pernas 6×: 6 dias de musculação, o programa de maior volume (10 a 21 séries por músculo).",
    "exercicios": "Supino inclinado com halteres 4×8-12 · RIR 1-3 · 2 min\nSupino na máquina 3×8-12 · RIR 1-3 · 2 min\nCrucifixo na máquina 3×10-15 · RIR 0-2 · 90 s\nElevação lateral 3×12-20 · RIR 0-2 · 90 s\nTríceps francês 4×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p6pb",
    "nome": "P6 · Puxar B",
    "foco": "Empurrar/puxar/pernas 6×",
    "grupo": "Puxar",
    "nivel": "Avançado",
    "duracao": "50–60 min",
    "descricao": "Empurrar/puxar/pernas 6×: 6 dias de musculação, o programa de maior volume (10 a 21 séries por músculo).",
    "exercicios": "Puxada na frente 4×8-12 · RIR 1-3 · 2 min\nRemada com apoio no peito 4×8-12 · RIR 1-3 · 2 min\nPullover no cabo 3×12-15 · RIR 0-2 · 90 s\nCrucifixo inverso 3×12-20 · RIR 0-2 · 90 s\nRosca Scott 3×10-15 · RIR 0-2 · 90 s\nRosca martelo 2×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p6lb",
    "nome": "P6 · Pernas B",
    "foco": "Empurrar/puxar/pernas 6×",
    "grupo": "Pernas",
    "nivel": "Avançado",
    "duracao": "50–60 min",
    "descricao": "Empurrar/puxar/pernas 6×: 6 dias de musculação, o programa de maior volume (10 a 21 séries por músculo).",
    "exercicios": "Agachamento hack 4×8-12 · RIR 1-3 · 2 min\nElevação pélvica 3×8-12 · RIR 1-3 · 2 min\nLeg press 4×10-15 · RIR 1-3 · 2 min\nCadeira flexora 4×8-12 · RIR 0-2 · 90 s\nPanturrilha no leg press 5×10-15 · RIR 1-3 · 2 min"
  },
  {
    "id": "lib-p7a",
    "nome": "P7 · Ombros e braços A",
    "foco": "Ênfase em ombros e braços 4×",
    "grupo": "Ombros e braços",
    "nivel": "Ponto fraco, bloco de 8–12 semanas",
    "duracao": "50–65 min",
    "descricao": "Ênfase em ombros e braços 4×: 4 dias de musculação que concentram séries em ombros e braços e deixam o resto em 4 a 8 por semana.",
    "exercicios": "Desenvolvimento com halteres 4×6-10 · RIR 1-3 · 2 min\nElevação lateral 4×12-20 · RIR 0-2 · 90 s\nCrucifixo inverso 3×12-20 · RIR 0-2 · 90 s\nRosca inclinada 4×8-12 · RIR 0-2 · 90 s\nTríceps francês 4×8-12 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p7l",
    "nome": "P7 · Pernas",
    "foco": "Ênfase em ombros e braços 4×",
    "grupo": "Pernas",
    "nivel": "Ponto fraco, bloco de 8–12 semanas",
    "duracao": "50–65 min",
    "descricao": "Ênfase em ombros e braços 4×: 4 dias de musculação que concentram séries em ombros e braços e deixam o resto em 4 a 8 por semana.",
    "exercicios": "Agachamento livre 3×6-10 · RIR 1-3 · 2 min\nTerra romeno 3×8-10 · RIR 1-3 · 2 min\nCadeira extensora 2×10-15 · RIR 0-2 · 90 s\nCadeira flexora 3×10-15 · RIR 0-2 · 90 s\nPanturrilha em pé 4×8-12 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p7t",
    "nome": "P7 · Tronco",
    "foco": "Ênfase em ombros e braços 4×",
    "grupo": "Superior",
    "nivel": "Ponto fraco, bloco de 8–12 semanas",
    "duracao": "50–65 min",
    "descricao": "Ênfase em ombros e braços 4×: 4 dias de musculação que concentram séries em ombros e braços e deixam o resto em 4 a 8 por semana.",
    "exercicios": "Supino reto 4×6-10 · RIR 1-3 · 2 min\nPuxada na frente 4×8-12 · RIR 1-3 · 2 min\nSupino inclinado com halteres 3×8-12 · RIR 1-3 · 2 min\nRemada baixa 3×8-12 · RIR 1-3 · 2 min\nElevação lateral 4×12-20 · RIR 0-2 · 90 s\nRosca direta 3×8-12 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p7b",
    "nome": "P7 · Ombros e braços B",
    "foco": "Ênfase em ombros e braços 4×",
    "grupo": "Ombros e braços",
    "nivel": "Ponto fraco, bloco de 8–12 semanas",
    "duracao": "50–65 min",
    "descricao": "Ênfase em ombros e braços 4×: 4 dias de musculação que concentram séries em ombros e braços e deixam o resto em 4 a 8 por semana.",
    "exercicios": "Leg press 3×8-12 · RIR 1-3 · 2 min\nCadeira flexora 2×10-15 · RIR 0-2 · 90 s\nElevação lateral 4×15-25 · RIR 0-2 · 90 s\nRosca Scott 3×10-15 · RIR 0-2 · 90 s\nRosca martelo 3×10-15 · RIR 0-2 · 90 s\nTríceps na polia 3×10-15 · RIR 0-2 · 90 s\nTríceps francês 3×10-15 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p8a",
    "nome": "P8 · Treino A",
    "foco": "Em casa 3×",
    "grupo": "Em casa",
    "nivel": "Halteres e elásticos",
    "duracao": "45–65 min",
    "descricao": "Em casa 3×: 3 dias de musculação em casa (segunda, quarta e sexta), com halteres, elásticos e peso corporal.",
    "exercicios": "1a. Flexão de braços 4×8-25 · RIR 0-2\n1b. Remada unilateral com halter 4×10-15 · RIR 0-2 · 2 min\n2a. Agachamento búlgaro 3×8-15 · RIR 0-2\n2b. Elevação lateral 3×15-25 · RIR 0-2 · 90 s\n3a. Terra romeno 3×10-15 · RIR 0-2\n3b. Tríceps francês 3×10-20 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p8b",
    "nome": "P8 · Treino B",
    "foco": "Em casa 3×",
    "grupo": "Em casa",
    "nivel": "Halteres e elásticos",
    "duracao": "45–65 min",
    "descricao": "Em casa 3×: 3 dias de musculação em casa (segunda, quarta e sexta), com halteres, elásticos e peso corporal.",
    "exercicios": "1a. Desenvolvimento com halteres 3×8-15 · RIR 0-2\n1b. Puxada com elástico ou barra fixa 4×8-20 · RIR 0-2 · 2 min\n2a. Agachamento goblet 3×10-25 · RIR 0-2\n2b. Flexão nórdica 3×4-10 · RIR 0-2 · 90 s\n3a. Flexão de braços 3×8-25 · RIR 0-2\n3b. Rosca inclinada 3×10-20 · RIR 0-2 · 90 s\n4a. Panturrilha em pé 4×10-25 · RIR 0-2\n4b. Crucifixo inverso 3×15-25 · RIR 0-2 · 90 s"
  },
  {
    "id": "lib-p8c",
    "nome": "P8 · Treino C",
    "foco": "Em casa 3×",
    "grupo": "Em casa",
    "nivel": "Halteres e elásticos",
    "duracao": "45–65 min",
    "descricao": "Em casa 3×: 3 dias de musculação em casa (segunda, quarta e sexta), com halteres, elásticos e peso corporal.",
    "exercicios": "1a. Supino com halteres 4×8-20 · RIR 0-2\n1b. Remada com elástico 4×12-25 · RIR 0-2 · 2 min\n2a. Agachamento búlgaro 3×8-15 · RIR 0-2\n2b. Rosca martelo 3×10-20 · RIR 0-2 · 90 s\n3a. Elevação pélvica unilateral 3×10-20 · RIR 0-2\n3b. Crucifixo inverso 3×15-25 · RIR 0-2 · 90 s\n4a. Panturrilha em pé 4×10-25 · RIR 0-2\n4b. Terra romeno 3×10-15 · RIR 0-2 · 2 min"
  }
];
