import { BadRequestException, type PipeTransform } from '@nestjs/common';
import type { ZodSchema } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown): unknown {
    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const path = first?.path?.length ? `${first.path.join('.')}: ` : '';
      throw new BadRequestException(path + (first?.message ?? 'Validation failed'));
    }
    return parsed.data;
  }
}
