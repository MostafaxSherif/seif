import { orderRepository } from '../data/orderRepository.js';
import { validateOrder } from '../validation/orderValidation.js';
import { materialRepository } from '../../reference/data/materialRepository.js';
import { referenceRepository } from '../../reference/data/referenceRepository.js';
import { supplierRepository } from '../../suppliers/data/supplierRepository.js';
import { normalizeCommercialCurrency } from '../utils/orderCommercialCalculations.js';

function clean(value) {
  return String(value ?? '').trim();
}

function normalizeLine(line) {
  const unitPrice = line.unitPrice === '' || line.unitPrice === null || line.unitPrice === undefined ? null : Number(line.unitPrice);
  const currency = clean(line.currency);
  return {
    ...line,
    quantity: Number(line.quantity ?? 0),
    materialId: line.materialId || null,
    materialCode: clean(line.materialCode),
    manufactureDescription: clean(line.manufactureDescription),
    supplierDescription: clean(line.supplierDescription),
    supplierName: clean(line.supplierName),
    unit: clean(line.unit),
    unitPrice: Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : null,
    currency: unitPrice !== null ? normalizeCommercialCurrency(currency) : normalizeCommercialCurrency(currency),
    itemGroup: clean(line.itemGroup),
    category: clean(line.category),
    deliveryDate: line.deliveryDate || '',
  };
}

export const orderService = {
  list: (filters) => orderRepository.list(filters),
  getById: (id) => orderRepository.getById(id),
  async save(orderDraft) {
    const errors = validateOrder(orderDraft);
    if (Object.keys(errors).some((key) => key !== 'lines')) {
      const error = new Error('Validation failed.');
      error.details = errors;
      throw error;
    }
    const normalized = {
      ...orderDraft,
      orderNumber: clean(orderDraft.orderNumber),
      supplierName: clean(orderDraft.supplierName),
      deliveryTerm: clean(orderDraft.deliveryTerm),
      notes: clean(orderDraft.notes),
      lines: (orderDraft.lines ?? []).map((line, index) => normalizeLine({ ...line, lineNumber: index + 1 })),
    };
    return orderDraft.id ? orderRepository.update(orderDraft.id, normalized) : orderRepository.create(normalized);
  },
  archive: (id, archived) => orderRepository.archive(id, archived),
  async loadOptions() {
    const [suppliers, materials, units, deliveryTerms, statusValues] = await Promise.all([
      supplierRepository.list(),
      materialRepository.list(),
      referenceRepository.units.list(),
      referenceRepository.deliveryTerms.list(),
      referenceRepository.statusValues.list(),
    ]);
    return { suppliers, materials, units, deliveryTerms, statusValues };
  },
  async hydrateMaterial(materialId) {
    const materials = await materialRepository.list();
    return materials.find((item) => item.id === materialId) ?? null;
  },
};
