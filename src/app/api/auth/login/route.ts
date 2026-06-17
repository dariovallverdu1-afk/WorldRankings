import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email y contraseña son obligatorios' },
        { status: 400 }
      );
    }

    // Buscar el usuario en la base de datos real
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Credenciales incorrectas. Pruebe con admin@autorank.com y admin123' },
        { status: 401 }
      );
    }

    // Comparar la contraseña ingresada con el hash guardado en base de datos
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Contraseña incorrecta. Pruebe con admin@autorank.com y admin123' },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    
    // Escribir la cookie de sesión de forma segura y httpOnly
    cookieStore.set({
      name: 'user_session',
      value: JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: user.role,
      }),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60, // 1 hora de sesión activa
      path: '/',
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error en POST /api/auth/login:', error);
    return NextResponse.json(
      { error: 'Error interno en la autenticación' },
      { status: 500 }
    );
  }
}
