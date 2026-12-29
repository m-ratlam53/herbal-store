import { faker } from '@faker-js/faker';

export function randomUser() {
  const first = faker.person.firstName();
  const last = faker.person.lastName();
  return {
    name: `${first} ${last}`,
    email: `e2e.${first}.${last}.${Date.now()}.${faker.string.alphanumeric(6)}@example.com`.toLowerCase(),
    password: `Test${faker.string.alphanumeric(6)}!`,
  };
}

export function randomIndianAddress(overrides = {}) {
  return {
    fullName: faker.person.fullName(),
    phone: `${faker.helpers.arrayElement(['6', '7', '8', '9'])}${faker.string.numeric(9)}`,
    line1: faker.location.streetAddress(),
    line2: faker.location.secondaryAddress(),
    city: faker.location.city(),
    state: 'Maharashtra',
    pincode: faker.string.numeric(6),
    ...overrides,
  };
}

export function randomContactMessage(overrides = {}) {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    phone: `${faker.helpers.arrayElement(['6', '7', '8', '9'])}${faker.string.numeric(9)}`,
    subject: faker.lorem.sentence({ min: 3, max: 6 }),
    message: faker.lorem.paragraph(),
    ...overrides,
  };
}

export function randomEmail() {
  return faker.internet.email().toLowerCase();
}
