import { Injectable } from '@nestjs/common';
import { ReportStatus, ReportTargetType } from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { nowIso } from '../common/utils';
import { rateLimited } from '../common/api.exception';
import { CreateReportDto } from './dto/report.dto';
import { RATE_LIMITS } from '@ting/shared';

@Injectable()
export class ReportsService {
  constructor(private readonly firebase: FirebaseService) {}

  async create(reporterId: string, dto: CreateReportDto) {
    const since = new Date();
    since.setHours(since.getHours() - 24);

    const recent = await this.firebase
      .collection(COLLECTIONS.REPORTS)
      .where('reporterId', '==', reporterId)
      .where('createdAt', '>=', since.toISOString())
      .count()
      .get();

    if (recent.data().count >= RATE_LIMITS.REPORT_PER_DAY) {
      throw rateLimited('Report limit exceeded');
    }

    const now = nowIso();
    const ref = this.firebase.collection(COLLECTIONS.REPORTS).doc();

    const report = {
      id: ref.id,
      reporterId,
      targetType: dto.targetType,
      targetId: dto.targetId,
      reason: dto.reason,
      description: dto.description,
      status: ReportStatus.OPEN,
      createdAt: now,
    };

    await ref.set(report);
    return report;
  }
}
