export const CreateCommentValidationMessage = {
  text: {
    minLength: 'Minimum comment length must be 5',
    maxLength: 'Maximum comment length must be 1024',
  },
  offerId: {
    invalidId: 'OfferId field must be a valid id',
  },
  userId: {
    invalidId: 'UserId field must be a valid id',
  },
} as const;
