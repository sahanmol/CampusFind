import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an item title'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    type: {
      type: String,
      required: [true, 'Item report type is required'],
      enum: {
        values: ['lost', 'found'],
        message: '{VALUE} is not a valid report type (must be "lost" or "found")'
      }
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed item description'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    category: {
      type: String,
      default: 'Other',
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Campus location is required'],
      trim: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    contact: {
      type: String,
      required: [true, 'Mobile number is compulsory for contact information'],
      trim: true,
      validate: {
        validator: function (v) {
          if (!v) return false;
          // Reject if email address is provided
          if (/@/.test(v)) return false;
          // Require 10 to 15 digits for mobile number
          const digits = v.replace(/\D/g, '');
          return digits.length >= 10 && digits.length <= 15;
        },
        message: props =>
          /@/.test(props.value)
            ? 'Only mobile number is allowed. Email address is not accepted.'
            : 'Please provide a valid mobile number (10–15 digits).'
      }
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'resolved'],
        message: '{VALUE} is not a valid status'
      },
      default: 'open'
    }
  },
  {
    timestamps: true
  }
);

// Indexes for high performance querying & text search
itemSchema.index({ type: 1, createdAt: -1 });
itemSchema.index({ status: 1, createdAt: -1 });
itemSchema.index({
  title: 'text',
  description: 'text',
  location: 'text',
  category: 'text'
});

const Item = mongoose.model('Item', itemSchema);

export default Item;
