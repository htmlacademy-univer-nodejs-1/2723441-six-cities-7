import { NextFunction, Request, Response } from 'express';
import { Middleware } from '../../../libs/rest/index.js';

type UploadedFiles = Record<string, Express.Multer.File[]>;

function toBoolean(value: unknown): unknown {
  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  return value;
}

function toNumber(value: unknown): unknown {
  if (typeof value === 'string' && value.trim() !== '') {
    const numberValue = Number(value);
    return Number.isNaN(numberValue) ? value : numberValue;
  }

  return value;
}

function toArray(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmedValue = value.trim();
  if (trimmedValue.startsWith('[')) {
    try {
      const parsedValue = JSON.parse(trimmedValue);
      if (Array.isArray(parsedValue)) {
        return parsedValue;
      }
    } catch {
      return value;
    }
  }

  return trimmedValue === '' ? [] : [value];
}

function toCoordinates(body: Record<string, unknown>): unknown {
  let coordinates = body.coordinates;
  const latitude = body['coordinates[latitude]'] ?? body['coordinates.latitude'];
  const longitude = body['coordinates[longitude]'] ?? body['coordinates.longitude'];

  if (coordinates === undefined) {
    if (latitude !== undefined || longitude !== undefined) {
      coordinates = { latitude, longitude };
    } else if (body.latitude !== undefined || body.longitude !== undefined) {
      coordinates = { latitude: body.latitude, longitude: body.longitude };
    }
  } else if (typeof coordinates === 'string') {
    try {
      coordinates = JSON.parse(coordinates);
    } catch {
      return coordinates;
    }
  }

  if (coordinates !== null && typeof coordinates === 'object' && !Array.isArray(coordinates)) {
    const coordinatesObject = coordinates as Record<string, unknown>;
    return {
      latitude: toNumber(coordinatesObject.latitude),
      longitude: toNumber(coordinatesObject.longitude),
    };
  }

  return coordinates;
}

export class NormalizeOfferDataMiddleware implements Middleware {
  public execute(req: Request, _res: Response, next: NextFunction): void {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body) {
      next();
      return;
    }

    const files = req.files as UploadedFiles | undefined;
    const previewFile = files?.preview?.[0];
    const photoFiles = files?.photos ?? [];

    if (previewFile) {
      body.preview = previewFile.filename;
    }

    if (photoFiles.length > 0) {
      body.photos = photoFiles.map((file) => file.filename);
    } else if ('photos' in body) {
      body.photos = toArray(body.photos);
    }

    if ('isPremium' in body) {
      body.isPremium = toBoolean(body.isPremium);
    }

    for (const field of ['rating', 'roomsCount', 'guestsCount', 'rentalCost']) {
      if (field in body) {
        body[field] = toNumber(body[field]);
      }
    }

    if ('amenities' in body) {
      body.amenities = toArray(body.amenities);
    }

    body.coordinates = toCoordinates(body);
    delete body['coordinates[latitude]'];
    delete body['coordinates[longitude]'];
    delete body['coordinates.latitude'];
    delete body['coordinates.longitude'];

    next();
  }
}
