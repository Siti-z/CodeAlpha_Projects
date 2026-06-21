const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

// Load env variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const sampleProducts = [
    {
        name: "Gaming Laptop",
        description: "High-performance laptop with 16GB RAM and RTX 4060.",
        price: 1199.99,
        imageUrl: "https://via.placeholder.com/200?text=Gaming+Laptop",
        category: "Electronics",
        stockQuantity: 15
    },
    {
        name: "Mechanical Keyboard",
        description: "RGB mechanical keyboard with blue switches.",
        price: 89.99,
        imageUrl: "https://via.placeholder.com/200?text=Keyboard",
        category: "Accessories",
        stockQuantity: 30
    },
    {
        name: "Wireless Headphones",
        description: "Noise-cancelling over-ear headphones.",
        price: 199.99,
        imageUrl: "https://via.placeholder.com/200?text=Headphones",
        category: "Audio",
        stockQuantity: 20
    }
];

const seedDB = async () => {
    try {
        await Product.deleteMany(); // Clears out old products
        await Product.insertMany(sampleProducts); // Inserts new ones
        console.log("✅ Database successfully seeded with products!");
        process.exit();
    } catch (error) {
        console.error("❌ Error seeding database:", error);
        process.exit(1);
    }
};

seedDB();