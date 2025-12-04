const mongoose = require('mongoose')

console.log('Testing MongoDB connection...')
console.log('Connection string: mongodb://localhost:27017/travel-itinerary')

mongoose
  .connect('mongodb://localhost:27017/travel-itinerary', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('✅ SUCCESS: Connected to MongoDB!')
    process.exit(0)
  })
  .catch(error => {
    console.error('❌ ERROR: MongoDB connection failed:')
    console.error(error.message)
    process.exit(1)
  })
