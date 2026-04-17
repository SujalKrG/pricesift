import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class AlertsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllByUser(userId: string, limit: number, type?: string) {
    const safeLimit = Math.max(1, Math.min(limit, 200));

    return this.prisma.alert.findMany({
      where: {
        userId,
        ...(type ? { type } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: safeLimit,
      include: {
        product: {
          select: {
            id: true,
            title: true,
            imageUrl: true,
            store: true,
            url: true,
            currency: true,
            currentPrice: true,
            currentInStock: true,
          },
        },
      },
    });
  }
}

