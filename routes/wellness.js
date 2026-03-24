// connection endpoints 
import { Router } from 'express';

const router = Router();
const entries = [];

router.post('/',(req, res) => {
    const entry = { id: Date.now(), ...req.body };
    entries.push(entry);
    res.status(201).json(entry);
});

router.get('/', (_req, res) => {
    res.json(entries);
});

export default router;