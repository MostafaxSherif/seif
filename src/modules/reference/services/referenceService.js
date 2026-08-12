import { referenceRepository } from '../data/referenceRepository.js';
import { validateReferenceItem } from '../validation/materialValidation.js';

const services = {
  units: referenceRepository.units,
  deliveryTerms: referenceRepository.deliveryTerms,
  statusValues: referenceRepository.statusValues,
};

export function createReferenceService(key) {
  const repository = services[key];
  return {
    list: () => repository.list(),
    validate(item, existing = []) {
      return validateReferenceItem(item, existing);
    },
    async save(item, existing = []) {
      const errors = this.validate(item, existing);
      if (Object.keys(errors).length) {
        const error = new Error('Validation failed.');
        error.details = errors;
        throw error;
      }
      return item.id ? repository.update(item.id, item) : repository.create(item);
    },
    remove: (id) => repository.remove(id),
  };
}

