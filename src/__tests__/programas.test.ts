import { describe, it, expect } from 'vitest';
import { MODELOS } from '../workoutTemplates';
import { BIBLIOTECA, GRUPOS } from '../workoutLibrary';
import { lerExercicios } from '../workoutFormat';

describe('programas do PDF e biblioteca', () => {
  const programas = MODELOS.filter(m => /^p[1-8]$/.test(m.id));
  it('tem os 8 programas com 7 dias', () => {
    expect(programas.map(m => m.id)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8']);
    programas.forEach(m => expect(m.semana).toHaveLength(7));
  });
  it('todo exercício de musculação é lido como série com RIR', () => {
    programas.forEach(m => m.semana.filter(d => d.tipo === 'strength').forEach(d => {
      lerExercicios(d.exercicios).forEach(l => {
        if (l.tipo === 'texto') expect(l.texto).toMatch(/^Cardio:/);
        else { expect(l.dose).toMatch(/^\d+×\d+-\d+$/); expect(l.rir).toBeTruthy(); }
      });
    }));
  });
  it('cada treino da biblioteca existe num programa com o mesmo rótulo e conteúdo', () => {
    const dias = programas.flatMap(m => m.semana);
    BIBLIOTECA.forEach(t => {
      expect(GRUPOS).toContain(t.grupo);
      const d = dias.find(x => x.rotulo === `${t.nome} – ${t.foco}`);
      expect(d, t.id).toBeTruthy();
      expect(d!.exercicios.startsWith(t.exercicios)).toBe(true);
    });
  });
  it('rótulos de treino são únicos entre programas', () => {
    const r = programas.flatMap(m => m.semana.filter(d => d.tipo === 'strength').map(d => d.rotulo));
    expect(new Set(r).size).toBe(r.length);
    expect(r.length).toBe(BIBLIOTECA.length);
    expect(new Set(BIBLIOTECA.map(t => t.id)).size).toBe(BIBLIOTECA.length);
  });
});
