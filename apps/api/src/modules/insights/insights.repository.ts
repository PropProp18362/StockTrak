import { Injectable } from "@nestjs/common";
import type { AiInsightDto, CreateAiInsightInput, CreateAiRecommendationInput } from "@acme/types";
import { mapAiInsight } from "../../common/dto-mapper";
import { PrismaService } from "../../prisma/prisma.service";

function toDate(value: string | undefined): Date | undefined {
  if (!value) {
    return undefined;
  }

  return new Date(value);
}

@Injectable()
export class InsightsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createInsight(input: CreateAiInsightInput): Promise<AiInsightDto> {
    const { recommendations = [], ...rest } = input;

    const result = await this.prisma.$transaction(async (tx) => {
      const insight = await tx.aiInsight.create({
        data: {
          stockId: rest.stockId,
          summary: rest.summary,
          detail: rest.detail ?? undefined,
          sentiment: rest.sentiment,
          confidence: rest.confidence ?? undefined,
          source: rest.source ?? undefined,
          generatedAt: toDate(rest.generatedAt) ?? new Date()
        }
      });

      if (recommendations.length > 0) {
        await Promise.all(
          recommendations.map((recommendation: CreateAiRecommendationInput, priorityIndex) =>
            tx.aiRecommendation.create({
              data: {
                insightId: insight.id,
                userId: recommendation.userId ?? undefined,
                action: recommendation.action,
                rationale: recommendation.rationale ?? undefined,
                priority: recommendation.priority ?? priorityIndex
              }
            })
          )
        );
      }

      return tx.aiInsight.findUnique({
        where: { id: insight.id },
        include: {
          recommendations: true
        }
      });
    });

    if (!result) {
      throw new Error("Insight creation failed");
    }

    return mapAiInsight(result);
  }

  async listByStock(stockId: string, limit = 10): Promise<AiInsightDto[]> {
    const insights = await this.prisma.aiInsight.findMany({
      where: { stockId, deletedAt: null },
      orderBy: { generatedAt: "desc" },
      take: limit,
      include: {
        recommendations: true
      }
    });

    return insights.map(mapAiInsight);
  }

  async latestForStock(stockId: string): Promise<AiInsightDto | null> {
    const insight = await this.prisma.aiInsight.findFirst({
      where: { stockId, deletedAt: null },
      orderBy: { generatedAt: "desc" },
      include: {
        recommendations: true
      }
    });

    return insight ? mapAiInsight(insight) : null;
  }
}
