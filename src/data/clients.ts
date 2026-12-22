import { getCollection } from 'astro:content';

export const getClients = async () =>
  (await getCollection('clients', ({ data }) => !data.hidden)).sort(
    (a, b) => a.data.order - b.data.order,
  );
