import { Module, forwardRef } from '@nestjs/common';
import { ConversationsController } from './conversations/conversations.controller';
import { ConversationsService } from './conversations/conversations.service';
import { MessagesController } from './messages/messages.controller';
import { MessagesService } from './messages/messages.service';
import { InMemoryPresenceStore } from './presence/in-memory-presence.store';
import { PresenceService } from './presence/presence.service';
import { ChatGateway } from './gateway/chat.gateway';
import { BlocksModule } from '../blocks/blocks.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [BlocksModule, UsersModule],
  controllers: [ConversationsController, MessagesController],
  providers: [
    ConversationsService,
    MessagesService,
    InMemoryPresenceStore,
    PresenceService,
    ChatGateway,
  ],
  exports: [ConversationsService, MessagesService, PresenceService, ChatGateway],
})
export class ChatModule {}
