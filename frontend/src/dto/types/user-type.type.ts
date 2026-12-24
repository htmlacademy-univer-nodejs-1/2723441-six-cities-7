export const UserTypes = ['Pro', 'Standard'] as const;
export type UserType = typeof UserTypes[number];
