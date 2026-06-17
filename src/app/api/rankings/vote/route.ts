import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('user_session');

    if (!sessionCookie?.value) {
      return NextResponse.json(
        { error: 'Debe iniciar sesión para poder votar.' },
        { status: 401 }
      );
    }

    let userData;
    try {
      userData = JSON.parse(sessionCookie.value);
    } catch (e) {
      return NextResponse.json(
        { error: 'Sesión inválida.' },
        { status: 401 }
      );
    }

    const userId = userData.id;
    const body = await request.json();
    const { rankingEntryId, value } = body;

    if (typeof rankingEntryId !== 'number' || (value !== 1 && value !== -1)) {
      return NextResponse.json(
        { error: 'Datos de votación inválidos.' },
        { status: 400 }
      );
    }

    // Verificar que la entrada de ranking existe
    const entry = await prisma.rankingEntry.findUnique({
      where: { id: rankingEntryId },
    });

    if (!entry) {
      return NextResponse.json(
        { error: 'La entrada de ranking especificada no existe.' },
        { status: 404 }
      );
    }

    // Transacción para garantizar atomicidad
    const result = await prisma.$transaction(async (tx) => {
      const existingVote = await tx.vote.findUnique({
        where: {
          userId_rankingEntryId: {
            userId,
            rankingEntryId,
          },
        },
      });

      let netChange = 0;
      let newUserVote = 0;

      if (existingVote) {
        if (existingVote.value === value) {
          // Retirar el voto
          await tx.vote.delete({
            where: { id: existingVote.id },
          });
          netChange = -value;
          newUserVote = 0;
        } else {
          // Cambiar el voto (de up a down, o viceversa)
          await tx.vote.update({
            where: { id: existingVote.id },
            data: { value },
          });
          netChange = value - existingVote.value; // +2 o -2
          newUserVote = value;
        }
      } else {
        // Voto nuevo
        await tx.vote.create({
          data: {
            userId,
            rankingEntryId,
            value,
          },
        });
        netChange = value;
        newUserVote = value;
      }

      // Actualizar el contador acumulado de votos en la base de datos
      const updatedEntry = await tx.rankingEntry.update({
        where: { id: rankingEntryId },
        data: {
          voteCount: {
            increment: netChange,
          },
        },
      });

      return {
        voteCount: updatedEntry.voteCount,
        userVote: newUserVote,
      };
    });

    return NextResponse.json({
      success: true,
      voteCount: result.voteCount,
      userVote: result.userVote,
    });
  } catch (error) {
    console.error('Error en POST /api/rankings/vote:', error);
    return NextResponse.json(
      { error: 'Error interno al procesar el voto.' },
      { status: 500 }
    );
  }
}
