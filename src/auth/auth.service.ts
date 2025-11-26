import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // ====================================
  //        LOGIN UNIVERSAL
  // ====================================
  async login(dto: { email: string; password: string }) {
    const { email, password } = dto;

    let user: any = null;
    let role = '';

    // 1️⃣ Buscar Admin
    user = await this.prisma.admin.findUnique({ where: { email } });
    if (user) role = 'admin';

    // 2️⃣ Buscar Teacher
    if (!user) {
      user = await this.prisma.teacher.findUnique({ where: { email } });
      if (user) role = 'teacher';
    }

    // 3️⃣ Buscar Student
    if (!user) {
      user = await this.prisma.student.findUnique({ where: { email } });
      if (user) role = 'student';
    }

    // Si no existe el email en ninguna tabla
    if (!user) {
      throw new UnauthorizedException('Correo no registrado');
    }

    // 4️⃣ Validar contraseña
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      throw new UnauthorizedException('Contraseña incorrecta');
    }

    // 5️⃣ Token JWT
    const payload = {
      sub: user.id,
      email: user.email,
      role,
    };

    return {
      message: 'Login correcto',
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        role,
        name: user.name,
      },
    };
  }
}
