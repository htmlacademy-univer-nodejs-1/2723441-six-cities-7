import { UserService } from './user-service.interface.js';
import { DocumentType, types } from '@typegoose/typegoose';
import { UserEntity } from './user.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { inject, injectable } from 'inversify';
import { Component } from '../../types/index.js';
import { Logger } from '../../libs/logger/index.js';
import { OfferEntity } from '../offer/index.js';
import { UploadAvatarDto } from './dto/upload-avatar.dto.js';
import { DEFAULT_AVATAR_FILE_NAME } from './user.constant.js';

@injectable()
export class DefaultUserService implements UserService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.UserModel) private readonly userModel: types.ModelType<UserEntity>
  ) {
  }

  public async addFavourite(userId: string, offerId: string): Promise<DocumentType<UserEntity> | null> {
    const user = await this.userModel
      .findById(userId)
      .exec();

    if (!user) {
      return Promise.reject(new Error('Пользователь не найден'));
    }

    return this.userModel.findByIdAndUpdate(
      user.id,
      { $addToSet: { favouriteOffers: offerId } },
      { returnDocument: 'after' });
  }

  public async deleteFavourite(userId: string, offerId: string): Promise<DocumentType<UserEntity> | null> {
    const user = await this.userModel
      .findById(userId)
      .exec();

    if (!user) {
      return Promise.reject(new Error('Пользователь не найден'));
    }

    return this.userModel.findByIdAndUpdate(
      user.id,
      { $pull: { favouriteOffers: offerId } },
      { returnDocument: 'after' });
  }

  public async getFavourites(userId: string): Promise<DocumentType<OfferEntity>[]> {
    const user = await this.userModel
      .findById(userId)
      .populate<{ favouriteOffers: DocumentType<OfferEntity>[] }>('favouriteOffers')
      .exec();

    if (!user) {
      return Promise.reject(new Error('Пользователь не найден'));
    }

    const offers = user.favouriteOffers;
    for (const offer of offers) {
      offer.isFavourite = true;
    }

    return offers;
  }

  public async create(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>> {
    const user = await this.findByEmail(dto.email);
    if (user) {
      return Promise.reject('Пользователь с таким email уже существует');
    }

    const newUser = new UserEntity({ ...dto, avatarPath: DEFAULT_AVATAR_FILE_NAME });
    newUser.setPassword(dto.password, salt);

    const result = await this.userModel.create(newUser);
    this.logger.info(`New user created: ${newUser.email}`);

    return result;
  }

  public async findOrCreate(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>> {
    const existedUser = await this.findByEmail(dto.email);

    if (existedUser) {
      return existedUser;
    }

    return this.create(dto, salt);
  }

  public async findByEmail(email: string): Promise<DocumentType<UserEntity> | null> {
    return this.userModel.findOne({email});
  }

  public async findById(id: string): Promise<DocumentType<UserEntity> | null> {
    return this.userModel.findOne({id});
  }

  public async uploadAvatar(id: string, dto: UploadAvatarDto): Promise<DocumentType<UserEntity> | null> {
    return this.userModel.findByIdAndUpdate(id, dto, {new: true}).exec();
  }
}
