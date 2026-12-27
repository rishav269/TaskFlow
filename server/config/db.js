import mongoose from 'mongoose';

// Cast filter values to schema types so query operators cannot be injected.
mongoose.set('sanitizeFilter', true);

export async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
}
