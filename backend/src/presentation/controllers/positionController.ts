import { Request, Response } from 'express';
import { getCandidatesByPosition } from '../../application/services/positionService';

export const getCandidatesByPositionController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        
        // Validar que el ID sea numérico
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid position ID format' });
        }

        const candidates = await getCandidatesByPosition(id);

        // Si no hay candidatos o la posición no existe
        if (!candidates || candidates.length === 0) {
            return res.status(404).json({ error: 'Position not found or has no candidates' });
        }

        res.status(200).json(candidates);
    } catch (error) {
        console.error('Error en getCandidatesByPositionController:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
