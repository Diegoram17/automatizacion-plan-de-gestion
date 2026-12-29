import catalogJson from '../../../../public/seed/catalog.json';
import planJson from '../../../../public/seed/plan-template.json';
import { Catalog, Perspective } from './catalog';
import { FactorType, PlanData, Quadrant } from './plan-data';

// Los JSON se importan como tipos amplios (string); estas pruebas validan los valores.
const catalog = catalogJson as Catalog;
const plan = planJson as PlanData;

const perspectives: Perspective[] = [
  'Financiera',
  'Clientes',
  'Procesos internos',
  'Personal y proveedores',
];
const factorTypes: FactorType[] = ['F', 'D', 'O', 'A'];
const quadrants: Quadrant[] = ['FO', 'FA', 'DO', 'DA'];

describe('Datos de ejemplo', () => {
  it('el catálogo cubre las 4 perspectivas', () => {
    const used = new Set(catalog.objectives.map((o) => o.perspective));
    expect([...used].sort()).toEqual([...perspectives].sort());
  });

  it('la plantilla tiene factores de los 4 tipos y estrategias de los 4 cuadrantes', () => {
    expect(new Set(plan.factors.map((f) => f.type))).toEqual(new Set(factorTypes));
    expect(new Set(plan.strategies.flatMap((s) => s.quadrants))).toEqual(new Set(quadrants));
  });

  it('cada cuadrante tiene al menos 3 estrategias, sin contar dos veces las compartidas', () => {
    for (const q of quadrants) {
      const count = plan.strategies.filter((s) => s.quadrants[0] === q).length;
      expect(count, q).toBeGreaterThanOrEqual(3);
    }
  });

  it('los ids y los códigos no se repiten', () => {
    const lists: (string | number)[][] = [
      catalog.objectives.map((o) => o.code),
      catalog.units.map((u) => u.id),
      catalog.units.map((u) => u.name),
      [
        ...plan.factors,
        ...plan.strategies,
        ...plan.objectives,
        ...plan.indicators,
        ...plan.initiatives,
      ].map((item) => item.id),
    ];
    for (const list of lists) {
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it('cada objetivo de la organización vinculado a una estrategia tiene al menos 2 redacciones', () => {
    for (const code of new Set(plan.strategies.map((s) => s.objectiveCode))) {
      const drafts = plan.objectives.filter((o) => o.objectiveCode === code);
      expect(drafts.length, code).toBeGreaterThanOrEqual(2);
    }
  });

  it('cada estrategia tiene un indicador y cada indicador una iniciativa', () => {
    for (const strategy of plan.strategies) {
      expect(plan.indicators.some((i) => i.strategyId === strategy.id), strategy.id).toBe(true);
    }
    for (const indicator of plan.indicators) {
      expect(plan.initiatives.some((i) => i.indicatorId === indicator.id), indicator.id).toBe(true);
    }
  });

  it('todas las referencias existen en el catálogo o en la plantilla', () => {
    const codes = new Set(catalog.objectives.map((o) => o.code));
    const units = new Set(catalog.units.map((u) => u.name));
    const types = new Set(catalog.indicatorTypes);
    const factorIds = new Set(plan.factors.map((f) => f.id));
    const strategyIds = new Set(plan.strategies.map((s) => s.id));
    const indicatorIds = new Set(plan.indicators.map((i) => i.id));

    for (const s of plan.strategies) {
      expect(codes.has(s.objectiveCode), s.id).toBe(true);
      for (const id of s.factorIds) {
        expect(factorIds.has(id), `${s.id} → ${id}`).toBe(true);
      }
    }
    for (const o of plan.objectives) {
      expect(codes.has(o.objectiveCode), o.id).toBe(true);
    }
    for (const i of plan.indicators) {
      expect(strategyIds.has(i.strategyId), i.id).toBe(true);
      expect(types.has(i.type), i.id).toBe(true);
      expect(units.has(i.responsible), i.id).toBe(true);
    }
    for (const n of plan.initiatives) {
      expect(indicatorIds.has(n.indicatorId), n.id).toBe(true);
      expect(units.has(n.responsible), n.id).toBe(true);
    }
  });

  it('cada estrategia cruza los factores de sus cuadrantes', () => {
    const typeOf = new Map(plan.factors.map((f) => [f.id, f.type]));
    for (const s of plan.strategies) {
      const used = new Set(s.factorIds.map((id) => typeOf.get(id)));
      for (const q of s.quadrants) {
        expect(used.has(q[0] as FactorType) && used.has(q[1] as FactorType), `${s.id} ${q}`).toBe(
          true,
        );
      }
    }
  });
});
