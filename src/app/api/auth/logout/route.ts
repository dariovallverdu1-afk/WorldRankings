import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    // Eliminar la cookie de sesión configurando el maxAge a 0
    cookieStore.delete('user_session');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error en POST /api/auth/logout:', error);
    return NextResponse.json(
      { error: 'Error al cerrar sesión' },
      { status: 500 }
    );
  }
}
