const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { createProduct, getAvailableProducts, discontinue } = require('../services/productService');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Product.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('createProduct', () => {
  test('creates and returns a product with the correct name, slug, and inStock default', async () => {
    const product = await createProduct({ name: 'Widget', slug: 'widget', price: 9.99 });

    expect(product.name).toBe('Widget');
    expect(product.slug).toBe('widget');
    expect(product.inStock).toBe(true);
  });

  test('throws "Slug already in use" when creating a product with a duplicate slug', async () => {
    await Product.create({ name: 'Widget', slug: 'widget', price: 9.99 });

    await expect(createProduct({ name: 'Widget Copy', slug: 'widget', price: 5 })).rejects.toThrow(
      'Slug already in use'
    );
  });

  test('throws a Mongoose ValidationError when price is negative', async () => {
    await expect(
      createProduct({ name: 'Bad Product', slug: 'bad-product', price: -1 })
    ).rejects.toThrow('min');
  });
});

describe('getAvailableProducts', () => {
  test('returns only products where inStock is true', async () => {
    await Product.create([
      { name: 'In Stock A', slug: 'in-stock-a', price: 10, inStock: true },
      { name: 'In Stock B', slug: 'in-stock-b', price: 20, inStock: true },
      { name: 'Out of Stock', slug: 'out-of-stock', price: 30, inStock: false },
    ]);

    const available = await getAvailableProducts();

    expect(available).toHaveLength(2);
    expect(available.every(p => p.inStock === true)).toBe(true);
  });
});

describe('discontinue', () => {
  test('sets inStock to false and returns the updated product', async () => {
    await Product.create({ name: 'Legacy Item', slug: 'legacy-item', price: 15 });

    const updated = await discontinue('legacy-item');

    expect(updated.inStock).toBe(false);
    expect(updated.slug).toBe('legacy-item');
  });

  test('throws "Product not found" for an unknown slug', async () => {
    await expect(discontinue('does-not-exist')).rejects.toThrow('Product not found');
  });
});
