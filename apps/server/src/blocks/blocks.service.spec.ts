import { ErrorCode } from '@ting/shared';
import { BlocksService } from './blocks.service';
import { badRequest } from '../common/api.exception';

describe('BlocksService', () => {
  let service: BlocksService;
  let firebase: {
    doc: jest.Mock;
    collection: jest.Mock;
  };

  beforeEach(() => {
    firebase = {
      doc: jest.fn(),
      collection: jest.fn(),
    };
    service = new BlocksService(firebase as never);
  });

  it('should throw when blocking self', async () => {
    await expect(service.block('u1', 'u1')).rejects.toMatchObject({
      code: ErrorCode.VALIDATION_ERROR,
    });
  });

  it('assertUsersCanInteract should pass for same user', async () => {
    await expect(
      service.assertUsersCanInteract('u1', 'u1'),
    ).resolves.toBeUndefined();
  });

  it('assertUsersCanInteract should throw when blocked', async () => {
    jest.spyOn(service, 'isBlocked').mockResolvedValue(true);
    await expect(
      service.assertUsersCanInteract('u1', 'u2'),
    ).rejects.toMatchObject({ code: ErrorCode.USER_BLOCKED });
  });
});
