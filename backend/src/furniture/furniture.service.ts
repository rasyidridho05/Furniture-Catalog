import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateFurnitureDto } from './dto/create-furniture.dto.js';
import { UpdateFurnitureDto } from './dto/update-furniture.dto.js';

@Injectable()
export class FurnitureService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateFurnitureDto) {
    await this.pastikanNamaUnik(dto.name);

    return this.prisma.furniture.create({
      data: {
        name: dto.name.trim(),
        category: dto.category,
        price: dto.price,
        desc: dto.desc?.trim() || 'Belum ada deskripsi.',
        image: dto.image?.trim() ?? '',
        isAvailable: dto.isAvailable ?? true,
      },
    });
  }

  findAll(category?: string, search?: string) {
    return this.prisma.furniture.findMany({
      where: {
        ...(category && { category }),
        ...(search && { name: { contains: search, mode: 'insensitive' } }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const item = await this.prisma.furniture.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException(`Furniture dengan id ${id} tidak ditemukan`);
    }
    return item;
  }

  async update(id: number, dto: UpdateFurnitureDto) {
    await this.findOne(id);
    if (dto.name !== undefined) await this.pastikanNamaUnik(dto.name, id);

    return this.prisma.furniture.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        category: dto.category,
        price: dto.price,
        desc:
          dto.desc === undefined
            ? undefined
            : dto.desc.trim() || 'Belum ada deskripsi.',
        image: dto.image?.trim(),
        isAvailable: dto.isAvailable,
      },
    });
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    await this.prisma.furniture.delete({ where: { id } });
    return { message: `Furniture "${item.name}" berhasil dihapus` };
  }

  async getStats() {
    const [total, perKategori, harga] = await Promise.all([
      this.prisma.furniture.count(),
      this.prisma.furniture.groupBy({
        by: ['category'],
        _count: { _all: true },
      }),
      this.prisma.furniture.aggregate({
        _min: { price: true },
        _max: { price: true },
        _avg: { price: true },
      }),
    ]);

    return {
      total,
      perCategory: perKategori.map((k) => ({
        category: k.category,
        count: k._count._all,
      })),
      price: {
        min: harga._min.price,
        max: harga._max.price,
        avg: harga._avg.price,
      },
    };
  }

  private async pastikanNamaUnik(name: string, abaikanId?: number) {
    const kembar = await this.prisma.furniture.findFirst({
      where: {
        name: { equals: name.trim(), mode: 'insensitive' },
        ...(abaikanId !== undefined && { NOT: { id: abaikanId } }),
      },
    });
    if (kembar) {
      throw new ConflictException(`Furniture dengan nama "${name}" sudah ada`);
    }
  }
}