import { materialRepository } from '../data/materialRepository.js';
import { validateMaterial } from '../validation/materialValidation.js';

function clean(value) {
  return String(value ?? '').trim();
}

export const materialService = {
  list: (query) => materialRepository.list({ query }),
  validate(material, existing = []) {
    return validateMaterial(material, existing);
  },
  async save(material, existing = []) {
    const errors = this.validate(material, existing);
    if (Object.keys(errors).length) {
      const error = new Error('Validation failed.');
      error.details = errors;
      throw error;
    }
    return material.id ? materialRepository.update(material.id, material) : materialRepository.create(material);
  },
  async archive(material) {
    if (material.active === false) {
      return materialRepository.update(material.id, { ...material, active: true, status: 'Active', deletedAt: null });
    }
    return materialRepository.archive(material.id);
  },
  remove: (id) => materialRepository.archive(id),
  matchesQuery(material, query) {
    const q = clean(query).toLowerCase();
    if (!q) return true;
    return [material.materialCode, material.manufactureDescription, material.supplierDescription, material.supplierName, material.unit, material.itemGroup, material.category, material.status]
      .some((value) => clean(value).toLowerCase().includes(q));
  },
};
