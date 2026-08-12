import { supplierRepository } from './data/supplierRepository.js';

function clean(value) { return String(value ?? '').trim(); }

// Business rules for Suppliers live here. No DOM and no rendering code belongs in this file.
export const supplierService = {
  list: () => supplierRepository.list(),

  validate(supplier, existing = []) {
    const companyName = clean(supplier.companyName);
    if (!companyName) throw new Error('Company name is required.');
    const duplicate = existing.some((item) => item.id !== supplier.id && clean(item.companyName).toLowerCase() === companyName.toLowerCase());
    if (duplicate) throw new Error('Duplicate company name.');
  },

  async save(supplier, existing = []) {
    this.validate(supplier, existing);
    return supplier.id ? supplierRepository.update(supplier.id, supplier) : supplierRepository.create(supplier);
  },

  remove: (id) => supplierRepository.remove(id),
};
