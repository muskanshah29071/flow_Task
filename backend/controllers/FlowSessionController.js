// Persists Expo app flow shape: { currentStepId, answers, completed, updatedAt }

const fs = require('fs/promises');
const path = require('path');
const constants = require('../config/constants');

const flowSessionsPath = path.join(__dirname, '..', '..', 'data', 'flow-sessions.json');

async function readSessions() {
  try {
    const raw = await fs.readFile(flowSessionsPath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return {};
    }
    throw error;
  }
}

async function writeSessions(sessions) {
  const dir = path.dirname(flowSessionsPath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(flowSessionsPath, JSON.stringify(sessions, null, 2), 'utf8');
}

class FlowSessionController {
  static async save(req, res, next) {
    try {
      const clientId = typeof req.body.clientId === 'string' && req.body.clientId.trim()
        ? req.body.clientId.trim()
        : 'default';
      const progress = req.body.progress;

      if (!progress || typeof progress !== 'object') {
        return res.status(400).json({
          success: false,
          message: 'progress object is required',
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'progress object is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const sessions = await readSessions();
      const updatedAt = new Date().toISOString();
      const merged = {
        ...progress,
        updatedAt: progress.updatedAt || updatedAt,
      };
      sessions[clientId] = merged;
      await writeSessions(sessions);

      res.status(200).json({
        success: true,
        progress: merged,
        timestamp: updatedAt,
      });
    } catch (error) {
      next(error);
    }
  }

  static async get(req, res, next) {
    try {
      const clientId =
        typeof req.query.clientId === 'string' && req.query.clientId.trim()
          ? req.query.clientId.trim()
          : 'default';

      const sessions = await readSessions();
      const progress = sessions[clientId] ?? null;

      res.status(200).json({
        success: true,
        progress,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = FlowSessionController;
