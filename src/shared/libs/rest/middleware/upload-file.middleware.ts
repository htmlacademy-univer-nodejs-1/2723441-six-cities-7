import { NextFunction, Request, Response } from 'express';
import multer, { diskStorage } from 'multer';
import { extension } from 'mime-types';
import { Middleware } from './middleware.interface.js';
import { nanoid } from 'nanoid';

export type UploadFieldConfig = {
  name: string;
  maxCount?: number;
};

function createDiskStorage(uploadDirectory: string) {
  return diskStorage({
    destination: uploadDirectory,
    filename: (_req, file, callback) => {
      const fileExtension = extension(file.mimetype);
      const filename = nanoid();
      callback(null, `${filename}.${fileExtension}`);
    }
  });
}

export class UploadFileMiddleware implements Middleware {
  constructor(
    private uploadDirectory: string,
    private fieldName: string,
    private count?: number,
  ) {}

  public async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
    const storage = createDiskStorage(this.uploadDirectory);

    const uploadMiddleware = this.count
      ? multer({ storage }).array(this.fieldName, this.count)
      : multer({ storage }).single(this.fieldName);

    uploadMiddleware(req, res, next);
  }
}

export class UploadFieldsMiddleware implements Middleware {
  constructor(
    private uploadDirectory: string,
    private fields: UploadFieldConfig[],
  ) {}

  public async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
    const storage = createDiskStorage(this.uploadDirectory);
    const uploadMiddleware = multer({ storage }).fields(this.fields);

    uploadMiddleware(req, res, next);
  }
}
