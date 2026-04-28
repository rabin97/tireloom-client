type SyncByIdOptions<T extends { id: string }> = {
  previous: T[];
  next: T[];
  create: (item: T, index: number) => Promise<void>;
  update: (previousItem: T, nextItem: T, index: number) => Promise<void>;
  remove: (item: T) => Promise<void>;
  isEqual?: (left: T, right: T) => boolean;
};

export async function syncById<T extends { id: string }>({
  previous,
  next,
  create,
  update,
  remove,
  isEqual = (left, right) => JSON.stringify(left) === JSON.stringify(right),
}: SyncByIdOptions<T>) {
  const previousMap = new Map(previous.map((item) => [item.id, item]));
  const nextMap = new Map(next.map((item) => [item.id, item]));

  for (const item of previous) {
    if (!nextMap.has(item.id)) {
      await remove(item);
    }
  }

  for (const [index, item] of next.entries()) {
    const previousItem = previousMap.get(item.id);

    if (!previousItem) {
      await create(item, index);
      continue;
    }

    if (!isEqual(previousItem, item)) {
      await update(previousItem, item, index);
    }
  }
}
