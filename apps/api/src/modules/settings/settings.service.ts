import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getByUser(userId: string) {
    const [user, latestWatch, activeProducts, activeWatches, unreadAlerts] = await this.prisma.$transaction([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          createdAt: true,
          telegramConnection: {
            select: {
              id: true,
              telegramChatId: true,
              telegramUserId: true,
              telegramUsername: true,
              isActive: true,
              connectedAt: true,
              lastTestedAt: true,
            },
          },
        },
      }),
      this.prisma.watch.findFirst({
        where: { userId, isActive: true },
        orderBy: { updatedAt: "desc" },
        select: {
          alertOnPriceDrop: true,
          alertOnLowestPrice: true,
          alertOnBackInStock: true,
          targetPrice: true,
          cooldownHours: true,
        },
      }),
      this.prisma.product.count({
        where: { userId, isActive: true },
      }),
      this.prisma.watch.count({
        where: { userId, isActive: true },
      }),
      this.prisma.alert.count({
        where: { userId, isRead: false },
      }),
    ]);

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
      telegram: user.telegramConnection,
      preferences: {
        source: latestWatch ? "latest_active_watch" : "defaults",
        alertOnPriceDrop: latestWatch?.alertOnPriceDrop ?? true,
        alertOnTargetReached: latestWatch?.targetPrice !== null,
        alertOnLowestPrice: latestWatch?.alertOnLowestPrice ?? true,
        alertOnBackInStock: latestWatch?.alertOnBackInStock ?? false,
        cooldownHours: latestWatch?.cooldownHours ?? 12,
      },
      stats: {
        activeProducts,
        activeWatches,
        unreadAlerts,
      },
    };
  }
}

