export const CreateUserValidationMessage = {
  name: {
    minLength: 'Minimum name length must be 1',
    maxLength: 'Maximum name length must be 15',
  },
  email: {
    invalidFormat: 'Email is invalid',
  },
  avatarPath: {
    invalidFormat: 'Avatar must be png, jpg or jpeg',
  },
  password: {
    minLength: 'Password must be at least 6 characters long',
    maxLength: 'Password must be maximum 12 characters long',
  },
  type: {
    invalidFormat: 'Type must be Pro or Standard',
  },
  jwt: {
    invalidFormat: 'Token must be valid JWT token',
  },
} as const;
