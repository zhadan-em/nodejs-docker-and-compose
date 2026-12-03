import { ValueTransformer } from 'typeorm';

export const numericTransformer: ValueTransformer = {
  to: (data: number | null) => data,
  from: (data: string | null) => (data !== null ? parseFloat(data) : null),
};
