import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface CandidatePositionInfo {
    fullName: string;
    current_interview_step: string;
    averageScore: number | null;
}

export const getCandidatesByPosition = async (positionId: number): Promise<CandidatePositionInfo[] | null> => {
    try {
        // Obtener todas las aplicaciones para la posición con datos relacionados
        const applications = await prisma.application.findMany({
            where: { positionId: positionId },
            include: {
                candidate: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                },
                interviews: {
                    select: {
                        score: true
                    }
                },
                interviewStep: {
                    select: {
                        name: true
                    }
                }
            }
        });

        // Si no hay aplicaciones, retornar null
        if (applications.length === 0) {
            return null;
        }

        // Formatear los datos y calcular el promedio de scores
        const candidatesInfo: CandidatePositionInfo[] = applications.map(application => {
            // Calcular promedio de scores (filtrar valores null)
            const scores = application.interviews
                .map(interview => interview.score)
                .filter((score): score is number => score !== null);

            let averageScore: number | null = null;
            if (scores.length > 0) {
                const sum = scores.reduce((acc, score) => acc + score, 0);
                averageScore = sum / scores.length;
            }

            return {
                fullName: `${application.candidate.firstName} ${application.candidate.lastName}`,
                current_interview_step: application.interviewStep.name,
                averageScore: averageScore
            };
        });

        return candidatesInfo;
    } catch (error) {
        console.error('Error al obtener candidatos por posición:', error);
        throw new Error('Error al recuperar los candidatos de la posición');
    }
};
