import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators';
import { FirebaseService } from '../firebase/firebase.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly firebase: FirebaseService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Health check' })
  async health() {
    const firestoreReady = await this.firebase.isReady();
    return {
      status: firestoreReady ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      services: { firestore: firestoreReady ? 'up' : 'down' },
    };
  }

  @Get('live')
  @Public()
  @ApiOperation({ summary: 'Liveness probe' })
  live() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('ready')
  @Public()
  @ApiOperation({ summary: 'Readiness probe' })
  async ready() {
    const firestoreReady = await this.firebase.isReady();
    return {
      status: firestoreReady ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
    };
  }
}
