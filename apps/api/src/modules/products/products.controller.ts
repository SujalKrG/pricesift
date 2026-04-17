import { BadRequestException, Body, Controller, Get, Post, Query } from "@nestjs/common";
import { CreateProductDto } from "./dto/create-product.dto";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() createProductDto: CreateProductDto) {
    if (!createProductDto?.userId || !createProductDto?.url) {
      throw new BadRequestException("userId and url are required");
    }

    return this.productsService.create(createProductDto);
  }

  @Get()
  findAll(@Query("userId") userId: string) {
    if (!userId) {
      throw new BadRequestException("userId query param is required");
    }

    return this.productsService.findAllByUser(userId);
  }
}