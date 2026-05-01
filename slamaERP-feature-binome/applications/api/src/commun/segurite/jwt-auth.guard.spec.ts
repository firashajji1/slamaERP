import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('autorise une route publique sans passer par JWT', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(true),
    } as unknown as Reflector;

    const guard = new JwtAuthGuard(reflector);
    const parentPrototype = Object.getPrototypeOf(JwtAuthGuard.prototype);
    const parentSpy = jest.spyOn(parentPrototype, 'canActivate');
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
    expect(parentSpy).not.toHaveBeenCalled();
  });

  it('laisse le guard JWT traiter une route protegee', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(false),
    } as unknown as Reflector;

    const guard = new JwtAuthGuard(reflector);
    const parentPrototype = Object.getPrototypeOf(JwtAuthGuard.prototype);
    const parentSpy = jest.spyOn(parentPrototype, 'canActivate').mockReturnValue(true);
    const context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
    expect(parentSpy).toHaveBeenCalledWith(context);
  });
});
