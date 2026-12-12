import { inject, injectable } from 'inversify';
import { Request, Response } from 'express';
import {
  BaseController,
  HttpError,
  HttpMethod,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware
} from '../../libs/rest/index.js';
import { Logger } from '../../libs/logger/index.js';
import { City, Component } from '../../types/index.js';
import { OfferService } from './offer-service.interface.js';
import { fillDTO } from '../../helpers/index.js';
import { OfferRdo, FullOfferRdo } from './rdo/offer.rdo.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { AuthorizedUserDto } from '../user/dto/authorized-user.dto.js';
import { UserService } from '../user/index.js';
import { StatusCodes } from 'http-status-codes';
import { ParamOfferId } from './type/param-offerid.type.js';
import {CommentRdo, CommentService, CreateCommentDto} from '../comment/index.js';
import { CreateCommentRequest } from '../comment/types/create-comment-request.type.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.CommentService) private readonly commentService: CommentService,
  ) {
    super(logger);

    this.logger.info('Register routes for OfferController…');

    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/create',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [new ValidateDtoMiddleware(CreateOfferDto)]
    });
    this.addRoute({
      path: '/favourite',
      method: HttpMethod.Get,
      handler: this.getFavourites,
      middlewares: [new ValidateDtoMiddleware(AuthorizedUserDto)] //?
    });
    this.addRoute({
      path: '/favourite/:offerId/add',
      method: HttpMethod.Post,
      handler: this.addFavourite,
      middlewares: [new ValidateObjectIdMiddleware('offerId')]
    });
    this.addRoute({
      path: '/favourite/:offerId/delete',
      method: HttpMethod.Delete,
      handler: this.deleteFavourite,
      middlewares: [new ValidateObjectIdMiddleware('offerId')]
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show,
      middlewares: [new ValidateObjectIdMiddleware('offerId')]
    });
    this.addRoute({
      path: '/:offerId/edit',
      method: HttpMethod.Patch,
      handler: this.update,
      middlewares: [new ValidateObjectIdMiddleware('offerId'), new ValidateDtoMiddleware(UpdateOfferDto)]
    });
    this.addRoute({
      path: '/:offerId/delete',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [new ValidateObjectIdMiddleware('offerId')]
    });
    this.addRoute({ path: '/:city/premium',
      method: HttpMethod.Get,
      handler: this.getPremiumByCity,
      middlewares: [new ValidateObjectIdMiddleware('offerId')]
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Get,
      handler: this.getComments,
      middlewares: [new ValidateObjectIdMiddleware('offerId')]
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Post,
      handler: this.createComment,
      middlewares: [new ValidateObjectIdMiddleware('offerId'), new ValidateDtoMiddleware(CreateCommentDto)]
    });
  }

  public async index(_req: Request, res: Response): Promise<void> {
    const offers = await this.offerService.find();
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async create(
    { body }: Request<Record<string, unknown>, Record<string, unknown>, { createDto: CreateOfferDto, authDto: AuthorizedUserDto }>,
    res: Response
  ): Promise<void> {
    const result = await this.offerService.create(body.createDto, body.authDto);
    this.created(res, fillDTO(FullOfferRdo, result));
  }

  public async show(
    { params }: Request<ParamOfferId>,
    res: Response
  ): Promise<void> {
    const offer = await this.offerService.findById(params.offerId);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id ${params.offerId} not found.`,
        'OfferController'
      );
    }

    this.ok(res, fillDTO(FullOfferRdo, offer));
  }

  public async update(
    { params, body }: Request<ParamOfferId, Record<string, unknown>, { updateDto: UpdateOfferDto, authDto: AuthorizedUserDto }>,
    res: Response
  ): Promise<void> {
    const result = await this.offerService.updateById(params.offerId, body.updateDto, body.authDto);

    if (!result) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id ${params.offerId} not found.`,
        'OfferController'
      );
    }

    this.ok(res, fillDTO(FullOfferRdo, result));
  }

  public async delete(
    { params, body }: Request<ParamOfferId, Record<string, unknown>, AuthorizedUserDto>,
    res: Response
  ): Promise<void> {
    const offer = await this.offerService.deleteById(params.offerId, body);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id ${params.offerId} not found.`,
        'OfferController'
      );
    }

    await this.commentService.deleteByOfferId(params.offerId);
    this.noContent(res, offer);
  }

  public async getPremiumByCity(
    { params }: Request<{city: City}>,
    res: Response
  ): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(params.city);
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async getFavourites(
    { body }: Request<Record<string, unknown>, Record<string, unknown>, AuthorizedUserDto>,
    res: Response
  ): Promise<void> {
    const offers = await this.userService.getFavourites(body);
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async addFavourite(
    { params, body }: Request<ParamOfferId, Record<string, unknown>, AuthorizedUserDto>,
    res: Response
  ): Promise<void> {
    const offer = await this.userService.addFavourite(body, params.offerId);
    this.ok(res, fillDTO(FullOfferRdo, offer));
  }

  public async deleteFavourite(
    { params, body }: Request<ParamOfferId, Record<string, unknown>, AuthorizedUserDto>,
    res: Response
  ): Promise<void> {
    await this.userService.deleteFavourite(body, params.offerId);
    this.noContent(res, null);
  }

  public async getComments({ params }: Request<ParamOfferId>, res: Response): Promise<void> {
    if (!await this.offerService.exists(params.offerId)) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id ${params.offerId} not found.`,
        'OfferController'
      );
    }

    const comments = await this.commentService.findByOfferId(params.offerId);
    this.ok(res, fillDTO(CommentRdo, comments));
  }

  public async createComment(
    { body }: CreateCommentRequest,
    res: Response
  ): Promise<void> {
    if (! await this.offerService.exists(body.offerId)) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with id ${body.offerId} not found.`,
        'CommentController'
      );
    }

    const comment = await this.commentService.create(body);
    await this.offerService.incCommentCount(body.offerId);
    this.created(res, fillDTO(CommentRdo, comment));
  }
}
