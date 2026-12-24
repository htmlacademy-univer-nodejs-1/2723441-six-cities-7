import { Command } from './command.interface.js';
import { TSVFileReader } from '../../shared/libs/file-reader/index.js';
import { createOffer, getErrorMessage, getMongoURI } from '../../shared/helpers/index.js';
import { DefaultOfferService, OfferModel, OfferService } from '../../shared/modules/offer/index.js';
import { DatabaseClient, MongoDatabaseClient } from '../../shared/libs/database-client/index.js';
import { Logger } from '../../shared/libs/logger/index.js';
import { PinoLogger } from '../../shared/libs/logger/index.js';
import { Component, Offer } from '../../shared/types/index.js';
import { DefaultUserService, UserModel, UserService } from '../../shared/modules/user/index.js';
import { inject } from 'inversify';
import { Config, RestSchema } from '../../shared/libs/config/index.js';

export class ImportCommand implements Command {
  private offerService: OfferService;
  private userService: UserService;
  private databaseClient: DatabaseClient;
  private readonly logger: Logger;

  constructor(
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    this.onImportedLine = this.onImportedLine.bind(this);
    this.onCompleteImport = this.onCompleteImport.bind(this);

    this.logger = new PinoLogger();
    this.offerService = new DefaultOfferService(this.logger, OfferModel, UserModel);
    this.userService = new DefaultUserService(this.logger, UserModel);
    this.databaseClient = new MongoDatabaseClient(this.logger);
  }

  private async onImportedLine(line: string, resolve: () => void) {
    const offer = createOffer(line);
    await this.saveOffer(offer);
    resolve();
  }

  private onCompleteImport(count: number) {
    console.info(`${count} rows imported.`);
    this.databaseClient.disconnect();
  }

  private async saveOffer(offer: Offer) {
    const user = await this.userService.findOrCreate({
      name: offer.author.name,
      email: offer.author.email,
      password: offer.author.password,
      type: offer.author.type ?? 'Standard',
    }, this.config.get('SALT'));

    await this.offerService.create({
      title: offer.title,
      description: offer.description,
      publishDate: offer.publishDate,
      city: offer.city,
      preview: offer.preview,
      photos: offer.photos,
      isPremium: offer.isPremium,
      rating: offer.rating,
      accommodationType: offer.accommodationType,
      roomsCount: offer.roomsCount,
      guestsCount: offer.guestsCount,
      rentalCost: offer.rentalCost,
      amenities: offer.amenities,
      authorId: user.id,
      coordinates: offer.coordinates,
    });
  }

  public getName(): string {
    return '--import';
  }

  public async execute(filename: string): Promise<void> {
    const uri = getMongoURI(this.config.get('DB_USER'), this.config.get('DB_PASSWORD'),
      this.config.get('DB_HOST'), this.config.get('DB_PORT'), this.config.get('DB_NAME'));
    await this.databaseClient.connect(uri);

    const fileReader = new TSVFileReader(filename.trim());

    fileReader.on('line', this.onImportedLine);
    fileReader.on('end', this.onCompleteImport);

    try {
      await fileReader.read();
    } catch (error) {
      console.error(`Can't import data from file: ${filename}`);
      console.error(getErrorMessage(error));
    }
  }
}
