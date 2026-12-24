import { inject, injectable } from 'inversify';
import { DEFAULT_STATIC_IMAGES, STATIC_RESOURCE_FIELDS } from './path-transformer.constant.js';
import { Component } from '../../../types/index.js';
import { Logger } from '../../logger/index.js';
import { STATIC_FILES_ROUTE, STATIC_UPLOAD_ROUTE } from '../../../../rest/rest.constant.js';
import { getFullServerPath } from '../../../helpers/index.js';
import { Config, RestSchema } from '../../config/index.js';

@injectable()
export class PathTransformer {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    this.logger.info('PathTransformer created!');
  }

  private hasDefaultImage(value: string) {
    return DEFAULT_STATIC_IMAGES.includes(value);
  }

  private isStaticProperty(property: string) {
    return STATIC_RESOURCE_FIELDS.includes(property);
  }

  private toStaticPath(value: string): string {
    if (/^https?:\/\//i.test(value)) {
      return value;
    }

    const serverPath = getFullServerPath(this.config.get('HOST'), this.config.get('PORT'));
    const normalizedValue = value.startsWith('/') ? value : `/${value}`;

    if (
      normalizedValue.startsWith(`${STATIC_UPLOAD_ROUTE}/`)
      || normalizedValue.startsWith(`${STATIC_FILES_ROUTE}/`)
    ) {
      return `${serverPath}${normalizedValue}`;
    }

    const rootPath = this.hasDefaultImage(value) ? STATIC_FILES_ROUTE : STATIC_UPLOAD_ROUTE;
    return `${serverPath}${rootPath}/${value}`;
  }

  private transformValue(data: unknown, key?: string): unknown {
    if (Array.isArray(data)) {
      return data.map((item) => this.transformValue(item, key));
    }

    if (data !== null && typeof data === 'object') {
      if (data instanceof Date || Buffer.isBuffer(data)) {
        return data;
      }

      for (const [entryKey, entryValue] of Object.entries(data)) {
        (data as Record<string, unknown>)[entryKey] = this.transformValue(entryValue, entryKey);
      }

      return data;
    }

    if (typeof data === 'string' && key && this.isStaticProperty(key)) {
      return this.toStaticPath(data);
    }

    return data;
  }

  public execute<T>(data: T): T {
    return this.transformValue(data) as T;
  }
}
