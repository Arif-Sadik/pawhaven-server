export async function ensureIndexes(database) {
  await database.collection('pets').createIndexes([
    { key: { ownerUid: 1 } },
    { key: { createdAt: -1 } },
    { key: { status: 1 } },
    { key: { seedKey: 1 }, unique: true, sparse: true },
  ])

  await database.collection('adoptionRequests').createIndexes([
    { key: { userUid: 1, requestDate: -1 } },
    { key: { ownerUid: 1 } },
    { key: { petId: 1, status: 1 } },
    {
      key: { petId: 1, userUid: 1 },
      name: 'pending_request_pet_user_unique',
      unique: true,
      partialFilterExpression: { status: 'pending' },
    },
  ])
}
