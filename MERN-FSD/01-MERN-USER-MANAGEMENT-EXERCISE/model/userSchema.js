const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^[\w.+-]+@gmail\.com$/, 'Email must be a valid @gmail.com address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    match: [
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/,
      'Password must contain uppercase, lowercase, and a special character',
    ],
    select: false,
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [19, 'Age must be greater than 18'],
  },
  role: {
    type: String,
    default: 'user',
    enum: { values: ['user', 'admin'], message: 'Role must be user or admin' },
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);   