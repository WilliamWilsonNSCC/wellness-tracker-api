// Store data in memory (temp); Switch to server when connected

const users = [
  { id: 1, oid: 'mock-entra-oid-001', name: 'Alice Dev',   email: 'alice@example.com' },
  { id: 2, oid: 'mock-entra-oid-002', name: 'Bob Dev',     email: 'bob@example.com'   },
  { id: 3, oid: 'mock-entra-oid-003', name: 'Charlie Dev', email: 'charlie@example.com' },
];

export function getAllUsers() {
  return users;
}

export function getUserByOid(oid) {
  return users.find(u => u.oid === oid) || null;
}
