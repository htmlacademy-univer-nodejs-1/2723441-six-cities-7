import { inject, injectable, injectFromBase } from 'inversify';
import { Request, Response } from 'express';
import {
  BaseController, CheckAuthorMiddleware, DocumentExistsMiddleware,
  HttpMethod, PrivateRouteMiddleware, UploadFieldsMiddleware, ValidateCityMiddleware,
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
import { UserService } from '../user/index.js';
import { ParamOfferId } from './type/param-offerid.type.js';
import { CommentRdo, CommentService, CreateCommentDto } from '../comment/index.js';
import { CreateCommentRequest } from '../comment/types/create-comment-request.type.js';
import { Config, RestSchema } from '../../libs/config/index.js';
import { UserRdo } from '../user/rdo/user.rdo.js';
import { NormalizeOfferDataMiddleware } from './middleware/normalize-offer-data.middleware.js';

@injectable()
@injectFromBase()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.CommentService) private readonly commentService: CommentService,
    @inject(Component.Config) private readonly configService: Config<RestSchema>,
  ) {
    super(logger);

    this.logger.info('Register routes for OfferController…');

    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/create',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new PrivateRouteMiddleware(),
        new UploadFieldsMiddleware(this.configService.get('UPLOAD_DIRECTORY'), [
          { name: 'preview', maxCount: 1 },
          { name: 'photos', maxCount: 6 },
        ]),
        new NormalizeOfferDataMiddleware(),
        new ValidateDtoMiddleware(CreateOfferDto),
      ]
    });
    this.addRoute({
      path: '/favourite',
      method: HttpMethod.Get,
      handler: this.getFavourites,
      middlewares: [new PrivateRouteMiddleware()]
    });
    this.addRoute({
      path: '/favourite/:offerId/add',
      method: HttpMethod.Post,
      handler: this.addFavourite,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/favourite/:offerId/delete',
      method: HttpMethod.Delete,
      handler: this.deleteFavourite,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId/edit',
      method: HttpMethod.Patch,
      handler: this.update,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(UpdateOfferDto),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
        new CheckAuthorMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId/delete',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
        new CheckAuthorMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({ path: '/:city/premium',
      method: HttpMethod.Get,
      handler: this.getPremiumByCity,
      middlewares: [new ValidateCityMiddleware()]
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Get,
      handler: this.getComments,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Post,
      handler: this.createComment,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(CreateCommentDto),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const limit = typeof req.query.offersCount === 'string' && !isNaN(parseInt(req.query.offersCount, 10)) ? req.query.offersCount : undefined;
    const offers = await this.offerService.find(req.tokenPayload, limit);
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async create(
    { body, tokenPayload }: Request<Record<string, unknown>, Record<string, unknown>, CreateOfferDto>,
    res: Response
  ): Promise<void> {
    const result = await this.offerService.create({ ...body, authorId: tokenPayload.id });
    this.created(res, fillDTO(FullOfferRdo, result));
  }

  public async show(
    { params, tokenPayload }: Request<ParamOfferId>,
    res: Response
  ): Promise<void> {
    const offer = await this.offerService.findById(tokenPayload, params.offerId);
    this.ok(res, fillDTO(FullOfferRdo, offer));
  }

  public async update(
    { params, body, tokenPayload }: Request<ParamOfferId, Record<string, unknown>, UpdateOfferDto>,
    res: Response
  ): Promise<void> {
    const result = await this.offerService.updateById(params.offerId, { ...body, authorId: tokenPayload.id });
    this.ok(res, fillDTO(FullOfferRdo, result));
  }

  public async delete(
    { params, tokenPayload }: Request<ParamOfferId>,
    res: Response
  ): Promise<void> {
    const offer = await this.offerService.deleteById(params.offerId, tokenPayload.id);
    await this.commentService.deleteByOfferId(params.offerId);
    this.noContent(res, offer);
  }

  public async getPremiumByCity(
    { params, tokenPayload }: Request<{city: City}>,
    res: Response
  ): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(tokenPayload, params.city);
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async getFavourites(
    { tokenPayload }: Request,
    res: Response
  ): Promise<void> {
    const offers = await this.userService.getFavourites(tokenPayload.id);
    this.ok(res, fillDTO(OfferRdo, offers));
  }

  public async addFavourite(
    { params, tokenPayload }: Request<ParamOfferId>,
    res: Response
  ): Promise<void> {
    const offer = await this.userService.addFavourite(tokenPayload.id, params.offerId);
    this.ok(res, fillDTO(UserRdo, offer));
  }

  public async deleteFavourite(
    { params, tokenPayload }: Request<ParamOfferId>,
    res: Response
  ): Promise<void> {
    await this.userService.deleteFavourite(tokenPayload.id, params.offerId);
    this.noContent(res, null);
  }

  public async getComments({ params }: Request<ParamOfferId>, res: Response): Promise<void> {
    const comments = await this.commentService.findByOfferId(params.offerId);
    this.ok(res, fillDTO(CommentRdo, comments));
  }

  public async createComment(
    { params, body, tokenPayload }: CreateCommentRequest,
    res: Response
  ): Promise<void> {
    const comment = await this.commentService.create(params.offerId, { ...body, userId: tokenPayload.id });
    await this.offerService.incCommentCount(params.offerId);
    await this.offerService.updateRating(params.offerId, body.rating);
    this.created(res, fillDTO(CommentRdo, comment));
  }
}
