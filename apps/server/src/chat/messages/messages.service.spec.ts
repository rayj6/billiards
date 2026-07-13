import { MessageType } from '@ting/shared';
import { MessagesService } from './messages.service';

describe('MessagesService idempotency', () => {
  let service: MessagesService;
  let firebase: Record<string, jest.Mock>;
  let conversationsService: { assertMember: jest.Mock; updateLastMessage: jest.Mock };

  beforeEach(() => {
    conversationsService = {
      assertMember: jest.fn().mockResolvedValue(undefined),
      updateLastMessage: jest.fn().mockResolvedValue(undefined),
    };

    const existingMessage = {
      id: 'm1',
      conversationId: 'c1',
      senderId: 'u1',
      clientMessageId: 'client-1',
      type: MessageType.TEXT,
      text: 'hello',
      createdAt: '2026-01-01T00:00:00.000Z',
    };

    firebase = {
      collection: jest.fn().mockReturnValue({
        doc: jest.fn().mockReturnValue({ set: jest.fn() }),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        get: jest.fn().mockResolvedValue({
          empty: false,
          docs: [{ id: 'm1', data: () => existingMessage }],
        }),
      }),
      doc: jest.fn(),
    };

    service = new MessagesService(
      firebase as never,
      conversationsService as never,
    );

    jest.spyOn(service, 'findByClientMessageId').mockResolvedValue(existingMessage as never);
  });

  it('returns existing message for duplicate clientMessageId', async () => {
    const result = await service.send('u1', {
      conversationId: 'c1',
      clientMessageId: 'client-1',
      type: MessageType.TEXT,
      text: 'hello',
    });

    expect(result.id).toBe('m1');
    expect(conversationsService.updateLastMessage).not.toHaveBeenCalled();
  });
});
