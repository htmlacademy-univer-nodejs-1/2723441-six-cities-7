import { inject, injectable, injectFromBase } from 'inversify';
import { Request, Response } from 'express';
import {
  BaseController, CheckAnonymousMiddleware,
  HttpError,
  HttpMethod, PrivateRouteMiddleware,
  UploadFileMiddleware,
  ValidateDtoMiddleware,
} from '../../libs/rest/index.js';
import { Logger } from '../../libs/logger/index.js';
import { Component } from '../../types/index.js';
import { CreateUserRequest } from './create-user-request.type.js';
import { StatusCodes } from 'http-status-codes';
import { UserService } from './user-service.interface.js';
import { Config, RestSchema } from '../../libs/config/index.js';
import { fillDTO } from '../../helpers/index.js';
import { UserRdo } from './rdo/user.rdo.js';
import { LoginUserRequest } from './login-user-request.type.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { AuthService } from '../auth/index.js';
import { LoggedUserRdo } from './rdo/logged-user.rdo.js';
import { UploadAvatarRequest } from './upload-avatar-request.type.js';

@injectable()
@injectFromBase()
export class UserController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.Config) private readonly configService: Config<RestSchema>,
    @inject(Component.AuthService) private readonly authService: AuthService,
  ) {
    super(logger);
    this.logger.info('Register routes for UserController…');

    this.addRoute({
      path: '/register',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new CheckAnonymousMiddleware(),
        new ValidateDtoMiddleware(CreateUserDto)
      ]
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Post,
      handler: this.login,
      middlewares: [new ValidateDtoMiddleware(LoginUserDto)]
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Get,
      handler: this.check,
      middlewares: [new PrivateRouteMiddleware()]
    });
    this.addRoute({
      path: '/logout',
      method: HttpMethod.Get,
      handler: this.logout,
      middlewares: [new PrivateRouteMiddleware()]
    });
    this.addRoute({
      path: '/avatar',
      method: HttpMethod.Post,
      handler: this.uploadAvatar,
      middlewares: [
        new PrivateRouteMiddleware(),
        new UploadFileMiddleware(this.configService.get('UPLOAD_DIRECTORY'), 'avatar'),
      ]
    });
  }

  public async create(
    { body }: CreateUserRequest,
    res: Response,
  ): Promise<void> {
    const existsUser = await this.userService.findByEmail(body.email);

    if (existsUser) {
      throw new HttpError(
        StatusCodes.CONFLICT,
        `User with email «${body.email}» exists.`,
        'UserController'
      );
    }

    const result = await this.userService.create(body, this.configService.get('SALT'));
    this.created(res, fillDTO(UserRdo, result));
  }

  public async login(
    { body }: LoginUserRequest,
    res: Response,
  ): Promise<void> {
    const user = await this.authService.verify(body);
    const token = await this.authService.authenticate(user);
    this.ok(res, Object.assign(fillDTO(LoggedUserRdo, user), { token }));
  }

  public async check(
    { tokenPayload: { email }}: Request,
    res: Response,
  ): Promise<void> {
    const result = await this.userService.findByEmail(email);
    if (!result) {
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Unauthorized',
        'UserController'
      );
    }

    this.ok(res, fillDTO(UserRdo, result));
  }

  public async logout(
    { tokenPayload: { email }}: Request,
    res: Response,
  ) {
    await this.authService.logout(email);
    this.noContent(res, null);
  }

  public async uploadAvatar(
    { file, tokenPayload }: UploadAvatarRequest,
    res: Response
  ) {
    if (!file) {
      throw new HttpError(
        StatusCodes.UNPROCESSABLE_ENTITY,
        'Avatar file is required',
        'UserController'
      );
    }

    const result = await this.userService.uploadAvatar(tokenPayload.id, {
      avatarPath: file.filename
    });
    this.created(res, fillDTO(UserRdo, result));
  }
}
