// Storage utility for file-based persistence

const fs = require('fs/promises');
const path = require('path');
const constants = require('../config/constants');

class StorageManager {
  constructor() {
    this.dataDir = path.join(__dirname, '..', '..', constants.DATA_DIR);
    this.progressFile = path.join(this.dataDir, constants.PROGRESS_FILE);
  }

  async ensureStorageDirectory() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error('Error creating storage directory:', error);
      throw error;
    }
  }

  async readAllProgress() {
    try {
      await this.ensureStorageDirectory();
      const raw = await fs.readFile(this.progressFile, 'utf8');
      return JSON.parse(raw);
    } catch (error) {
      if (error.code === 'ENOENT') {
        return {};
      }
      throw error;
    }
  }

  async readProgress(progressId) {
    try {
      const allProgress = await this.readAllProgress();
      return allProgress[progressId] || null;
    } catch (error) {
      console.error('Error reading progress:', error);
      throw error;
    }
  }

  async saveProgress(progressId, progressData) {
    try {
      await this.ensureStorageDirectory();
      const allProgress = await this.readAllProgress();

      const progress = {
        ...progressData,
        progressId,
        updatedAt: new Date().toISOString(),
      };

      allProgress[progressId] = progress;

      await fs.writeFile(
        this.progressFile,
        JSON.stringify(allProgress, null, 2),
        'utf8'
      );

      return progress;
    } catch (error) {
      console.error('Error saving progress:', error);
      throw error;
    }
  }

  async deleteProgress(progressId) {
    try {
      await this.ensureStorageDirectory();
      const allProgress = await this.readAllProgress();

      if (!allProgress[progressId]) {
        return false;
      }

      delete allProgress[progressId];

      await fs.writeFile(
        this.progressFile,
        JSON.stringify(allProgress, null, 2),
        'utf8'
      );

      return true;
    } catch (error) {
      console.error('Error deleting progress:', error);
      throw error;
    }
  }
}

module.exports = new StorageManager();
