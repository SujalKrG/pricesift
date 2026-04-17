import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import {
  ScrapeFailedError,
  ScraperRegistry,
  UnsupportedUrlError,
} from "@pricesift/scrapers";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";

@Injectable()
export class ProductsService {
  private readonly scraperRegistry = new ScraperRegistry();

  constructor(private readonly prisma: PrismaService) {}

  private normalizeUrl(url: string): string {
    let parsed: URL;

    try {
      parsed = new URL(url);
    } catch {
      throw new BadRequestException("Invalid URL");
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new BadRequestException("Only http/https URLs are supported");
    }

    parsed.hash = "";
    if (parsed.pathname !== "/") {
      parsed.pathname = parsed.pathname.replace(/\/$/, "");
    }

    return parsed.toString();
  }

  async create(createProductDto: CreateProductDto) {
    const normalizedUrl = this.normalizeUrl(createProductDto.url);

    let scraped;
    try {
      const scraper = this.scraperRegistry.resolve(normalizedUrl);
      scraped = await scraper.scrape(normalizedUrl);
    } catch (error: unknown) {
      if (error instanceof UnsupportedUrlError) {
        throw new BadRequestException(error.message);
      }

      if (error instanceof ScrapeFailedError) {
        throw new UnprocessableEntityException(error.message);
      }

      throw new UnprocessableEntityException("Failed to ingest product from URL");
    }

    const now = new Date();

    try {
      return await this.prisma.product.create({
        data: {
          userId: createProductDto.userId,
          url: createProductDto.url,
          normalizedUrl,
          title: scraped.title,
          imageUrl: scraped.imageUrl ?? null,
          store: scraped.store,
          currency: scraped.currency,
          currentPrice: scraped.price,
          currentInStock: scraped.inStock,
          lastCheckedAt: now,
          lastPriceChangedAt: now,
          snapshots: {
            create: {
              price: scraped.price,
              currency: scraped.currency,
              inStock: scraped.inStock,
              capturedAt: now,
            },
          },
        },
      });
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ConflictException("Product already exists for this user");
        }

        if (error.code === "P2003") {
          throw new NotFoundException("User not found");
        }
      }

      throw error;
    }
  }

  async findAllByUser(userId: string) {
    return this.prisma.product.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findByIdForUser(userId: string, productId: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        id: productId,
        userId,
      },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    return product;
  }

  async findSnapshotsByProductForUser(userId: string, productId: string, limit: number) {
    const safeLimit = Math.max(1, Math.min(limit, 365));

    const product = await this.prisma.product.findFirst({
      where: {
        id: productId,
        userId,
      },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    return this.prisma.productSnapshot.findMany({
      where: { productId },
      orderBy: { capturedAt: "asc" },
      take: safeLimit,
    });
  }
}
