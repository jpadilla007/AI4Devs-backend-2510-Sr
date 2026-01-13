import { Request, Response } from 'express';
import { addCandidate, findCandidateById, updateCandidateStage } from '../../application/services/candidateService';

export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidateData = req.body;
        const candidate = await addCandidate(candidateData);
        res.status(201).json({ message: 'Candidate added successfully', data: candidate });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: 'Error adding candidate', error: error.message });
        } else {
            res.status(400).json({ message: 'Error adding candidate', error: 'Unknown error' });
        }
    }
};

export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const updateCandidateStageController = async (req: Request, res: Response) => {
    try {
        const candidateId = parseInt(req.params.id);
        
        // Validar que el candidateId sea numérico
        if (isNaN(candidateId)) {
            return res.status(400).json({ error: 'Invalid candidate ID format' });
        }

        // Validar que el body contenga positionId y currentInterviewStep
        const { positionId, currentInterviewStep } = req.body;

        if (!positionId || !currentInterviewStep) {
            return res.status(400).json({ 
                error: 'Missing required fields: positionId and currentInterviewStep are required' 
            });
        }

        const parsedPositionId = parseInt(positionId);
        const parsedCurrentInterviewStep = parseInt(currentInterviewStep);

        if (isNaN(parsedPositionId) || isNaN(parsedCurrentInterviewStep)) {
            return res.status(400).json({ 
                error: 'Invalid format: positionId and currentInterviewStep must be numbers' 
            });
        }

        const updatedApplication = await updateCandidateStage(
            candidateId,
            parsedPositionId,
            parsedCurrentInterviewStep
        );

        if (!updatedApplication) {
            return res.status(404).json({ error: 'Application not found' });
        }

        res.status(200).json({
            message: 'Candidate stage updated successfully',
            data: updatedApplication
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            if (error.message === 'Application not found' || error.message === 'Interview step not found') {
                return res.status(404).json({ error: error.message });
            }
            return res.status(400).json({ error: error.message });
        }
        console.error('Error en updateCandidateStageController:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export { addCandidate };