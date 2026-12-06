const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true,
    unique: true
  },
  urgence: {
    type: Number,
    default: 3,
    set: (value) => {
      if (value < 1) return 1;
      if (value > 5) return 5;
      return value;
    }
  }
});

module.exports = mongoose.model('Task', taskSchema);