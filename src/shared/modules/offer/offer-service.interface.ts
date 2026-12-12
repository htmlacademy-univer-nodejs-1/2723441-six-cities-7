import {CreateOfferDto} from './dto/create-offer.dto.js';
import {OfferEntity} from './offer.entity.js';
import {DocumentType} from '@typegoose/typegoose';
import {UpdateOfferDto} from './dto/update-offer.dto.js';
import {AuthorizedUserDto} from '../user/dto/authorized-user.dto.js';
import {DocumentExists} from '../../types/index.js';

export interface OfferService extends DocumentExists {
  create(dto: CreateOfferDto, authDto: AuthorizedUserDto): Promise<DocumentType<OfferEntity>>;
  updateById(id: string, dto: UpdateOfferDto, authDto: AuthorizedUserDto): Promise<DocumentType<OfferEntity> | null>;
  deleteById(id: string, authDto: AuthorizedUserDto): Promise<DocumentType<OfferEntity> | null>;
  find(): Promise<DocumentType<OfferEntity>[]>;
  findById(id: string): Promise<DocumentType<OfferEntity> | null>;
  findPremiumByCity(city: string): Promise<DocumentType<OfferEntity>[]>;
  incCommentCount(offerId: string): Promise<DocumentType<OfferEntity> | null>;
  updateRating(offerId: string, rating: number): Promise<DocumentType<OfferEntity> | null>;
  exists(documentId: string): Promise<boolean>;
}
